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
  const { links, categories, choices, addable, can } = await listLinks();
  const k = t.columns;
  return (
    <RecordManager form="link" view="cards" lang={lang} t={t} can={can} addable={addable} choices={{ linkCategories: choices.linkCategories, tags: choices.tags }} newLabel={t.agenda.newRecord.link}
      filters={[{ key: "c", label: k.category, all: t.shell.allFeminine, options: choices.linkCategories, field: "categoryId" }, { key: "tag", label: k.tags, all: t.shell.allFeminine, options: choices.tags }]}
      columns={[{ key: "category", label: k.category }, { key: "tags", label: k.tags }, { key: "url", label: k.link }]}
      rows={links.map(({ id, ...l }) => {
        const category = categories.find((c) => c.id === l.categoryId), tags = l.tags ?? [];
        return {
          id, title: l.title, values: l, href: l.url, filters: { c: l.categoryId, tag: tags }, find: [category?.name[lang] ?? "", ...tags, l.url],
          cells: { category: category && <Badge tone={category.tone}>{category.name[lang]}</Badge>, tags: tags.length > 0 && <span className="flex flex-wrap gap-1">{tags.map((x) => <Badge key={x} tone="outline">{x}</Badge>)}</span>, url: <span className="inline-flex items-center gap-1 text-muted-foreground">{new URL(l.url).hostname}<CopyValue value={l.url} label={t.shell.copy} done={t.shell.copied} /></span> },
        };
      })} />
  );
}
