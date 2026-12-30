import type { Metadata } from "next";
import { Bars, DataTable, Stats, TableToggle } from "@/components/hub/charts/bars";
import { change, Daily, PageHead, Shares, SpanPicker } from "@/components/hub/charts/report";
import { openPage } from "@/components/hub/open-page";
import { adsMetrics } from "@/lib/data/metrics";
import { formatMoney, formatNumber, formatShortDay } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("metrics_ads")).title });

export default async function AdsMetricsPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const { denied, t: all, lang } = await openPage("metrics_ads");
  if (denied) return denied;
  const t = all.metrics, { now, before, span, range, sample } = await adsMetrics((await searchParams).d);
  const num = (n: number) => formatNumber(n, lang), vs = (a: number, b: number) => change(a, b, span, lang, t);
  return (
    <div className="mx-auto max-w-5xl">
      <PageHead title={all.pages.metrics_ads} sample={sample} t={all}><SpanPicker path="/metrics/ads" span={span} range={range} lang={lang} t={all} /></PageHead>
      <div className="flex flex-col gap-10">
        <Stats items={[{ label: t.spend, value: formatMoney(now.spend, lang), note: vs(now.spend, before.spend) }, { label: t.impressions, value: num(now.impressions), note: vs(now.impressions, before.impressions) }, { label: t.clicks, value: num(now.clicks), note: vs(now.clicks, before.clicks) }, { label: t.bookings, value: num(now.bookings), note: vs(now.bookings, before.bookings) }, { label: t.costPerBooking, value: now.bookings ? formatMoney(now.spend / now.bookings, lang) : "0" }]} />
        <Daily title={t.clicksPerDay} points={now.days.map((d) => ({ date: d.date, value: d.clicks }))} lang={lang} t={t} />
        <section><h2 className="mb-3 text-xl">{t.campaigns}</h2><DataTable caption={t.campaigns} head={[t.campaign, t.network, t.spend, t.impressions, t.clicks, t.bookings]} rows={now.campaigns.map((c) => [c.name, c.network, formatMoney(c.spend, lang), num(c.impressions), num(c.clicks), num(c.bookings)])} /></section>
      </div>
    </div>
  );
}
