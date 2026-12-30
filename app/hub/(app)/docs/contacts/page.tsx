import type { Metadata } from "next";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { Tabs } from "@/components/hub/tabs";
import { listContacts } from "@/lib/data/records";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("contacts")).title });

export default async function ContactsPage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { denied, t: all, lang } = await openPage("contacts");
  if (denied) return denied;
  const t = all.contacts, { categories, contacts, hideForNew, can } = await listContacts();
  const { c } = await searchParams;
  const managing = c === "categories" && can.manageCategories;
  const active = categories.find((x) => x.id === c);
  const shown = active ? contacts.filter((x) => x.category.id === active.id) : contacts;
  const choices = { categories: categories.map((x) => ({ value: x.id, label: x.name[lang] })), kinds: Object.entries(t.kinds).map(([value, label]) => ({ value, label })) };
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-3xl">{all.pages.contacts}</h1>
      <Tabs label={t.categories} items={[
        { href: "/docs/contacts", label: t.all, active: !active && !managing },
        ...categories.map((x) => ({ href: `/docs/contacts?c=${x.id}`, label: x.name[lang], active: active?.id === x.id })),
        ...(can.manageCategories ? [{ href: "/docs/contacts?c=categories", label: t.manageCategories, active: managing }] : []),
      ]} />
      {managing ? (
        <RecordManager key="categories" form="category" lang={lang} t={all} can={can} choices={choices} newLabel={all.agenda.newRecord.category} defaults={{ kind: "other" }}
          rows={categories.map((x) => ({ id: x.id, title: x.name[lang], lines: [t.kinds[x.kind]], values: { nameEs: x.name.es, nameEn: x.name.en, kind: x.kind } }))} />
      ) : (
        <RecordManager key={active?.id ?? "all"} form="contact" lang={lang} t={all} can={can} choices={choices} newLabel={all.agenda.newRecord.contact} defaults={{ categoryId: active?.id }} hideForNew={hideForNew}
          talentCategories={categories.filter((x) => x.kind === "talent").map((x) => x.id)} bankOnOpen notice={t.simulated}
          rows={shown.map(({ contact: { id, createdAt: _, updatedAt: __, ...x }, category, talent, hide, hasBank }) => {
            const name = `${x.firstName} ${x.lastName}`.trim();
            return {
              id, title: talent?.stageName || name, hide, values: { ...x, stageName: talent?.stageName, country: talent?.country, instagram: talent?.instagram, mixesUrl: talent?.mixesUrl, ...(talent && { hasPlayedAtYak: talent.hasPlayedAtYak }) },
              lines: [talent?.stageName ? name : "", talent?.country ?? "", x.notes ?? ""].filter(Boolean),
              tags: [...(active ? [] : [{ label: category.name[lang] }]), ...(talent?.hasPlayedAtYak ? [{ label: t.played }] : []), ...(hasBank ? [{ label: t.hasBank }] : [])],
              links: [...(x.phone ? [{ label: x.phone, href: `tel:${x.phone.replace(/[^\d+]/g, "")}` }] : []), ...(x.email ? [{ label: x.email, href: `mailto:${x.email}` }] : [])],
            };
          })} />
      )}
    </div>
  );
}
