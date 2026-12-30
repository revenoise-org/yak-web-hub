import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
import { PageHead } from "@/components/hub/charts/report";
import { openPage } from "@/components/hub/open-page";
import { StatusTag } from "@/components/hub/status";
import { getPromotions } from "@/lib/data/metrics";
import { formatDay } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("ops_promotions")).title });

export default async function PromotionsPage() {
  const { denied, t: all, lang } = await openPage("ops_promotions");
  if (denied) return denied;
  const t = all.ops, { sample, today, promotions } = await getPromotions();
  const k = all.columns;
  return (
    <div>
      <PageHead sample={sample} t={all}><p className="text-sm text-muted-foreground">{t.readOnly}</p></PageHead>
      {!promotions.length ? <EmptyState title={all.records.empty} /> : (
        <Table label={all.pages.ops_promotions} head={[{ label: k.name }, { label: k.validity }, { label: k.minNights }, { label: k.discount }, { label: k.state }]}>
          {promotions.map((p) => {
            const state = p.to < today ? "ended" : !p.active ? "off" : p.from > today ? "upcoming" : "active";
            return <Row key={p.id}><Cell className="font-medium">{p.name}</Cell><Cell label={k.validity}>{formatDay(p.from, lang)} – {formatDay(p.to, lang)}</Cell><Cell label={k.minNights}>{p.minNights}</Cell><Cell label={k.discount} className="font-semibold tabular-nums">{p.discount}%</Cell><Cell label={k.state}><StatusTag status={{ active: "approved", upcoming: "scheduled", ended: "cancelled", off: "cancelled" }[state]} label={t[state]} /></Cell></Row>;
          })}
        </Table>
      )}
    </div>
  );
}
