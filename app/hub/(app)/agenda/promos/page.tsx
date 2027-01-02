import type { Metadata } from "next";
import { Badge } from "@/components/ui/surface";
import { PublicSwitch } from "@/components/hub/agenda/week-tools";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { houseNow } from "@/lib/agenda/week";
import { getPromos } from "@/lib/data/catalogs";
import { formatDay, formatMoney, weekdayShort } from "@/lib/hub/format";
import { hoursRange } from "@/lib/time";
import { oneText } from "@/lib/web/localized";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("agenda_promos")).title });

export default async function PromosPage() {
  const { denied, t, lang } = await openPage("agenda_promos");
  if (denied) return denied;
  const { rows, can, showPromos } = await getPromos();
  const a = t.agenda, today = houseNow().date;
  const k = t.columns;
  const stateOf = (p: (typeof rows)[number]) => (p.active && p.validTo && p.validTo < today ? "expired" : p.active ? "valid" : "inactive");
  return (
    <div>
      {can.edit && <div className="mb-3 text-sm"><PublicSwitch name="showPromos" value={showPromos} label={a.showPromos} /></div>}
      <RecordManager form="promo" lang={lang} t={t} can={can} newLabel={a.newRecord.promo} duplicate={[]} view="cards" defaults={{ price: 0, days: [1, 2, 3, 4, 5, 6, 7], active: true }}
        filters={[{ key: "state", label: k.state, all: t.shell.allFeminine, options: (["valid", "expired", "inactive"] as const).map((v) => ({ value: v, label: a[v] })) }]}
        columns={[{ key: "deal", label: t.fields.deal, field: "deal" }, { key: "price", label: k.price, field: "price", className: "tabular-nums" }, { key: "days", label: k.days }, { key: "start", label: t.fields.startTime, field: "startTime", className: "tabular-nums" }, { key: "end", label: t.fields.endTime, field: "endTime", className: "tabular-nums" }, ...(rows.some((p) => p.moreTimes?.length) ? [{ key: "more", label: t.fields.moreTimes, className: "tabular-nums md:whitespace-nowrap" }] : []), { key: "validity", label: t.fields.validTo, field: "validTo", className: "md:whitespace-nowrap" }, { key: "state", label: k.state }, ...(can.edit ? [{ key: "active", label: t.fields.active, field: "active" }] : [])]}
        rows={rows.map(({ id, ...p }) => {
          const state = stateOf({ id, ...p }), text = oneText(p.description);
          return {
            id, title: oneText(p.name), subtitle: text || undefined, values: p, filters: { state }, find: [a[state], text, p.deal ?? ""], sort: { deal: p.deal, price: p.price, start: p.startTime, end: p.endTime, validity: p.validTo, state: a[state] },
            cells: { deal: p.deal, price: p.price ? formatMoney(p.price, lang) : p.deal ? undefined : a.free, days: p.days.length === 7 ? a.everyDay : p.days.map((d) => weekdayShort(d, lang)).join(", "), start: p.startTime, end: p.endTime, more: p.moreTimes?.map(hoursRange).join(", "), validity: p.validTo && formatDay(p.validTo, lang), state: <Badge tone={state === "valid" ? "strong" : "outline"}>{a[state]}</Badge> },
          };
        })} />
    </div>
  );
}
