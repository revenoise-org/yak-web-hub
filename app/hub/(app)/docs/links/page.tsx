import type { Metadata } from "next";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { listLinks } from "@/lib/data/docs";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("links")).title });

export default async function LinksPage() {
  const { denied, t, lang } = await openPage("links");
  if (denied) return denied;
  const { links, can } = await listLinks();
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-5 text-3xl">{t.pages.links}</h1>
      <RecordManager form="link" lang={lang} t={t} can={can} newLabel={t.agenda.newRecord.link} groups={[...new Set(links.map((l) => l.category))]}
        rows={links.map((l) => ({ id: l.id, title: l.title, group: l.category, lines: [new URL(l.url).hostname], values: { category: l.category, title: l.title, url: l.url }, href: l.url }))} />
    </div>
  );
}
