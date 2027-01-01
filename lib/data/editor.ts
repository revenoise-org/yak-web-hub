import "server-only";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import sharp from "sharp";
import { seed } from "@/data/seed";
import { detectFile } from "@/lib/files";
import { IMAGE_STEPS, isMediaFile, MEDIA_RULES, mediaFileName, mediaTopic, type MediaError } from "@/lib/web/media-rules";
import { HOUSE_BLOCKS } from "@/lib/web/blocks";
import { countToConfirm, pendingByLang, sanitizePage } from "@/lib/web/edit";
import { WEB_LANGS } from "@/lib/web/langs";
import { roomPath } from "@/lib/web/rooms";
import { discardDraft, publishData, publishDraft, restoreVersion, saveDraft } from "@/lib/web/record";
import { audit } from "./audit";
import { authorize } from "./index";
import { getStored, publicFileUrl, putFile } from "./files";
import { store, systemStore } from "./store";
import type { Localized, MediaFile, WebBlock, WebPage, WebRecord } from "./types";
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

const publishNow = async (by: string, slug: string) => {
  await audit(by, "web_published", slug);
  refreshWeb();
  for (const lang of WEB_LANGS) revalidatePath(`/web/${lang}/og`);
};

/** Publica un cambio puntual de una página, sin publicar el resto de su borrador. `mine`: qué errores son de ese cambio. */
async function publishPart(slug: string, rev: number, edit: (page: WebPage) => unknown, mine: (field: string) => boolean): Promise<EditorResult> {
  const { user } = await authorize("web_editor", "edit");
  const media = await listMedia();
  let fields: string[] = [];
  const result = await change(slug, (r) => {
    const put = (page: WebPage) => sanitizePage(page, edit(page), media);
    const live = put(r.published), draft = r.draft && put(r.draft);
    // Otros bloques del borrador pueden traer pendientes: aquí solo cuenta lo que se está guardando.
    fields = [...new Set([...live.errors, ...(draft?.errors ?? [])])].filter(mine);
    return live.page && !live.errors.length ? publishData(r, rev, live.page, draft ? (draft.page ?? r.draft) : undefined, stamp(user.id)) : null;
  });
  if (fields.length) return { ok: false, error: "invalid", fields };
  if (result.ok) await publishNow(user.id, slug);
  return result;
}

/** Configuración de la web: guarda un solo bloque de una página y lo publica. */
export async function saveBlockData(slug: string, rev: number, input: unknown): Promise<EditorResult> {
  await authorize("web_editor", "edit");
  const block = input as WebBlock | null;
  if (!block || typeof block !== "object" || !HOUSE_BLOCKS.some((h) => h.slug === slug && h.block === block.id)) return { ok: false, error: "invalid", fields: [] };
  return publishPart(slug, rev, (page) => ({ ...page, blocks: page.blocks.map((b) => (b.id === block.id ? { ...block, visible: b.visible } : b)) }), (e) => e.startsWith(`${block.id}.`));
}

/** Cómo sale una página en buscadores y al compartirla. `rooms` trae lo propio de cada habitación. */
export interface SeoPage { slug: string; rev: number; hasDraft: boolean; seoTitle: Localized; seoDescription: Localized; seoImage?: string; icon?: string; google?: string; listed?: boolean; rooms?: SeoRoom[] }
export interface SeoRoom { id: string; texts: Record<string, Localized>; mediaId?: string; path: string }
export type SeoResult = { ok: true; page: SeoPage } | Extract<EditorResult, { ok: false }>;

function toSeo({ slug, rev, page, hasDraft }: Pick<EditorState, "slug" | "rev" | "page" | "hasDraft">): SeoPage {
  const list = page.blocks.flatMap((b) => (b.type === "rooms_list" ? (b.items ?? []) : []));
  const rooms = list.map((r) => ({ id: r.id, texts: r.texts, path: roomPath(r, list), ...(r.mediaId && { mediaId: r.mediaId }) }));
  return { slug, rev, hasDraft, seoTitle: page.seoTitle, seoDescription: page.seoDescription, ...(page.seoImage && { seoImage: page.seoImage }), ...(page.icon && { icon: page.icon }), ...(page.google && { google: page.google }), ...(page.listed && { listed: true }), ...(rooms.length && { rooms }) };
}

export async function getSeoPages(): Promise<{ pages: SeoPage[]; media: MediaFile[]; /** Nombre del negocio, al final de los títulos. */ brand?: string }> {
  await authorize("web_editor", "view");
  const [records, media] = await Promise.all([readRecords(), listMedia()]);
  return { pages: records.map((r) => toSeo({ slug: r.slug, rev: r.rev, page: r.draft ?? r.published, hasDraft: !!r.draft })), media: media.reverse(), brand: records.find((r) => r.slug === "site")?.published.blocks.find((b) => b.type === "site")?.facts?.businessName || undefined };
}

export async function saveSeo(slug: string, rev: number, input: unknown): Promise<SeoResult> {
  await authorize("web_editor", "edit");
  const raw = input as Partial<SeoPage> | null;
  if (!raw || typeof raw !== "object") return { ok: false, error: "invalid", fields: [] };
  const rooms = new Map((Array.isArray(raw.rooms) ? raw.rooms : []).map((r) => [r?.id, r?.texts] as const));
  const result = await publishPart(slug, rev, (page) => ({
    ...page, seoTitle: raw.seoTitle, seoDescription: raw.seoDescription, seoImage: raw.seoImage, icon: raw.icon, google: raw.google, listed: raw.listed,
    blocks: page.blocks.map((b) => (b.type !== "rooms_list" ? b : { ...b, items: b.items?.map((i) => {
      const own = rooms.get(i.id);
      return own ? { ...i, texts: { ...i.texts, seoTitle: own.seoTitle, seoDescription: own.seoDescription } } : i;
    }) })),
  }), (field) => field === "google");
  return result.ok ? { ok: true, page: toSeo(result.state) } : result;
}

export async function publishPage(slug: string, rev: number): Promise<EditorResult> {
  const { user } = await authorize("web_editor", "edit");
  const result = await change(slug, (r) => publishDraft(r, rev, stamp(user.id)));
  if (result.ok) await publishNow(user.id, slug);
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

/** Guarda con el siguiente número libre del tema. Nunca escribe encima de otro archivo. */
async function writeNumbered(topic: string, ext: string, data: Buffer): Promise<string> {
  for (let n = 1; ; n++) {
    const fileName = mediaFileName(topic, n, ext);
    if (await putFile("media", fileName, data, ext === "webp" ? "image/webp" : `video/${ext}`)) return fileName;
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
  return getStored("media", file);
}
/** Los videos pesan más de lo que Vercel deja entregar: se abren directo del almacén. */
export const videoUrl = (file: string) => (isMediaFile(file) && !file.endsWith(".webp") ? publicFileUrl(file) : null);
