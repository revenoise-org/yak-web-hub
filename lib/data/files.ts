import "server-only";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { supabaseEnv, usesBase } from "@/lib/supabase/env";
import { systemClient } from "@/lib/supabase/server";
import { dataDir } from "./store";

/** Dónde quedan los archivos: carpetas locales o el almacén de Supabase. Quien llama ya revisó el permiso. */
export type Area = "media" | "attachments";
/** `web` es público porque se ve en la web; `files` solo lo abre el servidor. */
const BUCKET: Record<Area, string> = { media: "web", attachments: "files" };
const at = (area: Area, name: string) => path.join(dataDir, area, name);

/** `false`: ya existe uno con ese nombre. Nunca escribe encima. */
export async function putFile(area: Area, name: string, data: Buffer, type: string): Promise<boolean> {
  if (usesBase()) {
    const { error } = await systemClient().storage.from(BUCKET[area]).upload(name, data, { contentType: type, cacheControl: "31536000", upsert: false });
    if (!error) return true;
    const e = error as { statusCode?: string; status?: number };
    if (String(e.statusCode ?? e.status) === "409" || e.statusCode === "Duplicate") return false;
    throw error;
  }
  await mkdir(path.join(dataDir, area), { recursive: true });
  try { await writeFile(at(area, name), data, { flag: "wx" }); return true; } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "EEXIST") return false;
    throw e;
  }
}
export async function getStored(area: Area, name: string): Promise<Buffer | null> {
  if (!usesBase()) return readFile(at(area, name)).catch(() => null);
  const { data } = await systemClient().storage.from(BUCKET[area]).download(name);
  return data ? Buffer.from(await data.arrayBuffer()) : null;
}
export async function removeStored(area: Area, name: string): Promise<void> {
  if (usesBase()) await systemClient().storage.from(BUCKET[area]).remove([name]);
  else await unlink(at(area, name)).catch(() => {});
}
/** Dirección pública en el almacén. `null`: se entrega desde esta computadora. */
export const publicFileUrl = (name: string) => (usesBase() ? `${supabaseEnv().url}/storage/v1/object/public/web/${name}` : null);
/** Dirección de un solo archivo privado, que vence en un minuto. `download`: con ese nombre. `null`: se entrega desde esta computadora. */
export async function signedUrl(area: Area, name: string, download?: string): Promise<string | null> {
  if (!usesBase()) return null;
  const { data, error } = await systemClient().storage.from(BUCKET[area]).createSignedUrl(name, 60, download ? { download } : undefined);
  if (error) throw error;
  return data.signedUrl;
}
