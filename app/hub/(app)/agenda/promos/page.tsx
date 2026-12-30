import type { Metadata } from "next";
import { PublicSwitch } from "@/components/hub/agenda/week-tools";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { cancunNow } from "@/lib/agenda/week";
import { getPromos } from "@/lib/data/catalogs";
import { formatDay, formatMoney, weekdayShort } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("agenda_promos")).title });

export default async function PromosPage() {
  const { denied, t, lang } = await openPage("agenda_promos");
  if (denied) return denied;
  const { rows, can, showPromos } = await getPromos();
  const a = t.agenda, today = cancunNow().date;
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-3xl">{t.pages.agenda_promos}</h1>
      <div className="my-4">{can.edit && <PublicSwitch name="showPromos" value={showPromos} label={a.showPromos} />}</div>
      <RecordManager form="promo" lang={lang} t={t} can={can} newLabel={a.newRecord.promo} defaults={{ price: 0, days: [1, 2, 3, 4, 5, 6, 7], active: true }}
        rows={rows.map(({ id, ...p }) => ({
          id, title: p.name.values[lang] ?? p.name.values.es ?? "", values: p,
          tags: [p.active && p.validTo && p.validTo < today ? { label: a.expired } : p.active ? { label: a.valid, strong: true } : { label: a.inactive }],
          lines: [`${p.price ? formatMoney(p.price, lang) : a.free}. ${p.days.length === 7 ? a.everyDay : p.days.map((d) => weekdayShort(d, lang)).join(", ")}, ${p.startTime} – ${p.endTime}${p.validTo ? `, ${a.until} ${formatDay(p.validTo, lang)}` : ""}`, p.description.values[lang] ?? p.description.values.es ?? ""].filter(Boolean),
        }))} />
    </div>
  );
}
