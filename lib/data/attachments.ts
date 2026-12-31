import "server-only";
import { randomUUID } from "node:crypto";
import { detectFile } from "@/lib/files";
import { getStored, putFile } from "./files";
import type { Attachment } from "./types";

export const MAX_ATTACHMENTS = 5;
export const MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024;

/** Lee y revisa todos antes de guardar. `null`: alguno no es imagen o PDF, o pesa de más. */
export async function saveAttachments(files: File[]): Promise<Attachment[] | null> {
  if (files.length > MAX_ATTACHMENTS || files.some((f) => f.size > MAX_ATTACHMENT_BYTES)) return null;
  const ready = await Promise.all(files.map(async (f) => {
    const data = Buffer.from(await f.arrayBuffer());
    const type = detectFile(data);
    return type && !type.startsWith("video/") ? { data, info: { id: randomUUID(), name: f.name.slice(0, 120), type, size: f.size } } : null;
  }));
  if (ready.includes(null)) return null;
  return Promise.all(ready.map(async (r) => { await putFile("attachments", r!.info.id, r!.data, r!.info.type); return r!.info; }));
}

export async function readAttachmentFile(id: string): Promise<Buffer> {
  const data = await getStored("attachments", id);
  if (!data) throw new Error("El archivo no está");
  return data;
}
