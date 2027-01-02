import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { detectFile } from "@/lib/files";
import { BRAND_FILE, BRAND_MAX_UPLOAD, cleanAppearance, type BrandImage } from "@/lib/hub/appearance";
import { cleanModules } from "@/lib/hub/modules";
import { cleanLimit } from "@/lib/hub/request-quota";
import { audit } from "./audit";
import { getStored, putFile } from "./files";
import { authorize } from "./index";
import { getAppearance, ORIGINAL_LOOK } from "./look";
import { store } from "./store";
import type { HubAppearance } from "./types";
import { listMedia } from "./web";

/** Cómo se ve el Hub y qué módulos tiene: solo lo cambia Super admin. */
export async function getAppearanceEditor() {
  await authorize("settings", "edit");
  const [rows, media] = await Promise.all([store.read("appearance"), listMedia()]);
  return { look: rows[0] ?? ORIGINAL_LOOK, media: media.filter((m) => m.kind === "image").reverse() };
}

async function save(change: (old?: HubAppearance) => Partial<HubAppearance>): Promise<void> {
  const { user } = await authorize("settings", "edit");
  await store.update("appearance", ([old]) => [{ ...ORIGINAL_LOOK, ...change(old), updatedAt: new Date().toISOString() }]);
  await audit(user.id, "section_changed", "settings");
}

export async function saveAppearance(input: unknown): Promise<boolean> {
  await authorize("settings", "edit");
  const look = cleanAppearance(input, (await listMedia()).filter((m) => m.kind === "image").map((m) => m.url));
  if (!look) return false;
  await save((old) => ({ ...look, ...(old?.modulesOff && { modulesOff: old.modulesOff }), ...(old?.requestLimit !== undefined && { requestLimit: old.requestLimit }) }));
  return true;
}

/** Recibe lo apagado. Settings no se puede apagar: desde ahí se vuelve a prender lo demás. */
export async function saveModules(input: unknown): Promise<void> {
  const off = cleanModules(input);
  await save((old) => { const { modulesOff: _, ...rest } = old ?? ORIGINAL_LOOK; return { ...rest, ...(off.length && { modulesOff: off }) }; });
}

/** Cuántos cambios de la web se aprueban por mes. */
export async function saveRequestLimit(input: unknown): Promise<boolean> {
  await authorize("settings", "edit");
  const requestLimit = cleanLimit(input);
  if (requestLimit === null) return false;
  await save((old) => ({ ...old, requestLimit }));
  return true;
}

/** Logo o ícono del Hub. Se vuelve a dibujar como imagen, también los SVG: así no lleva nada escondido. */
export async function saveBrandImage(file: File, kind: BrandImage): Promise<{ url: string } | { error: "type" | "size" | "small" }> {
  await authorize("settings", "edit");
  if (file.size > BRAND_MAX_UPLOAD) return { error: "size" };
  const data = Buffer.from(await file.arrayBuffer()), type = detectFile(data);
  const svg = !type && /^\s*(<\?xml|<!--|<!doctype svg|<svg)/i.test(data.toString("utf8", 0, 300));
  if (!svg && !type?.startsWith("image/")) return { error: "type" };
  let out: Buffer;
  try {
    const source = sharp(data, svg ? { density: 300 } : {}), { width = 0, height = 0 } = await source.metadata();
    if (Math.max(width, height) < 64) return { error: "small" };
    const clear = { r: 0, g: 0, b: 0, alpha: 0 };
    out = await (kind === "icon" ? source.rotate().resize(512, 512, { fit: "contain", background: clear }) : source.rotate().resize(720, 240, { fit: "inside", withoutEnlargement: !svg })).webp({ quality: 92 }).toBuffer();
  } catch { return { error: "type" }; }
  const name = `${randomUUID()}.webp`;
  await putFile("media", name, out, "image/webp");
  return { url: `/media/${name}` };
}

/** Ícono de la pestaña, en PNG porque no todos los navegadores aceptan WebP ahí. Solo entrega el que está en uso. */
export async function readAppIcon(file: string): Promise<Buffer | null> {
  const url = `/media/${file.replace(/\.png$/, ".webp")}`;
  if (!BRAND_FILE.test(url) || (await getAppearance()).brand?.icon !== url) return null;
  const data = await getStored("media", url.slice("/media/".length));
  return data && sharp(data).resize(192, 192).png().toBuffer();
}
