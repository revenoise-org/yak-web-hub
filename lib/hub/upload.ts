import { startUploadsAction } from "@/app/hub/web-actions";
import type { UploadFor } from "@/lib/data/uploads";

/** Antes de enviar un formulario, sube sus archivos directo al almacén y deja solo la referencia. En local no cambia nada. */
export async function withUploads(form: FormData, key: string, purpose: UploadFor): Promise<FormData> {
  const files = form.getAll(key).filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return form;
  const places = await startUploadsAction(purpose, files.map((f) => f.size));
  if (!places) return form;
  await Promise.all(files.map(async (f, i) => {
    const r = await fetch(places[i].url, { method: "PUT", body: f, headers: { "Content-Type": f.type || "application/octet-stream" } });
    if (!r.ok) throw new Error("No se pudo subir el archivo");
  }));
  form.delete(key);
  files.forEach((f, i) => form.append(`${key}:uploaded`, JSON.stringify({ path: places[i].path, name: f.name, type: f.type })));
  return form;
}
