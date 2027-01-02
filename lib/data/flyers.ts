import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { detectFile } from "@/lib/files";
import type { FlyerSlot } from "@/lib/flyers/build";
import { promosOfWeek } from "@/lib/flyers/promos";
import { cleanFlyers, FLYER_START, QR_RULES } from "@/lib/flyers/settings";
import { can } from "@/lib/permissions/check";
import { getWeek } from "./agenda";
import { audit } from "./audit";
import { putFile } from "./files";
import { authorize } from "./index";
import { listSongChoices, listSongs } from "./songs";
import { store, systemStore } from "./store";
import { canConnect, canUpload } from "./flyer-drive";
import { listMedia } from "./web";

/** Lo que llevan los flyers de una semana. `getWeek` ya revisó el permiso y filtró por alcance; aquí solo pasa lo que se publica. */
export async function getFlyers(startsOn: string) {
  const week = await getWeek(startsOn), viewer = await authorize("agenda_week", "view"), edit = can(viewer, "settings", "edit");
  const [activities, events, pages, media] = await Promise.all([systemStore.read("activities"), systemStore.read("events"), systemStore.read("web"), listMedia()]);
  const images = media.filter((m) => m.kind === "image"), urls = Object.fromEntries(images.map((m) => [m.id, m.url])), settings = week.settings?.flyers ?? FLYER_START, { lang } = settings;
  const items = new Map(pages.flatMap((p) => (p.published ?? p.draft).blocks.flatMap((b) => b.items ?? [])).map((i) => [i.id, i.mediaId]));
  const webPhoto = new Map([...activities, ...events].flatMap((x) => { const url = urls[items.get(x.webItemId ?? "") ?? ""]; return url ? [[x.id, url] as const] : []; }));
  const slots = week.slots.filter((s) => s.status !== "cancelled").map((s): FlyerSlot => ({
    date: s.date, kind: s.kind, catalogId: s.catalogId, name: s.name[lang], startTime: s.startTime, endTime: s.endTime, guestPrice: s.guestPrice, externalPrice: s.externalPrice,
    who: [...new Set([s.talentName, s.warmUpName, ...s.details].filter((x): x is string => !!x && x !== s.name[lang]))], ...(webPhoto.has(s.catalogId) && { photo: webPhoto.get(s.catalogId) }),
  }));
  const promos = can(viewer, "agenda_promos", "view") ? promosOfWeek(await systemStore.read("promos"), startsOn) : undefined;
  const used = new Set([settings.cover, ...Object.values(settings.photos)]);
  const songs = await listSongChoices(), library = edit ? await listSongs() : [];
  return { slots, /** Falta si quien entra no ve las promociones. */ promos, settings, edit, upload: canUpload(viewer), connect: canConnect(viewer), songs, library, photos: Object.fromEntries(Object.entries(urls).filter(([id]) => used.has(id))), media: edit ? images.toReversed() : [] };
}
export type FlyersView = Awaited<ReturnType<typeof getFlyers>>;

export async function saveFlyerSettings(input: unknown): Promise<boolean> {
  const { user } = await authorize("settings", "edit");
  const [media, activities, events, songs, promos] = await Promise.all([listMedia(), systemStore.read("activities"), systemStore.read("events"), listSongChoices(), systemStore.read("promos")]);
  const flyers = cleanFlyers(input, media.filter((m) => m.kind === "image").map((m) => m.id), [...activities, ...events].map((x) => x.id), songs.map((s) => s.id), promos.map((p) => p.id));
  if (!flyers) return false;
  await store.update("agendaSettings", ([s]) => [{ ...s, flyers }]);
  await audit(user.id, "section_changed", "agenda_week");
  return true;
}

/** QR propio. Se vuelve a dibujar como imagen, con un margen blanco para que siempre se pueda leer. */
export async function saveFlyerQr(file: File): Promise<{ url: string } | { error: "type" | "size" | "small" | "square" }> {
  await authorize("settings", "edit");
  if (file.size > QR_RULES.maxUpload) return { error: "size" };
  const data = Buffer.from(await file.arrayBuffer()), type = detectFile(data), svg = !type && /^\s*(<\?xml|<!--|<!doctype svg|<svg)/i.test(data.toString("utf8", 0, 300));
  if (!svg && !type?.startsWith("image/")) return { error: "type" };
  let out: Buffer;
  try {
    const source = sharp(data, svg ? { density: 300 } : {}), { width = 0, height = 0 } = await source.metadata();
    if (Math.abs(width - height) > Math.max(width, height) * QR_RULES.tolerance) return { error: "square" };
    if (!svg && Math.min(width, height) < QR_RULES.minSide) return { error: "small" };
    out = await source.rotate().resize(720, 720, { fit: "fill", kernel: "nearest" }).flatten({ background: "#ffffff" }).extend({ top: 40, bottom: 40, left: 40, right: 40, background: "#ffffff" }).webp({ lossless: true }).toBuffer();
  } catch { return { error: "type" }; }
  const name = `${randomUUID()}.webp`;
  await putFile("media", name, out, "image/webp");
  return { url: `/media/${name}` };
}
