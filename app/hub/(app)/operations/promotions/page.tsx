import type { Metadata } from "next";
import { Badge } from "@/components/ui/surface";
import { PageHead } from "@/components/hub/charts/report";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { RibbonSettings } from "@/components/hub/ribbon-settings";
import { StatusTag } from "@/components/hub/status";
import { getPromotions } from "@/lib/data/metrics";
import type { ManualPromotion } from "@/lib/data/types";
import { formatDay } from "@/lib/hub/format";
import { addDays } from "@/lib/web/booking";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("ops_promotions")).title });
const STATES = ["active", "upcoming", "ended", "off"] as const;

export default async function PromotionsPage() {
  const { denied, t: all, lang } = await openPage("ops_promotions");
  if (denied) return denied;
  const t = all.ops, { sample, today, promotions, manual, ribbon, can } = await getPromotions();
  const k = all.columns;
  const rows = [
    ...promotions.map((p) => ({ ...p, code: undefined, notes: undefined, locked: true, web: {} as Partial<ManualPromotion> })),
    ...manual.map((p) => ({ id: p.id, name: p.name, discount: p.discount, minNights: p.minNights, from: p.validFrom, to: p.validTo, active: p.active, code: p.code, notes: p.internalNotes, locked: false, web: { ribbon: p.ribbon, webText: p.webText, webLink: p.webLink, showUntil: p.showUntil } as Partial<ManualPromotion> })),
  ].sort((a, b) => b.to.localeCompare(a.to));
  return (
    <div>
      <PageHead sample={sample} t={all}><p className="text-sm text-muted-foreground">{t.promosNote}</p></PageHead>
      <RibbonSettings value={ribbon} canEdit={can.edit} count={manual.filter((p) => p.ribbon && p.active && p.validFrom <= today && p.validTo >= today).length} t={t} />
      <RecordManager form="promotion" lang={lang} t={all} can={can} newLabel={all.agenda.newRecord.promotion} defaults={{ active: true, minNights: 1, validFrom: today, validTo: addDays(today, 30) }}
        filters={[{ key: "state", label: k.state, all: all.shell.all, options: STATES.map((value) => ({ value, label: t[value] })) }, { key: "origin", label: k.origin, all: all.shell.all, options: [{ value: "cloudbeds", label: "Cloudbeds" }, { value: "manual", label: t.manual }] }]}
        columns={[{ key: "discount", label: k.discount }, { key: "validity", label: k.validity }, { key: "nights", label: k.minNights }, { key: "code", label: k.code }, { key: "origin", label: k.origin }, { key: "ribbon", label: t.ribbon }, { key: "state", label: k.state }]}
        rows={rows.map((p) => {
          const state = p.to < today ? "ended" : !p.active ? "off" : p.from > today ? "upcoming" : "active";
          return {
            id: p.id, title: p.name, locked: p.locked, filters: { state, origin: p.locked ? "cloudbeds" : "manual" }, find: [p.code ?? "", p.notes ?? ""],
            values: { name: p.name, discount: p.discount, minNights: p.minNights, validFrom: p.from, validTo: p.to, code: p.code, active: p.active, internalNotes: p.notes, ...p.web },
            cells: { discount: p.discount > 0 && <strong className="tabular-nums">{p.discount}%</strong>, validity: `${formatDay(p.from, lang)} – ${formatDay(p.to, lang)}`, nights: p.minNights || undefined, code: p.code && <code>{p.code}</code>, origin: <Badge tone={p.locked ? "neutral" : "outline"}>{p.locked ? "Cloudbeds" : t.manual}</Badge>, ribbon: p.web.ribbon && <Badge tone="arena">{t.inRibbon}</Badge>, state: <StatusTag status={{ active: "approved", upcoming: "scheduled", ended: "cancelled", off: "cancelled" }[state]} label={t[state]} /> },
          };
        })} />
    </div>
  );
}
