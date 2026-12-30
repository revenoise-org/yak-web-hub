import type { Metadata } from "next";
import { Bars, DataTable, Stats, TableToggle } from "@/components/hub/charts/bars";
import { change, Daily, PageHead, Shares, SpanPicker } from "@/components/hub/charts/report";
import { openPage } from "@/components/hub/open-page";
import { webMetrics } from "@/lib/data/metrics";
import { formatMoney, formatNumber, formatShortDay } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("metrics_web")).title });

export default async function WebMetricsPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const { denied, t: all, lang } = await openPage("metrics_web");
  if (denied) return denied;
  const t = all.metrics, { now, before, span, range, sample } = await webMetrics((await searchParams).d);
  const num = (n: number) => formatNumber(n, lang), vs = (a: number, b: number) => change(a, b, span, lang, t);
  return (
    <div className="mx-auto max-w-5xl">
      <PageHead title={all.pages.metrics_web} sample={sample} t={all}><SpanPicker path="/metrics/web" span={span} range={range} lang={lang} t={all} /></PageHead>
      <div className="flex flex-col gap-10">
        <Stats items={[{ label: t.sessions, value: num(now.sessions), note: vs(now.sessions, before.sessions) }, { label: t.users, value: num(now.users), note: vs(now.users, before.users) }, { label: t.bookings, value: num(now.bookings), note: vs(now.bookings, before.bookings) }]} />
        <Daily title={t.perDay} points={now.days.map((d) => ({ date: d.date, value: d.sessions }))} lang={lang} t={t} />
        <section className="max-w-2xl"><h2 className="mb-3 text-xl">{t.funnel}</h2>
          <Bars rows={now.funnel.map((f, i) => ({ key: f.key, label: f.name[lang], parts: [f.count], text: num(f.count), note: i > 0 && now.funnel[i - 1].count > 0 && `${Math.round((100 * f.count) / now.funnel[i - 1].count)}% ${t.ofPrevious}` }))} /></section>
        <div className="grid gap-10 md:grid-cols-2"><Shares title={t.sources} rows={now.sources} lang={lang} /><Shares title={t.languages} rows={now.languages} lang={lang} /></div>
      </div>
    </div>
  );
}
