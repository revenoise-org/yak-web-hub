import type { Outage, SiteCheck } from "@/lib/data/types";

/** Indicadores técnicos con semáforo, mes contra mes. Sin datos no hay calificación: nunca se inventa. */
export const KPI_AREAS = ["stability", "ux", "ui", "seo", "practices"] as const;
export type KpiArea = (typeof KPI_AREAS)[number];
export const KPI_STATES = ["good", "warn", "bad", "none"] as const;
export type KpiState = (typeof KPI_STATES)[number];
export const KPI_IDS = ["downtime", "uptime", "errors", "recovery", "performance", "lcp", "tbt", "cls", "accessibility", "seo", "practices"] as const;
export type KpiId = (typeof KPI_IDS)[number];
export type KpiUnit = "minutes" | "percent" | "count" | "score" | "ms" | "decimal";

interface Def { area: KpiArea; unit: KpiUnit; /** Meta y límite del amarillo. */ good: number; warn: number; /** Más es mejor. */ up?: boolean }
/** Metas de Google para los tiempos y las calificaciones; 99.9% al año son 8.8 horas sin servicio. */
export const KPI_DEFS: Record<KpiId, Def> = {
  downtime: { area: "stability", unit: "minutes", good: 526, warn: 2628 },
  uptime: { area: "stability", unit: "percent", good: 99.9, warn: 99.5, up: true },
  errors: { area: "stability", unit: "count", good: 5, warn: 25 },
  recovery: { area: "stability", unit: "minutes", good: 60, warn: 240 },
  performance: { area: "ux", unit: "score", good: 90, warn: 50, up: true },
  lcp: { area: "ux", unit: "ms", good: 2500, warn: 4000 },
  tbt: { area: "ux", unit: "ms", good: 200, warn: 600 },
  cls: { area: "ux", unit: "decimal", good: 0.1, warn: 0.25 },
  accessibility: { area: "ui", unit: "score", good: 90, warn: 50, up: true },
  seo: { area: "seo", unit: "score", good: 90, warn: 50, up: true },
  practices: { area: "practices", unit: "score", good: 90, warn: 50, up: true },
};
export function stateOfKpi(id: KpiId, value: number | null): KpiState {
  if (value === null) return "none";
  const { good, warn, up } = KPI_DEFS[id];
  return (up ? value >= good : value <= good) ? "good" : (up ? value >= warn : value <= warn) ? "warn" : "bad";
}

/** "2026-12" de un momento, en la hora de la casa. */
export const monthOf = (iso: string, zone: string) => new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: zone }).format(new Date(iso)).slice(0, 7);
export const addMonths = (month: string, n: number) => { const [y, m] = month.split("-").map(Number); return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7); };
/** Inicio del mes. Para sumar minutos basta la hora universal. */
const startOf = (month: string) => Date.parse(`${month}-01T00:00:00Z`);

/** Plataformas que sostienen la web y el Hub. */
const OURS = ["vercel", "supabase"];
const serious = (o: Outage) => o.cause === "platform" && OURS.includes(o.service) && (o.impact === "major" || o.impact === "critical");
/** Minutos con al menos una falla mayor entre dos momentos. Dos fallas a la vez cuentan una sola vez. */
export function downMinutes(outages: Outage[], from: number, to: number, now: number): number {
  const spans = outages.filter(serious).map((o) => [Math.max(from, Date.parse(o.startedAt)), Math.min(to, o.endedAt ? Date.parse(o.endedAt) : now)] as const).filter(([a, b]) => b > a).sort((a, b) => a[0] - b[0]);
  let total = 0, end = -Infinity;
  for (const [a, b] of spans) { if (b <= end) continue; total += b - Math.max(a, end); end = b; }
  return Math.round(total / 60_000);
}

export interface TechKpi { id: KpiId; area: KpiArea; unit: KpiUnit; value: number | null; before: number | null; state: KpiState; /** Comparado con el mes anterior. */ trend: "better" | "worse" | "same" | null; history: { month: string; value: number | null; state: KpiState }[] }
export interface TechInput { outages: Outage[]; checks: SiteCheck[]; /** Desde cuándo hay registro de caídas. */ since: string | null; month: string; device: SiteCheck["device"]; now: string; zone: string }

export function techKpis({ outages, checks, since, month, device, now, zone }: TechInput): TechKpi[] {
  const at = Date.parse(now), first = since ? monthOf(since, zone) : null;
  const value = (id: KpiId, m: string): number | null => {
    if (KPI_DEFS[id].area !== "stability") {
      const last = checks.filter((c) => c.device === device && monthOf(c.checkedAt, zone) === m).sort((a, b) => b.checkedAt.localeCompare(a.checkedAt))[0];
      return last ? ({ ...last.scores, ...last.vitals } as Record<string, number>)[id] : null;
    }
    const from = startOf(m), to = Math.min(at, startOf(addMonths(m, 1)));
    if (!first || m < first || to <= from) return null;
    if (id === "downtime") return downMinutes(outages, startOf(`${m.slice(0, 4)}-01`), to, at);
    if (id === "uptime") { const start = Math.max(from, Date.parse(since!)); return to > start ? Math.round(1e5 * (1 - (downMinutes(outages, start, to, at) * 60_000) / (to - start))) / 1e3 : null; }
    const mine = outages.filter((o) => monthOf(o.startedAt, zone) === m);
    if (id === "errors") return mine.filter((o) => o.cause === "app").reduce((n, o) => n + (o.count ?? 1), 0);
    const done = mine.filter((o) => serious(o) && o.endedAt);
    return done.length ? Math.round(done.reduce((n, o) => n + Date.parse(o.endedAt!) - Date.parse(o.startedAt), 0) / done.length / 60_000) : null;
  };
  return KPI_IDS.map((id) => {
    const { area, unit, up } = KPI_DEFS[id];
    const history = [-5, -4, -3, -2, -1, 0].map((n) => { const m = addMonths(month, n), v = value(id, m); return { month: m, value: v, state: stateOfKpi(id, v) }; });
    const now_ = history[5].value, before = history[4].value;
    // Los minutos del año se acumulan: compararlos con el mes pasado siempre saldría peor.
    const trend = now_ === null || before === null || id === "downtime" ? null : now_ === before ? "same" : now_ > before === !!up ? "better" : "worse";
    return { id, area, unit, value: now_, before, state: history[5].state, trend, history };
  });
}
