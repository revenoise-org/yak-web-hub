import "server-only";
import type { HubLang } from "@/lib/data/types";
import type { ChartModule, ChartRow, TableModule } from "@/lib/hub/charts";
import { funnelOf, type Funnel } from "@/lib/hub/funnel";
import { roiOf } from "@/lib/hub/innovation";
import { formatMoney, formatMonth, formatNumber, formatShortDay, weekdayShort } from "@/lib/hub/format";
import { hubStrings } from "@/lib/i18n/hub";
import { ConnectionError } from "@/lib/integrations/remember";
import type { Count } from "@/lib/integrations/types";
import { adsMetrics, operationMetrics, organicMetrics, spans, webMetrics, type SpanQuery } from "./metrics";

const monthEnd = (day: string) => { const [y, m] = day.split("-").map(Number); return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); };
/** Arma los tableros de Métricas: las mismas cifras sirven para la pantalla y para el reporte con IA. */
export const DASHBOARDS = ["metrics_web", "metrics_ads", "metrics_organic", "metrics_operation"] as const;
export type DashboardId = (typeof DASHBOARDS)[number];
export interface Kpi { label: string; value: string; note: string }
export interface Dashboard { id: DashboardId; sample: boolean; span: number; current: string; last: string; range: { from: string; to: string }; previous: { from: string; to: string }; /** La conexión no dejó leer: no hay cifras, y no se enseñan ejemplos en su lugar. */ problem?: ConnectionError["kind"]; /** Qué respondió cada red, si ninguna dejó leer. */ detail?: string; kpis: Kpi[]; modules: (ChartModule | TableModule)[]; notice?: string; /** En pantalla se dibuja aparte; el módulo "funnel" es para el reporte con IA. */ funnel?: Funnel }

