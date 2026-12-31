import type { Metadata } from "next";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { getActivities } from "@/lib/data/catalogs";
import { formatMoney } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("agenda_activities")).title });

export default async function ActivitiesPage() {
  const { denied, t, lang } = await openPage("agenda_activities");
  if (denied) return denied;
  const { rows, choices, addable, can } = await getActivities();
  const colors = Object.entries(t.colors).map(([value, label]) => ({ value, label }));
  const price = (n: number) => (n ? formatMoney(n, lang) : t.agenda.free);
  const about = (d: (typeof rows)[number]["description"]) => d.values[lang] ?? d.values.es ?? "";
  const k = t.columns, talentOf = (id?: string) => choices.talents.find((x) => x.value === id)?.label;
  return (
    <RecordManager form="activity" lang={lang} t={t} can={can} addable={addable} choices={{ ...choices, colors }} newLabel={t.agenda.newRecord.activity} duplicate={[]} defaults={{ color: "laguna", guestPrice: 0, externalPrice: 0 }}
      columns={[{ key: "description", label: k.description, className: "md:min-w-56 md:max-w-72" }, { key: "start", label: t.fields.startTime, field: "startTime", className: "tabular-nums" }, { key: "end", label: t.fields.endTime, field: "endTime", className: "tabular-nums" }, { key: "guests", label: k.guests, field: "guestPrice", className: "tabular-nums" }, { key: "visitors", label: k.visitors, field: "externalPrice", className: "tabular-nums" }, { key: "talent", label: k.talent, field: "talentId", className: "md:whitespace-nowrap" }, { key: "notes", label: k.notes, className: "md:max-w-64" }]}
      rows={rows.map(({ id, ...a }) => ({
        id, title: a.name.values[lang] ?? a.name.values.es ?? "", swatch: a.color, values: a, find: [talentOf(a.talentId) ?? "", a.internalNotes ?? "", about(a.description)], sort: { start: a.startTime, end: a.endTime, guests: a.guestPrice, visitors: a.externalPrice, talent: talentOf(a.talentId) },
        cells: { description: about(a.description) && <span className="line-clamp-2">{about(a.description)}</span>, start: a.startTime, end: a.endTime, guests: price(a.guestPrice), visitors: price(a.externalPrice), talent: talentOf(a.talentId), notes: a.internalNotes && <span className="line-clamp-2">{a.internalNotes}</span> },
      }))} />
  );
}
