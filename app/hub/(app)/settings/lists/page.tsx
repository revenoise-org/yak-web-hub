import type { Metadata } from "next";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { Tabs } from "@/components/hub/tabs";
import { Badge } from "@/components/ui/surface";
import { getLists } from "@/lib/data/records";
import { LISTS, TONES } from "@/lib/hub/lists";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("settings_lists")).title });

export default async function ListsPage({ searchParams }: { searchParams: Promise<{ l?: string }> }) {
  const { denied, t, lang } = await openPage("settings_lists");
  if (denied) return denied;
  const wanted = (await searchParams).l, list = LISTS.find((x) => x.form === wanted) ?? LISTS[0];
  const { lists, categories, catalog, uses, can } = await getLists();
  const k = t.columns, other = lang === "es" ? "en" : "es";
  const used = (id: string) => (uses[id] ? `${uses[id]} ${uses[id] === 1 ? t.shell.one : t.lists.records}` : undefined);
  const common = { form: list.form, lang, t, can, newLabel: t.agenda.newRecord[list.form] };
  return (
    <div>
      <p className="mb-4 max-w-prose text-sm text-muted-foreground">{t.lists.intro}</p>
      <Tabs label={t.pages.settings_lists} items={LISTS.map((x) => ({ href: `/settings/lists?l=${x.form}`, label: t.lists.names[x.key], active: x === list }))} />
      {list.form === "category" ? (
        <RecordManager key={list.form} {...common} defaults={{ kind: "other" }} choices={{ kinds: Object.entries(t.contacts.kinds).map(([value, label]) => ({ value, label })) }} columns={[{ key: "other", label: k.other }, { key: "kind", label: k.kind }, { key: "used", label: k.used }]}
          rows={categories.map((x) => ({ id: x.id, title: x.name[lang], values: { nameEs: x.name.es, nameEn: x.name.en, kind: x.kind }, cells: { other: x.name[other], kind: t.contacts.kinds[x.kind], used: used(x.id) } }))} />
      ) : list.form === "link_category" || list.form === "contact_status" ? (
        <RecordManager key={list.form} {...common} defaults={{ tone: "neutral" }} choices={{ tones: TONES.map((value) => ({ value, label: t.lists.tones[value] })) }} columns={[{ key: "other", label: k.other }, { key: "color", label: k.color }, { key: "used", label: k.used }]}
          rows={lists.filter((x) => x.list === list.form).map((x) => ({ id: x.id, title: x.name[lang], values: { nameEs: x.name.es, nameEn: x.name.en, tone: x.tone ?? "neutral" }, cells: { other: x.name[other], color: <Badge tone={x.tone}>{t.lists.tones[x.tone ?? "neutral"]}</Badge>, used: used(x.id) } }))} />
      ) : (
        <RecordManager key={list.form} {...common} columns={[{ key: "description", label: k.description }, { key: "used", label: k.used }]}
          rows={catalog.filter((x) => x.kind === list.form).map((x) => ({ id: x.id, title: x.name, values: { name: x.name, description: x.description, internalNotes: x.internalNotes }, cells: { description: x.description?.values[lang], used: used(x.id) } }))} />
      )}
    </div>
  );
}
