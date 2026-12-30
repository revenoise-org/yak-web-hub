import type { Metadata } from "next";
import { Bars, DataTable, Stats, TableToggle } from "@/components/hub/charts/bars";
import { change, Daily, PageHead, Shares, SpanPicker } from "@/components/hub/charts/report";
import { openPage } from "@/components/hub/open-page";
import { operationMetrics } from "@/lib/data/metrics";
import { formatMoney, formatNumber, formatShortDay } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("metrics_operation")).title });

export default async function OperationMetricsPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const { denied, t: all, lang } = await openPage("metrics_operation");
  if (denied) return denied;
  const t = all.metrics, { now, before, span, range, sample, showIncome } = await operationMetrics((await searchParams).d);
  const num = (n: number) => formatNumber(n, lang), vs = (a: number, b: number) => change(a, b, span, lang, t);
  return (
    <div className="mx-auto max-w-5xl">
      <PageHead title={all.pages.metrics_operation} sample={sample} t={all}><SpanPicker path="/metrics/operation" span={span} range={range} lang={lang} t={all} /></PageHead>
      <div className="flex flex-col gap-10">
        <Stats items={[{ label: t.occupancy, value: `${now.occupancy}%`, note: vs(now.occupancy, before.occupancy) }, { label: t.reservations, value: num(now.reservations), note: vs(now.reservations, before.reservations) }, { label: t.nights, value: num(now.nights), note: vs(now.nights, before.nights) },
          ...(now.revenue !== undefined && now.adr !== undefined ? [{ label: t.revenue, value: formatMoney(now.revenue, lang), note: vs(now.revenue, before.revenue ?? 0) }, { label: t.adr, value: formatMoney(now.adr, lang), note: vs(now.adr, before.adr ?? 0) }] : [])]} />
        {!showIncome && <p className="text-muted-foreground">{t.noIncome}</p>}
        <Daily title={t.occupancyPerDay} unit="%" points={now.days.map((d) => ({ date: d.date, value: d.occupancy }))} lang={lang} t={t} />
        <div className="max-w-2xl"><Shares title={t.sources} rows={now.sources} lang={lang} /></div>
      </div>
    </div>
  );
}
