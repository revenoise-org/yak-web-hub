import type { WebPage, WebRecord } from "@/lib/data/types";

export const MAX_VERSIONS = 20;
interface Stamp { by: string; at: string }

/** Cada cambio exige la revisión que la persona tenía abierta. `null`: alguien más guardó antes. */
export function saveDraft(record: WebRecord, rev: number, draft: WebPage, { by, at }: Stamp): WebRecord | null {
  return record.rev === rev ? { ...record, rev: rev + 1, draft, draftBy: by, draftAt: at } : null;
}

export function discardDraft(record: WebRecord, rev: number): WebRecord | null {
  if (record.rev !== rev) return null;
  const { draft: _, draftAt: __, draftBy: ___, ...rest } = record;
  return { ...rest, rev: rev + 1 };
}

export function publishDraft(record: WebRecord, rev: number, { by, at }: Stamp): WebRecord | null {
  if (!record.draft) return null;
  const clean = discardDraft(record, rev);
  if (!clean) return null;
  const old = { id: `v${rev}`, page: record.published, publishedAt: record.publishedAt ?? "", ...(record.publishedBy && { publishedBy: record.publishedBy }) };
  return { ...clean, published: record.draft, publishedAt: at, publishedBy: by, versions: [old, ...record.versions].slice(0, MAX_VERSIONS) };
}

/** La versión anterior vuelve como borrador: el público no la ve hasta publicar. */
export function restoreVersion(record: WebRecord, rev: number, versionId: string, initial: WebPage, stamp: Stamp): WebRecord | null {
  const page = versionId === "initial" ? initial : record.versions.find((v) => v.id === versionId)?.page;
  return page ? saveDraft(record, rev, page, stamp) : null;
}

/** Un cambio de datos sale a la web al momento. Si la página tiene borrador, sigue siendo borrador y también lo recibe. */
export function publishData(record: WebRecord, rev: number, published: WebPage, draft: WebPage | undefined, { by, at }: Stamp): WebRecord | null {
  if (record.rev !== rev) return null;
  const done = publishDraft({ ...record, draft: published }, rev, { by, at });
  return done && { ...done, ...(draft && { draft, ...(record.draftAt && { draftAt: record.draftAt }), ...(record.draftBy && { draftBy: record.draftBy }) }) };
}
