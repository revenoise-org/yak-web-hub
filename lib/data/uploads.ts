import "server-only";
import { randomUUID } from "node:crypto";
import { usesBase } from "@/lib/supabase/env";
import { systemClient } from "@/lib/supabase/server";
import { BRAND_MAX_UPLOAD } from "@/lib/hub/appearance";
import { SONG_RULES } from "@/lib/flyers/songs";
import { MEDIA_RULES } from "@/lib/web/media-rules";
import { MAX_ATTACHMENT_BYTES, MAX_ATTACHMENTS } from "./attachments";
import { authorize, requireViewer } from "./index";

/**
 * Subida directa: el navegador manda el archivo al almacén con un permiso de un solo uso, a una carpeta temporal
 * de esa persona. Después el servidor lo recoge, lo revisa y lo guarda en su lugar.
 */
export const UPLOADS = {
  web_editor: { action: "edit", max: MEDIA_RULES.image.maxUpload, count: 1 },
  requests: { action: "create", max: MAX_ATTACHMENT_BYTES, count: MAX_ATTACHMENTS },
  settings: { action: "edit", max: BRAND_MAX_UPLOAD, count: 1 },
  /** Canciones y comprobantes: son ajustes, no una sección aparte. */
  flyers: { section: "settings", action: "edit", max: SONG_RULES.maxUpload, count: 1 },
  branding: { action: "create", max: MAX_ATTACHMENT_BYTES, count: 1 },
} as const;
export type UploadFor = keyof typeof UPLOADS;
export interface UploadRef { path: string; name: string; type: string }

/** `null`: sin almacén, el archivo viaja con el formulario. */
export async function startUploads(purpose: UploadFor, sizes: number[]): Promise<{ path: string; url: string }[] | null> {
  const rule = UPLOADS[purpose];
  if (!rule) throw new Error("Subida desconocida");
  const { user } = await authorize("section" in rule ? rule.section : (purpose as Exclude<UploadFor, "flyers">), rule.action);
  if (!usesBase()) return null;
  if (!sizes.length || sizes.length > rule.count || sizes.some((s) => !(s > 0 && s <= rule.max))) throw new Error("Archivo no permitido");
  return Promise.all(sizes.map(async () => {
    const path = `incoming/${user.id}/${randomUUID()}`;
    const { data, error } = await systemClient().storage.from("files").createSignedUploadUrl(path);
    if (error) throw error;
    return { path, url: data.signedUrl };
  }));
}

/** Los archivos de un formulario, hayan llegado con él o por subida directa. Solo recoge lo que subió esta misma persona. */
export async function filesFrom(form: FormData, key: string): Promise<File[]> {
  const direct = form.getAll(key).filter((f): f is File => f instanceof File && f.size > 0);
  const refs = form.getAll(`${key}:uploaded`).slice(0, MAX_ATTACHMENTS);
  if (!refs.length || !usesBase()) return direct;
  const { user } = await requireViewer(), box = systemClient().storage.from("files");
  return Promise.all(refs.map(async (raw) => {
    const ref = JSON.parse(String(raw)) as UploadRef, [dir, owner, id, ...more] = String(ref.path).split("/");
    if (dir !== "incoming" || owner !== user.id || more.length || !/^[0-9a-f-]{36}$/.test(id ?? "")) throw new Error("Archivo no válido");
    const { data, error } = await box.download(ref.path);
    if (error) throw error;
    await box.remove([ref.path]);
    return new File([data], String(ref.name).slice(0, 200), { type: String(ref.type) });
  }));
}
