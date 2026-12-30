import type { Metadata } from "next";
import { Bars, DataTable, Stats, TableToggle } from "@/components/hub/charts/bars";
import { change, Daily, PageHead, Shares, SpanPicker } from "@/components/hub/charts/report";
import { openPage } from "@/components/hub/open-page";
import { organicMetrics } from "@/lib/data/metrics";
import { formatMoney, formatNumber, formatShortDay } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("metrics_organic")).title });

export default async function OrganicMetricsPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const { denied, t: all, lang } = await openPage("metrics_organic");
  if (denied) return denied;
  const t = all.metrics, { now, before, span, range, sample } = await organicMetrics((await searchParams).d);
  const num = (n: number) => formatNumber(n, lang), vs = (a: number, b: number) => change(a, b, span, lang, t);
  return (
    <div className="mx-auto max-w-5xl">
      <PageHead title={all.pages.metrics_organic} sample={sample} t={all}><SpanPicker path="/metrics/organic" span={span} range={range} lang={lang} t={all} /></PageHead>
      <div className="flex flex-col gap-10">
        <Stats items={[{ label: t.followers, value: num(now.followers) }, { label: t.newFollowers, value: num(now.newFollowers), note: vs(now.newFollowers, before.newFollowers) }, { label: t.reach, value: num(now.reach), note: vs(now.reach, before.reach) }, { label: t.interactions, value: num(now.interactions), note: vs(now.interactions, before.interactions) }]} />
        <Daily title={t.reachPerDay} points={now.days.map((d) => ({ date: d.date, value: d.reach }))} lang={lang} t={t} />
        <section className="max-w-2xl"><h2 className="mb-3 text-xl">{t.networks}: {t.reach.toLowerCase()}</h2><Bars rows={now.networks.map((n) => ({ key: n.name, label: n.name, parts: [n.reach], text: num(n.reach), tip: [`${t.followers}: ${num(n.followers)}`, `${t.interactions}: ${num(n.interactions)}`] }))} />
          <TableToggle label={t.table}><DataTable caption={t.networks} head={[t.network, t.followers, t.reach, t.interactions]} rows={now.networks.map((n) => [n.name, num(n.followers), num(n.reach), num(n.interactions)])} /></TableToggle></section>
        <section><h2 className="mb-3 text-xl">{t.posts}</h2><DataTable caption={t.posts} head={[t.post, t.network, t.date, t.reach, t.interactions]} rows={now.posts.map((p) => [p.text, p.network, formatShortDay(p.date, lang), num(p.reach), num(p.interactions)])} /></section>
      </div>
    </div>
  );
}
