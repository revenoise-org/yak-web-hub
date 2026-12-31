import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import sharp from "sharp";
import { seed } from "@/data/seed";
import { detectFile } from "@/lib/files";
import { IMAGE_STEPS, isMediaFile, MEDIA_RULES, mediaFileName, mediaTopic, type MediaError } from "@/lib/web/media-rules";
import { countToConfirm, pendingByLang, sanitizePage } from "@/lib/web/edit";
import { WEB_LANGS } from "@/lib/web/langs";
import { discardDraft, publishDraft, restoreVersion, saveDraft } from "@/lib/web/record";
import { audit } from "./audit";
import { authorize } from "./index";
import { dataDir, store, systemStore } from "./store";
import type { MediaFile, WebPage, WebRecord } from "./types";
import { composeContent, currentRecord, listMedia, readRecords, refreshWeb } from "./web";

/** Editor de la web: todo exige permiso de web_editor. */
export interface EditorState {
  slug: string; rev: number; page: WebPage; hasDraft: boolean; publishedAt?: string;
  versions: { id: string; publishedAt: string; by?: string }[];
}
export type EditorResult = { ok: true; state: EditorState } | { ok: false; error: "conflict" | "invalid"; fields: string[] };

async function toState(r: WebRecord): Promise<EditorState> {
  const users = await systemStore.read("users");
  return {
    slug: r.slug, rev: r.rev, page: r.draft ?? r.published, hasDraft: !!r.draft, publishedAt: r.publishedAt,
    versions: r.versions.map((v) => ({ id: v.id, publishedAt: v.publishedAt, by: users.find((u) => u.id === v.publishedBy)?.firstName })),
  };
}

export async function listEditorPages() {
  await authorize("web_editor", "view");
  return (await readRecords()).map((r) => {
    const page = r.draft ?? r.published;
    return { slug: r.slug, hasDraft: !!r.draft, publishedAt: r.publishedAt, pending: Object.values(pendingByLang(page)).reduce((a, b) => a + b, 0), toConfirm: countToConfirm(page) };
  });
}

export async function getEditorPage(slug: string): Promise<{ state: EditorState; media: MediaFile[] } | null> {
  await authorize("web_editor", "view");
  const record = (await readRecords()).find((r) => r.slug === slug);
  return record ? { state: await toState(record), media: (await listMedia()).reverse() } : null;
}

export async function getPreview(slug: string) {
  await authorize("web_editor", "view");
  return composeContent(slug, (r) => r.draft ?? r.published);
}

async function change(slug: string, apply: (record: WebRecord) => WebRecord | null): Promise<EditorResult> {
  let result: WebRecord | null = null;
  await store.update("web", (rows) => {
    const initial = seed.web.find((r) => r.slug === slug);
    result = initial ? apply(structuredClone(currentRecord(initial, rows))) : null;
    return result ? [...rows.filter((r) => r.slug !== slug), result] : rows;
  });
  return result ? { ok: true, state: await toState(result) } : { ok: false, error: "conflict", fields: [] };
}

const stamp = (by: string) => ({ by, at: new Date().toISOString() });

export async function savePage(slug: string, rev: number, input: unknown): Promise<EditorResult> {
  const { user } = await authorize("web_editor", "edit");
  const media = await listMedia();
  let fields: string[] = [];
  const result = await change(slug, (r) => {
    const { page, errors } = sanitizePage(r.draft ?? r.published, input, media);
    fields = errors;
    return page ? saveDraft(r, rev, page, stamp(user.id)) : null;
  });
  return fields.length ? { ok: false, error: "invalid", fields } : result;
}

export async function publishPage(slug: string, rev: number): Promise<EditorResult> {
  const { user } = await authorize("web_editor", "edit");
  const result = await change(slug, (r) => publishDraft(r, rev, stamp(user.id)));
  if (result.ok) {
    await audit(user.id, "web_published", slug);
    refreshWeb();
    for (const lang of WEB_LANGS) revalidatePath(`/web/${lang}/og`);
  }
  return result;
}

export async function discardPage(slug: string, rev: number): Promise<EditorResult> {
  await authorize("web_editor", "edit");
  return change(slug, (r) => discardDraft(r, rev));
}

export async function restorePage(slug: string, rev: number, versionId: string): Promise<EditorResult> {
  const { user } = await authorize("web_editor", "edit");
  const initial = seed.web.find((r) => r.slug === slug)?.published;
  return change(slug, (r) => (initial ? restoreVersion(r, rev, versionId, initial, stamp(user.id)) : null));
}

const mediaDir = path.join(dataDir, "media");

/** Guarda con el siguiente número libre del tema. "wx" no deja escribir encima de otro archivo. */
async function writeNumbered(topic: string, ext: string, data: Buffer): Promise<string> {
  await mkdir(mediaDir, { recursive: true });
  for (let n = 1; ; n++) {
    const fileName = mediaFileName(topic, n, ext);
    try {
      await writeFile(path.join(mediaDir, fileName), data, { flag: "wx" });
      return fileName;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
    }
  }
}

/** Foto WebP de unos 200 KB, sin datos ocultos como la ubicación donde se tomó. */
async function lightImage(data: Buffer) {
  const { width = 0, height = 0 } = await sharp(data).metadata();
  if (Math.max(width, height) < MEDIA_RULES.image.minSide) return null;
  let out;
  for (const [side, quality] of IMAGE_STEPS) {
    out = await sharp(data).rotate().resize(side, side, { fit: "inside", withoutEnlargement: true }).webp({ quality }).toBuffer({ resolveWithObject: true });
    if (out.data.length <= MEDIA_RULES.image.target) break;
  }
  return out!;
}

/** `about`: qué se ve. De ahí sale el nombre para buscadores, con número. */
export async function saveMedia(file: File, about = ""): Promise<MediaFile | { error: MediaError }> {
  await authorize("web_editor", "edit");
  if (file.size > MEDIA_RULES.image.maxUpload) return { error: file.type.startsWith("video/") ? "video_size" : "size" };
  const data = Buffer.from(await file.arrayBuffer());
  const type = detectFile(data);
  if (!type || type === "application/pdf") return { error: "type" };
  const topic = mediaTopic(about) || mediaTopic(file.name);
  const id = randomUUID(), name = (about.trim() || file.name).slice(0, 120), createdAt = new Date().toISOString();
  let media: MediaFile;
  if (type.startsWith("video/")) {
    if (file.size > MEDIA_RULES.video.maxUpload) return { error: "video_size" };
    const fileName = await writeNumbered(topic, type === "video/mp4" ? "mp4" : "webm", data);
    media = { id, name, kind: "video", url: `/media/${fileName}`, width: 0, height: 0, createdAt };
  } else {
    let out;
    try {
      out = await lightImage(data);
    } catch {
      return { error: "type" };
    }
    if (!out) return { error: "small" };
    media = { id, name, kind: "image", url: `/media/${await writeNumbered(topic, "webp", out.data)}`, width: out.info.width, height: out.info.height, createdAt };
  }
  await store.update("media", (rows) => [...rows, media]);
  return media;
}

/** Público: son los archivos que se ven en la web. */
export async function readMedia(file: string): Promise<Buffer | null> {
  if (!isMediaFile(file)) return null;
  return readFile(path.join(mediaDir, file)).catch(() => null);
}
