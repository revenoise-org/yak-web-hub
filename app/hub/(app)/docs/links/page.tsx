import type { Metadata } from "next";
import { CopyValue } from "@/components/ui/copy";
import { Badge } from "@/components/ui/surface";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { listLinks } from "@/lib/data/docs";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("links")).title });

export default async function LinksPage() {
  const { denied, t, lang } = await openPage("links");
  if (denied) return denied;
  const { links, can } = await listLinks();
  const categories = [...new Set(links.map((l) => l.category))].map((c) => ({ value: c, label: c }));
  return (
    <RecordManager form="link" view="cards" lang={lang} t={t} can={can} newLabel={t.agenda.newRecord.link}
      filters={[{ key: "c", label: t.columns.category, all: t.shell.allFeminine, options: categories, field: "category" }]} columns={[{ key: "category", label: t.columns.category }, { key: "url", label: t.columns.link }]}
      rows={links.map((l) => ({ id: l.id, title: l.title, filters: { c: l.category }, find: [l.category, l.url], values: { category: l.category, title: l.title, url: l.url }, href: l.url,
        cells: { category: <Badge>{l.category}</Badge>, url: <span className="inline-flex items-center gap-1 text-muted-foreground">{new URL(l.url).hostname}<CopyValue value={l.url} label={t.shell.copy} done={t.shell.copied} /></span> } }))} />
  );
}
