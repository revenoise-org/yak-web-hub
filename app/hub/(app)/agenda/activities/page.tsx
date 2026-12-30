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
  const k = t.columns, talentOf = (id?: string) => choices.talents.find((x) => x.value === id)?.label;
  return (
    <RecordManager form="activity" lang={lang} t={t} can={can} addable={addable} choices={{ ...choices, colors }} newLabel={t.agenda.newRecord.activity} defaults={{ color: "laguna", guestPrice: 0, externalPrice: 0 }}
      columns={[{ key: "time", label: k.time, className: "md:whitespace-nowrap tabular-nums" }, { key: "guests", label: k.guests }, { key: "visitors", label: k.visitors }, { key: "talent", label: k.talent }, { key: "notes", label: k.notes, className: "md:max-w-64" }]}
      rows={rows.map(({ id, ...a }) => ({
        id, title: a.name.values[lang] ?? a.name.values.es ?? "", swatch: a.color, values: a, find: [talentOf(a.talentId) ?? "", a.internalNotes ?? ""],
        cells: { time: `${a.startTime} – ${a.endTime}`, guests: price(a.guestPrice), visitors: price(a.externalPrice), talent: talentOf(a.talentId), notes: a.internalNotes && <span className="line-clamp-2">{a.internalNotes}</span> },
      }))} />
  );
}
