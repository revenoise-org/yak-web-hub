import type { Metadata } from "next";
import { Badge } from "@/components/ui/surface";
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
  const k = t.columns;
  const stateOf = (p: (typeof rows)[number]) => (p.active && p.validTo && p.validTo < today ? "expired" : p.active ? "valid" : "inactive");
  return (
    <div>
      {can.edit && <div className="mb-3 text-sm"><PublicSwitch name="showPromos" value={showPromos} label={a.showPromos} /></div>}
      <RecordManager form="promo" lang={lang} t={t} can={can} newLabel={a.newRecord.promo} defaults={{ price: 0, days: [1, 2, 3, 4, 5, 6, 7], active: true }}
        filters={[{ key: "state", label: k.state, all: t.shell.allFeminine, options: (["valid", "expired", "inactive"] as const).map((v) => ({ value: v, label: a[v] })) }]}
        columns={[{ key: "price", label: k.price }, { key: "days", label: k.days }, { key: "time", label: k.time, className: "md:whitespace-nowrap tabular-nums" }, { key: "validity", label: k.validity }, { key: "state", label: k.state }]}
        rows={rows.map(({ id, ...p }) => {
          const state = stateOf({ id, ...p }), text = p.description.values[lang] ?? p.description.values.es ?? "";
          return {
            id, title: p.name.values[lang] ?? p.name.values.es ?? "", subtitle: text || undefined, values: p, filters: { state }, find: [a[state]],
            cells: { price: p.price ? formatMoney(p.price, lang) : a.free, days: p.days.length === 7 ? a.everyDay : p.days.map((d) => weekdayShort(d, lang)).join(", "), time: `${p.startTime} – ${p.endTime}`, validity: p.validTo && `${a.until} ${formatDay(p.validTo, lang)}`, state: <Badge tone={state === "valid" ? "strong" : "outline"}>{a[state]}</Badge> },
          };
        })} />
    </div>
  );
}
