import "server-only";
import type { HubLang } from "@/lib/data/types";
import type { ChartModule, ChartRow, TableModule } from "@/lib/hub/charts";
import { funnelOf, type Funnel } from "@/lib/hub/funnel";
import { formatMoney, formatNumber, formatShortDay, weekdayShort } from "@/lib/hub/format";
import { hubStrings } from "@/lib/i18n/hub";
import type { Count } from "@/lib/integrations/types";
import { adsMetrics, operationMetrics, organicMetrics, webMetrics, type SpanQuery } from "./metrics";

/** Arma los tableros de Métricas: las mismas cifras sirven para la pantalla y para el reporte con IA. */
export const DASHBOARDS = ["metrics_web", "metrics_ads", "metrics_organic", "metrics_operation"] as const;
export type DashboardId = (typeof DASHBOARDS)[number];
export interface Kpi { label: string; value: string; note: string }
export interface Dashboard { id: DashboardId; sample: boolean; span: number; current: string; last: string; range: { from: string; to: string }; kpis: Kpi[]; modules: (ChartModule | TableModule)[]; notice?: string; /** En pantalla se dibuja aparte; el módulo "funnel" es para el reporte con IA. */ funnel?: Funnel }

export async function getDashboard(id: DashboardId, q: SpanQuery, lang: HubLang): Promise<Dashboard> {
  const all = hubStrings[lang], t = all.metrics, k = all.kpi;
  const num = (n: number) => formatNumber(n, lang), money = (n: number) => formatMoney(n, lang), rate = (part: number, of: number) => (of ? (100 * part) / of : 0), pct = (n: number, digits = 1) => `${formatNumber(n, lang, digits)}%`;
  const days = <T extends { date: string }>(rows: T[], ...pick: ((d: T) => number)[]): ChartRow[] => rows.map((d) => ({ key: d.date, label: formatShortDay(d.date, lang), values: pick.map((p) => p(d)) }));
  const counts = (rows: Count[]): ChartRow[] => rows.map((r) => ({ key: r.key, label: r.name[lang], values: [r.count] }));
  const module = (key: string, title: string, nature: ChartModule["nature"], rows: ChartRow[], more: Partial<ChartModule> = {}): ChartModule => ({ id: key, title, nature, unit: "number", rows, type: nature === "time" || nature === "rate" ? "line" : "bar", w: 6, h: 5, ...more });
  const base = (r: { sample: boolean; span: number; current: string; last: string; range: { from: string; to: string } }) => ({ id, sample: r.sample, span: r.span, current: r.current, last: r.last, range: r.range });
  /** Contra el periodo anterior. Sin color: subir no siempre es bueno. */
  const versus = (span: number) => (now: number, before: number) => {
    if (!before) return "";
    const p = Math.round((100 * (now - before)) / before);
    return `${p === 0 ? t.same : `${p > 0 ? "+" : ""}${num(p)}%`} ${t.versus} ${span} ${t.before}`;
  };

  if (id === "metrics_web") {
    const r = await webMetrics(q), { now, before } = r, vs = versus(r.span);
    const conversion = rate(now.bookings, now.sessions);
    return { ...base(r), funnel: funnelOf(now.funnel.map((f) => ({ key: f.key, label: f.name[lang], count: f.count })), before.funnel),
      kpis: [
        { label: t.sessions, value: num(now.sessions), note: vs(now.sessions, before.sessions) }, { label: t.users, value: num(now.users), note: vs(now.users, before.users) },
        { label: t.bookings, value: num(now.bookings), note: vs(now.bookings, before.bookings) }, { label: k.conversion, value: pct(conversion, 2), note: `${k.conversionNote}. ${vs(conversion, rate(before.bookings, before.sessions))}` },
      ],
      modules: [
        module("daily", t.perDay, "time", days(now.days, (d) => d.sessions), { w: 12 }),
        module("funnel", t.funnel, "steps", now.funnel.map((f, i) => ({ key: f.key, label: f.name[lang], values: [f.count], ...(i > 0 && now.funnel[i - 1].count > 0 && { note: `${Math.round(rate(f.count, now.funnel[i - 1].count))}% ${t.ofPrevious}` }) })), { h: 6 }),
        module("sources", t.sources, "parts", counts(now.sources), { type: "pie", h: 6 }), module("languages", t.languages, "parts", counts(now.languages), { w: 4, h: 6 }), module("devices", k.devices, "parts", counts(now.devices), { type: "stacked", w: 4, h: 6 }), module("pages", k.topPages, "parts", counts(now.pages), { w: 4, h: 6 }),
      ] };
  }
  if (id === "metrics_ads") {
    const r = await adsMetrics(q), { now, before } = r, vs = versus(r.span);
    const each = (pick: (c: (typeof now.campaigns)[number]) => number) => now.campaigns.map((c) => ({ key: c.id, label: `${c.name} (${c.network})`, values: [pick(c)] }));
    const cost = now.bookings ? now.spend / now.bookings : 0, costBefore = before.bookings ? before.spend / before.bookings : 0;
    return { ...base(r),
      kpis: [
        { label: t.spend, value: money(now.spend), note: vs(now.spend, before.spend) }, { label: t.impressions, value: num(now.impressions), note: vs(now.impressions, before.impressions) }, { label: t.clicks, value: num(now.clicks), note: vs(now.clicks, before.clicks) },
        { label: k.ctr, value: pct(rate(now.clicks, now.impressions), 2), note: vs(rate(now.clicks, now.impressions), rate(before.clicks, before.impressions)) }, { label: k.cpc, value: now.clicks ? `$${formatNumber(now.spend / now.clicks, lang, 2)}` : "$0", note: before.clicks ? vs(now.spend / Math.max(1, now.clicks), before.spend / before.clicks) : "" },
        { label: k.conversions, value: num(now.bookings), note: vs(now.bookings, before.bookings) }, { label: k.costPerConversion, value: money(cost), note: vs(cost, costBefore) },
      ],
      modules: [
        module("daily", t.clicksPerDay, "time", days(now.days, (d) => d.clicks), { w: 12 }),
        module("spend", k.spendByCampaign, "parts", each((c) => c.spend), { unit: "money", w: 4 }), module("conversions", k.conversionsByCampaign, "parts", each((c) => c.bookings), { w: 4 }), module("cost", k.costByCampaign, "compare", each((c) => (c.bookings ? Math.round(c.spend / c.bookings) : 0)), { unit: "money", w: 4 }),
        { id: "campaigns", title: t.campaigns, w: 12, h: 5, head: [t.campaign, t.network, t.spend, t.impressions, t.clicks, k.conversions, k.costPerConversion], table: now.campaigns.map((c) => [c.name, c.network, money(c.spend), num(c.impressions), num(c.clicks), num(c.bookings), c.bookings ? money(c.spend / c.bookings) : ""]) },
      ] };
  }
  if (id === "metrics_organic") {
    const r = await organicMetrics(q), { now, before } = r, vs = versus(r.span);
    const each = (pick: (n: (typeof now.networks)[number]) => number) => now.networks.map((n) => ({ key: n.name, label: n.name, values: [pick(n)] }));
    const engagement = rate(now.interactions, now.reach);
    return { ...base(r),
      kpis: [
        { label: t.followers, value: num(now.followers), note: "" }, { label: t.newFollowers, value: num(now.newFollowers), note: vs(now.newFollowers, before.newFollowers) }, { label: t.reach, value: num(now.reach), note: vs(now.reach, before.reach) },
        { label: t.interactions, value: num(now.interactions), note: vs(now.interactions, before.interactions) }, { label: k.engagement, value: pct(engagement), note: `${k.engagementNote}. ${vs(engagement, rate(before.interactions, before.reach))}` },
      ],
      modules: [
        module("daily", t.reachPerDay, "time", days(now.days, (d) => d.reach), { w: 12 }),
        module("reach", `${t.networks}: ${t.reach.toLowerCase()}`, "parts", each((n) => n.reach), { w: 4 }), module("interactions", k.interactionsByNetwork, "parts", each((n) => n.interactions), { w: 4 }), module("followers", k.followersByNetwork, "parts", each((n) => n.followers), { type: "pie", w: 4 }),
        { id: "posts", title: t.posts, w: 12, h: 6, head: [t.post, t.network, t.date, t.reach, t.interactions], table: now.posts.map((p) => [p.text, p.network, formatShortDay(p.date, lang), num(p.reach), num(p.interactions)]) },
      ] };
  }
  const r = await operationMetrics(q), { now, before, showIncome } = r, vs = versus(r.span);
  const money2 = (label: string, a?: number, b?: number): Kpi[] => (a === undefined ? [] : [{ label, value: money(a), note: vs(a, b ?? 0) }]);
  const next = Math.round(r.upcoming.reduce((n, d) => n + d.occupancy, 0) / r.upcoming.length);
  const week = [1, 2, 3, 4, 5, 6, 7].map((day) => { const list = now.days.filter((d) => (new Date(`${d.date}T00:00:00Z`).getUTCDay() || 7) === day); return { key: String(day), label: weekdayShort(day, lang), values: [list.length ? Math.round(list.reduce((n, d) => n + d.occupancy, 0) / list.length) : 0] }; });
  return { ...base(r), ...(!showIncome && { notice: t.noIncome }),
    kpis: [
      { label: t.occupancy, value: pct(now.occupancy, 0), note: vs(now.occupancy, before.occupancy) }, ...money2(t.revenue, now.revenue, before.revenue), ...money2(t.adr, now.adr, before.adr), ...money2(k.revpar, now.revpar, before.revpar),
      { label: t.reservations, value: num(now.reservations), note: vs(now.reservations, before.reservations) }, { label: t.nights, value: num(now.nights), note: vs(now.nights, before.nights) },
      { label: k.stay, value: `${formatNumber(now.stay, lang, 1)} ${k.nights}`, note: vs(now.stay, before.stay) }, { label: k.lead, value: `${num(now.lead)} ${k.daysBefore}`, note: vs(now.lead, before.lead) },
      { label: k.direct, value: pct(now.direct, 0), note: k.directNote }, { label: k.cancelled, value: pct(now.cancelled, 0), note: vs(now.cancelled, before.cancelled) }, { label: k.noShow, value: pct(now.noShow, 0), note: vs(now.noShow, before.noShow) }, { label: k.next, value: pct(next, 0), note: "" },
    ],
    modules: [
      module("occupancy", t.occupancyPerDay, "rate", days(now.days, (d) => d.occupancy), { unit: "percent", w: 8 }), module("upcoming", k.upcoming, "rate", days(r.upcoming, (d) => d.occupancy), { unit: "percent", type: "column", w: 4 }),
      ...(showIncome ? [module("revenue", k.revenuePerDay, "time", days(now.days, (d) => d.revenue ?? 0), { unit: "money", w: 8 }), module("roomRevenue", k.revenueByRoom, "parts", now.byRoom.map((x) => ({ key: x.key, label: x.name[lang], values: [x.revenue ?? 0] })), { unit: "money", type: "pie", w: 4, h: 6 })] : []),
      module("rooms", k.occupancyByRoom, "compare", now.byRoom.map((x) => ({ key: x.key, label: x.name[lang], values: [x.occupancy] })), { unit: "percent", w: 4 }), module("weekdays", k.occupancyByWeekday, "compare", week, { unit: "percent", type: "column", w: 4 }),
      module("sources", t.sources, "parts", counts(now.sources), { w: 4 }), module("movement", k.movement, "time", days(now.days, (d) => d.arrivals, (d) => d.departures), { series: [k.arrivals, k.departures], w: 8 }),
      module("stays", k.stayLength, "parts", counts(now.stayLengths), { type: "column", w: 4 }), module("lead", k.leadTime, "parts", counts(now.leadTimes), { type: "column", w: 4 }), module("countries", k.countries, "parts", counts(now.countries), { w: 4, h: 6 }),
    ] };
}
