import type { Metadata } from "next";
import { CopyValue } from "@/components/ui/copy";
import { Badge } from "@/components/ui/surface";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { Tabs } from "@/components/hub/tabs";
import { listContacts } from "@/lib/data/records";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("contacts")).title });

export default async function ContactsPage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { denied, t: all, lang } = await openPage("contacts");
  if (denied) return denied;
  const t = all.contacts, k = all.columns, { categories, contacts, hideForNew, can } = await listContacts();
  const managing = (await searchParams).c === "categories" && can.manageCategories;
  const choices = { categories: categories.map((x) => ({ value: x.id, label: x.name[lang] })), kinds: Object.entries(t.kinds).map(([value, label]) => ({ value, label })) };
  const link = "break-all underline-offset-4 hover:underline";
  return (
    <div>
      {can.manageCategories && <Tabs label={all.pages.contacts} items={[{ href: "/docs/contacts", label: all.pages.contacts, active: !managing }, { href: "/docs/contacts?c=categories", label: t.categories, active: managing }]} />}
      {managing ? (
        <RecordManager key="categories" form="category" lang={lang} t={all} can={can} choices={choices} newLabel={all.agenda.newRecord.category} defaults={{ kind: "other" }} columns={[{ key: "kind", label: k.kind }]}
          rows={categories.map((x) => ({ id: x.id, title: x.name[lang], cells: { kind: t.kinds[x.kind] }, find: [t.kinds[x.kind]], values: { nameEs: x.name.es, nameEn: x.name.en, kind: x.kind } }))} />
      ) : (
        <RecordManager key="all" form="contact" lang={lang} t={all} can={can} choices={choices} newLabel={all.agenda.newRecord.contact} hideForNew={hideForNew}
          talentCategories={categories.filter((x) => x.kind === "talent").map((x) => x.id)} bankOnOpen notice={t.simulated}
          filters={[{ key: "c", label: k.category, all: all.shell.allFeminine, options: choices.categories, field: "categoryId" }]}
          columns={[{ key: "category", label: k.category }, { key: "phone", label: k.phone }, { key: "email", label: k.email }, { key: "country", label: k.country }, { key: "bank", label: k.bank }, { key: "notes", label: k.notes, className: "md:max-w-60" }]}
          rows={contacts.map(({ contact: { id, createdAt: _, updatedAt: __, ...x }, category, talent, hide, hasBank }) => {
            const name = `${x.firstName} ${x.lastName}`.trim();
            return {
              id, title: talent?.stageName || name, subtitle: talent?.stageName ? name : undefined, hide, filters: { c: category.id }, find: [category.name[lang], talent?.country ?? "", x.notes ?? "", x.phone ?? "", x.email ?? ""],
              values: { ...x, stageName: talent?.stageName, country: talent?.country, instagram: talent?.instagram, mixesUrl: talent?.mixesUrl, ...(talent && { hasPlayedAtYak: talent.hasPlayedAtYak }) },
              tags: talent?.hasPlayedAtYak ? [{ label: t.played, tone: "laguna" as const }] : [],
              cells: {
                category: <Badge>{category.name[lang]}</Badge>, country: talent?.country, bank: hasBank ? <Badge tone="outline">{t.hasBank}</Badge> : undefined, notes: x.notes && <span className="line-clamp-2">{x.notes}</span>,
                phone: x.phone && <span className="inline-flex items-center gap-1 whitespace-nowrap"><a href={`tel:${x.phone.replace(/[^\d+]/g, "")}`} className={link}>{x.phone}</a><CopyValue value={x.phone} label={all.shell.copy} done={all.shell.copied} /></span>,
                email: x.email && <span className="inline-flex items-center gap-1"><a href={`mailto:${x.email}`} className={link}>{x.email}</a><CopyValue value={x.email} label={all.shell.copy} done={all.shell.copied} /></span>,
              },
            };
          })} />
      )}
    </div>
  );
}
