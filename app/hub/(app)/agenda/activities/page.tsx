import type { Metadata } from "next";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { getActivities } from "@/lib/data/catalogs";
import { formatMoney } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("agenda_activities")).title });

export default async function ActivitiesPage() {
  const { denied, t, lang } = await openPage("agenda_activities");
  if (denied) return denied;
  const { rows, choices, can } = await getActivities();
  const colors = Object.entries(t.colors).map(([value, label]) => ({ value, label }));
  const price = (n: number) => (n ? formatMoney(n, lang) : t.agenda.free);
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-5 text-3xl">{t.pages.agenda_activities}</h1>
      <RecordManager form="activity" lang={lang} t={t} can={can} choices={{ ...choices, colors }} newLabel={t.agenda.newRecord.activity} defaults={{ color: "laguna", guestPrice: 0, externalPrice: 0 }}
        rows={rows.map(({ id, ...a }) => ({
          id, title: a.name.values[lang] ?? a.name.values.es ?? "", swatch: a.color, values: a,
          lines: [`${a.startTime} – ${a.endTime}. ${t.agenda.guests}: ${price(a.guestPrice)}. ${t.agenda.visitors}: ${price(a.externalPrice)}`, choices.talents.find((x) => x.value === a.talentId)?.label ?? ""].filter(Boolean),
        }))} />
    </div>
  );
}
