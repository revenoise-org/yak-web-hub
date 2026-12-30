import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { detectFile } from "@/lib/files";
import { dataDir } from "./store";
import type { Attachment } from "./types";

const dir = path.join(dataDir, "attachments");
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
  await mkdir(dir, { recursive: true });
  return Promise.all(ready.map(async (r) => { await writeFile(path.join(dir, r!.info.id), r!.data); return r!.info; }));
}

export const attachmentPath = (id: string) => path.join(dir, id);
export const readAttachmentFile = (id: string) => readFile(attachmentPath(id));