export async function getDashboard(id: DashboardId, q: SpanQuery, lang: HubLang): Promise<Dashboard> {
  try { return await build(id, q, lang); } catch (e) {
    if (!(e instanceof ConnectionError)) throw e;
    console.error(e.message);
    const s = spans(q);
    return { id, sample: false, span: s.days, current: s.current, last: s.last, range: s.range, previous: s.previous, problem: e.kind, ...(e.detail && { detail: e.detail }), kpis: [], modules: [] };
  }
}
async function build(id: DashboardId, q: SpanQuery, lang: HubLang): Promise<Dashboard> {
  const all = hubStrings[lang], t = all.metrics, k = all.kpi;
  const num = (n: number) => formatNumber(n, lang), money = (n: number) => formatMoney(n, lang), rate = (part: number, of: number) => (of ? (100 * part) / of : 0), pct = (n: number, digits = 1) => `${formatNumber(n, lang, digits)}%`;
  const days = <T extends { date: string }>(rows: T[], ...pick: ((d: T) => number)[]): ChartRow[] => rows.map((d) => ({ key: d.date, label: formatShortDay(d.date, lang), values: pick.map((p) => p(d)) }));
  const counts = (rows: Count[]): ChartRow[] => rows.map((r) => ({ key: r.key, label: r.name[lang], values: [r.count] }));
  const module = (key: string, title: string, nature: ChartModule["nature"], rows: ChartRow[], more: Partial<ChartModule> = {}): ChartModule => ({ id: key, title, nature, unit: "number", rows, type: nature === "time" || nature === "rate" ? "line" : "bar", w: 6, h: 5, ...more });
  const base = (r: { sample: boolean; span: number; current: string; last: string; range: { from: string; to: string }; previous: { from: string; to: string } }) => ({ id, sample: r.sample, span: r.span, current: r.current, last: r.last, range: r.range, previous: r.previous });
  /** Contra el periodo anterior. Sin color: subir no siempre es bueno. */
  const change = (now: number, before: number) => { const p = (before ? Math.round((100 * (now - before)) / before) : 0) || 0; return `${p > 0 ? "+" : ""}${num(p)}%`; };
  const versus = (r: { span: number; current: string }) => (now: number, before: number) => {
    if (!before) return "";
    const c = change(now, before);
    return `${c === "0%" ? t.same : c} ${r.current === "month" || r.current === "last" ? t.versusMonth : `${t.versus} ${r.span} ${t.before}`}`;
  };
  /** Cada grupo con su cambio contra el periodo anterior. */
  const compared = (now: Count[], before: Count[], vs: (a: number, b: number) => string): ChartRow[] => now.map((c) => { const note = vs(c.count, before.find((b) => b.key === c.key)?.count ?? 0); return { key: c.key, label: c.name[lang], values: [c.count], ...(note && { note }) }; });
  /** Mes contra mes: una gráfica con la cifra principal y una tabla con todas. Los porcentajes cambian en puntos. */
  type Column<T> = { label: string; of: (x: T) => number; as: (n: number) => string; points?: true };
  const monthly = <T,>(months: { range: { from: string; to: string }; now: T; before: T }[], unit: ChartModule["unit"], columns: Column<T>[]): (ChartModule | TableModule)[] => {
    const name = (range: { from: string; to: string }) => `${formatMonth(range.from, lang)}${months[0].range === range && range.to < monthEnd(range.from) ? ` (1–${Number(range.to.slice(8))})` : ""}`;
    const cell = ({ of, as, points }: Column<T>, now: T, before: T) => { const a = of(now), b = of(before), gap = Math.round(10 * (a - b)) / 10 || 0; if (Number.isNaN(a)) return "—"; return `${as(a)}${!b ? "" : ` (${points ? `${gap > 0 ? "+" : ""}${formatNumber(gap, lang, Math.abs(gap) < 100 ? 1 : 0)}\u00a0${t.points}` : change(a, b)})`}`; };
    return [
      { id: "mom", title: t.monthly, w: 12, h: 7, head: [t.month, ...columns.map((c) => c.label)], table: months.map((m) => [name(m.range), ...columns.map((c) => cell(c, m.now, m.before))]) },
      module("months", `${columns[0].label} ${t.perMonth}`, "compare", [...months].reverse().map((m) => ({ key: m.range.from, label: name(m.range), values: [Math.round(columns[0].of(m.now) * 10) / 10] })), { unit, type: "column", w: 4 }),
    ];
  };

  if (id === "metrics_web") {
    const r = await webMetrics(q), { now, before } = r, vs = versus(r);
    const conversion = rate(now.bookings, now.sessions), [goal, goalNote] = now.goal === "purchase" ? [t.bookings, k.conversionNote] : [t.checkouts, t.checkoutsNote];
    return { ...base(r), funnel: funnelOf(now.funnel.map((f) => ({ key: f.key, label: f.name[lang], count: f.count })), before.funnel),
      kpis: [
        { label: t.sessions, value: num(now.sessions), note: vs(now.sessions, before.sessions) }, { label: t.users, value: num(now.users), note: vs(now.users, before.users) },
        { label: goal, value: num(now.bookings), note: vs(now.bookings, before.bookings) }, { label: k.conversion, value: pct(conversion, 2), note: `${goalNote}. ${vs(conversion, rate(before.bookings, before.sessions))}` },
      ],
      modules: [
        ...monthly(r.months, "number", [{ label: t.sessions, of: (x) => x.sessions, as: num }, { label: t.users, of: (x) => x.users, as: num }, { label: goal, of: (x) => x.bookings, as: num }, { label: k.conversion, of: (x) => rate(x.bookings, x.sessions), as: (n) => pct(n, 2), points: true }]),
        module("daily", t.perDay, "time", days(now.days, (d) => d.sessions), { w: 8 }),
        module("funnel", t.funnel, "steps", now.funnel.map((f, i) => ({ key: f.key, label: f.name[lang], values: [f.count], ...(i > 0 && now.funnel[i - 1].count > 0 && { note: `${Math.round(rate(f.count, now.funnel[i - 1].count))}% ${t.ofPrevious}` }) })), { h: 6 }),
        module("sources", t.sources, "parts", compared(now.sources, before.sources, vs), { h: 6 }), module("languages", t.languages, "parts", counts(now.languages), { w: 4, h: 6 }), module("devices", k.devices, "parts", counts(now.devices), { type: "stacked", w: 4, h: 6 }), module("pages", k.topPages, "parts", counts(now.pages), { w: 4, h: 6 }),
      ] };
  }
  if (id === "metrics_ads") {
    const r = await adsMetrics(q), { now, before } = r, vs = versus(r);
    const each = (pick: (c: (typeof now.campaigns)[number]) => number) => now.campaigns.map((c) => ({ key: c.id, label: `${c.name} (${c.network})`, values: [pick(c)] }));
    const cost = now.bookings ? now.spend / now.bookings : 0, costBefore = before.bookings ? before.spend / before.bookings : 0;
    return { ...base(r), ...(now.missing && { notice: t.adsMissing.replace("{networks}", now.missing.map((m) => `${m.network} (${m.code})`).join(", ")) }),
      kpis: [
        { label: now.currency && now.currency !== "MXN" ? `${t.spend} (${now.currency})` : t.spend, value: money(now.spend), note: vs(now.spend, before.spend) }, { label: t.impressions, value: num(now.impressions), note: vs(now.impressions, before.impressions) }, { label: t.clicks, value: num(now.clicks), note: vs(now.clicks, before.clicks) },
        { label: k.ctr, value: pct(rate(now.clicks, now.impressions), 2), note: vs(rate(now.clicks, now.impressions), rate(before.clicks, before.impressions)) }, { label: k.cpc, value: now.clicks ? `$${formatNumber(now.spend / now.clicks, lang, 2)}` : "$0", note: before.clicks ? vs(now.spend / Math.max(1, now.clicks), before.spend / before.clicks) : "" },
        { label: k.conversions, value: num(now.bookings), note: vs(now.bookings, before.bookings) }, { label: k.costPerConversion, value: money(cost), note: vs(cost, costBefore) },
      ],
      modules: [
        ...monthly(r.months, "money", [{ label: t.spend, of: (x) => x.spend, as: money }, { label: t.clicks, of: (x) => x.clicks, as: num }, { label: k.conversions, of: (x) => x.bookings, as: num }, { label: k.costPerConversion, of: (x) => (x.bookings ? x.spend / x.bookings : 0), as: money }]),
        ...(now.days.length ? [module("daily", t.clicksPerDay, "time", days(now.days, (d) => d.clicks), { w: 8 })] : []),
        module("spend", k.spendByCampaign, "parts", each((c) => c.spend), { unit: "money", w: 4 }), module("conversions", k.conversionsByCampaign, "parts", each((c) => c.bookings), { w: 4 }), module("cost", k.costByCampaign, "compare", each((c) => (c.bookings ? Math.round(c.spend / c.bookings) : 0)), { unit: "money", w: 4 }),
        { id: "campaigns", title: t.campaigns, w: 12, h: 5, head: [t.campaign, t.network, t.spend, t.impressions, t.clicks, k.conversions, k.costPerConversion], table: now.campaigns.map((c) => [c.name, c.network, money(c.spend), num(c.impressions), num(c.clicks), num(c.bookings), c.bookings ? money(c.spend / c.bookings) : ""]) },
      ] };
  }
  if (id === "metrics_organic") {
    const r = await organicMetrics(q), { now, before } = r, vs = versus(r);
    const each = (pick: (n: (typeof now.networks)[number]) => number) => now.networks.map((n) => ({ key: n.name, label: n.name, values: [pick(n)] }));
    const engagement = rate(now.interactions, now.reach);
    return { ...base(r),
      kpis: [
        { label: t.followers, value: num(now.followers), note: "" }, { label: t.newFollowers, value: num(now.newFollowers), note: vs(now.newFollowers, before.newFollowers) }, { label: t.reach, value: num(now.reach), note: vs(now.reach, before.reach) },
        { label: t.interactions, value: num(now.interactions), note: vs(now.interactions, before.interactions) }, { label: k.engagement, value: pct(engagement), note: `${k.engagementNote}. ${vs(engagement, rate(before.interactions, before.reach))}` },
      ],
      modules: [
        ...monthly(r.months, "number", [{ label: t.reach, of: (x) => x.reach, as: num }, { label: t.interactions, of: (x) => x.interactions, as: num }, { label: t.newFollowers, of: (x) => x.newFollowers, as: num }, { label: k.engagement, of: (x) => rate(x.interactions, x.reach), as: (n) => pct(n), points: true }]),
        module("daily", t.reachPerDay, "time", days(now.days, (d) => d.reach), { w: 8 }),
        module("reach", `${t.networks}: ${t.reach.toLowerCase()}`, "parts", each((n) => n.reach), { w: 4 }), module("interactions", k.interactionsByNetwork, "parts", each((n) => n.interactions), { w: 4 }), module("followers", k.followersByNetwork, "parts", each((n) => n.followers), { type: "pie", w: 4 }),
        { id: "posts", title: t.posts, w: 12, h: 6, head: [t.post, t.network, t.date, t.reach, t.interactions], table: now.posts.map((p) => [p.text, p.network, formatShortDay(p.date, lang), num(p.reach), num(p.interactions)]) },
      ] };
  }
  const r = await operationMetrics(q), { now, before, showIncome } = r, vs = versus(r);
  const money2 = (label: string, a?: number, b?: number): Kpi[] => (a === undefined ? [] : [{ label, value: money(a), note: vs(a, b ?? 0) }]);
  const next = Math.round(r.upcoming.reduce((n, d) => n + d.occupancy, 0) / r.upcoming.length);
  const answered = (x: typeof now) => { const n = x.heard.reduce((a, c) => a + c.count, 0); return t.answered.replace("{n}", num(n)).replace("{total}", num(x.reservations)); };
  const week = [1, 2, 3, 4, 5, 6, 7].map((day) => { const list = now.days.filter((d) => (new Date(`${d.date}T00:00:00Z`).getUTCDay() || 7) === day); return { key: String(day), label: weekdayShort(day, lang), values: [list.length ? Math.round(list.reduce((n, d) => n + d.occupancy, 0) / list.length) : 0] }; });
  /** Lo que dejó la web contra lo invertido en innovación. Sin presupuesto no hay cifra. */
  const roi = (x: typeof now) => x.innovation && roiOf(x.innovation.web, x.innovation.invested), signed = (n: number) => `${n > 0 ? "+" : ""}${pct(Math.round(n) || 0, 0)}`, back = roi(now), budget = now.innovation;
  const cents = (n: number) => `$${new Intl.NumberFormat(lang === "es" ? "es-MX" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`;
  const innovation: Kpi[] = !budget ? [] : [{ label: t.innovation.roi, ...(back === undefined ? { value: "—", note: t.innovation.none } : { value: signed(back), note: t.innovation.note.replace("{each}", () => cents(budget.web / budget.invested)).replace("{web}", () => money(budget.web)).replace("{invested}", () => money(budget.invested)) }) }];
  return { ...base(r), ...(!showIncome && { notice: t.noIncome }),
    kpis: [
      { label: t.occupancy, value: pct(now.occupancy, 0), note: vs(now.occupancy, before.occupancy) }, ...money2(t.revenue, now.revenue, before.revenue), ...money2(t.adr, now.adr, before.adr), ...money2(k.revpar, now.revpar, before.revpar),
      { label: t.reservations, value: num(now.reservations), note: vs(now.reservations, before.reservations) }, { label: t.nights, value: num(now.nights), note: vs(now.nights, before.nights) },
      { label: k.stay, value: `${formatNumber(now.stay, lang, 1)} ${k.nights}`, note: vs(now.stay, before.stay) }, { label: k.lead, value: `${num(now.lead)} ${k.daysBefore}`, note: vs(now.lead, before.lead) },
      ...(now.direct === undefined ? [] : [{ label: k.direct, value: pct(now.direct, 0), note: `${k.directNote}. ${vs(now.direct, before.direct ?? 0)}` }]), { label: k.cancelled, value: pct(now.cancelled, 0), note: vs(now.cancelled, before.cancelled) }, { label: k.noShow, value: pct(now.noShow, 0), note: vs(now.noShow, before.noShow) }, { label: k.next, value: pct(next, 0), note: "" }, ...innovation,
    ],
    modules: [
      ...monthly(r.months, "percent", [{ label: t.occupancy, of: (x) => x.occupancy, as: (n) => pct(n, 0), points: true }, ...(showIncome ? [{ label: t.revenue, of: (x: typeof now) => x.revenue ?? 0, as: money }, { label: t.adr, of: (x: typeof now) => x.adr ?? 0, as: money }] : []), ...(r.months.some((m) => m.now.innovation?.invested) ? [{ label: t.innovation.roi, of: (x: typeof now) => roi(x) ?? NaN, as: signed, points: true as const }] : []), { label: t.reservations, of: (x) => x.reservations, as: num }, { label: k.cancelled, of: (x) => x.cancelled, as: (n) => pct(n, 0), points: true }]),
      module("occupancy", t.occupancyPerDay, "rate", days(now.days, (d) => d.occupancy), { unit: "percent", w: 8 }),
      module("sources", t.sources, "parts", compared(now.sources, before.sources, vs), { h: 7 }), module("heard", t.heard, "parts", compared(now.heard, before.heard, vs), { h: 7, note: answered(now) }), module("upcoming", k.upcoming, "rate", days(r.upcoming, (d) => d.occupancy), { unit: "percent", type: "column", w: 4 }),
      ...(showIncome ? [module("revenue", k.revenuePerDay, "time", days(now.days, (d) => d.revenue ?? 0), { unit: "money", w: 8 }), module("roomRevenue", k.revenueByRoom, "parts", now.byRoom.map((x) => ({ key: x.key, label: x.name[lang], values: [x.revenue ?? 0] })), { unit: "money", type: "pie", w: 4, h: 6 })] : []),
      module("rooms", k.occupancyByRoom, "compare", now.byRoom.map((x) => ({ key: x.key, label: x.name[lang], values: [x.occupancy] })), { unit: "percent", w: 4 }), module("weekdays", k.occupancyByWeekday, "compare", week, { unit: "percent", type: "column", w: 4 }),
      module("movement", k.movement, "time", days(now.days, (d) => d.arrivals, (d) => d.departures), { series: [k.arrivals, k.departures], w: 8 }),
      module("stays", k.stayLength, "parts", counts(now.stayLengths), { type: "column", w: 4 }), module("lead", k.leadTime, "parts", counts(now.leadTimes), { type: "column", w: 4 }), module("countries", k.countries, "parts", counts(now.countries), { w: 4, h: 6 }),
    ] };
}
