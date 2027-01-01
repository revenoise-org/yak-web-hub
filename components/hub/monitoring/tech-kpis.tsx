import Link from "next/link";
import { Gauge, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { Light } from "@/components/hub/charts/light";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { Card, EmptyState, SectionHead } from "@/components/ui/surface";
import { getTechKpis } from "@/lib/data/quality";
import type { HubLang } from "@/lib/data/types";
import { formatDateTime, formatNumber } from "@/lib/hub/format";
import { KPI_AREAS, KPI_DEFS, KPI_STATES, type KpiArea, type KpiState, type KpiUnit, type TechKpi } from "@/lib/hub/tech-kpis";
import type { HubStrings } from "@/lib/i18n/hub";
import { cn } from "@/lib/utils";
import { MeasureSite } from "./measure";

const PATH = "/settings/monitoring";
function show(n: number | null, unit: KpiUnit, lang: HubLang): string {
  if (n === null) return "–";
  if (unit === "minutes") return n < 60 ? `${formatNumber(n, lang)} min` : `${formatNumber(n / 60, lang, 1)} h`;
  if (unit === "percent") return `${formatNumber(n, lang, 2)}%`;
  if (unit === "ms") return n < 1000 ? `${formatNumber(n, lang)} ms` : `${formatNumber(n / 1000, lang, 1)} s`;
  return formatNumber(n, lang, unit === "decimal" ? 2 : 0);
}
const fills: Record<KpiState, string> = { good: "bg-good", warn: "bg-warn", bad: "bg-destructive", none: "bg-input/45" };
const month = (m: string, lang: HubLang, style: "short" | "long") => new Intl.DateTimeFormat(lang === "es" ? "es-MX" : "en-US", { month: style, ...(style === "long" && { year: "numeric" }), timeZone: "UTC" }).format(new Date(`${m}-01T00:00:00Z`));
const State = ({ state, t }: { state: KpiState; t: HubStrings["tech"] }) => (state === "none" ? <span className="inline-flex items-center gap-1.5 text-muted-foreground"><Minus aria-hidden className="size-4" />{t.states.none}</span> : <Light state={state} label={t.states[state]} />);

/** Indicadores técnicos en semáforo, con filtros y mes contra mes. Los filtros viven en la dirección. */
export async function TechKpis({ query, lang, t: all }: { query: Parameters<typeof getTechKpis>[0]; lang: HubLang; t: HubStrings }) {
  const t = all.tech, d = await getTechKpis(query), { filters: f } = d;
  const select = `${fieldClass} sm:w-auto`, filtered = !!(f.area || f.state);
  const link = (state: KpiState) => `${PATH}?${new URLSearchParams({ tab: "kpis", device: f.device, month: f.month, ...(f.area && { area: f.area }), ...(f.state !== state && { state }) })}`;
  const section = (area: KpiArea) => { const list = d.kpis.filter((k) => k.area === area); return list.length > 0 && (
    <section key={area} aria-label={t.areas[area]} className="flex flex-col"><h2 className="mb-3 text-lg">{t.areas[area]}</h2>
      <ul className={cn("grid flex-1 gap-4", list.length > 1 && "md:grid-cols-2 xl:grid-cols-4")}>{list.map((k) => <li key={k.id}><KpiCard kpi={k} lang={lang} t={t} /></li>)}</ul>
      {area === "seo" && d.last?.hidden && <p className="mt-2 text-sm text-muted-foreground">{t.hidden}</p>}
    </section>); };
  return (
    <div className="flex flex-col gap-8">
      <div>
        <SectionHead title={all.monitor.tabs.kpis} note={t.intro}>{d.can.edit && d.ready && d.hasKey && <MeasureSite t={t} />}</SectionHead>
        {!d.ready ? <p className="mb-4 rounded-lg bg-secondary p-3 text-sm">{t.notReady}</p> : !d.hasKey && <p className="mb-4 rounded-lg bg-secondary p-3 text-sm">{t.noKey} <Link href="/settings/keys" className="font-medium underline underline-offset-4">{t.goKeys}</Link></p>}
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">{d.counts.map(({ state, n }) => <li key={state}><Link href={link(state)} aria-current={f.state === state ? "true" : undefined} className="flex items-baseline justify-between gap-3 rounded-xl bg-card p-4 text-sm ring-1 ring-foreground/10 hover:bg-muted aria-[current]:ring-2 aria-[current]:ring-primary"><State state={state} t={t} /><span className="font-heading text-2xl font-extrabold tabular-nums">{n}</span></Link></li>)}</ul>
        <form action={PATH} className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-end"><input type="hidden" name="tab" value="kpis" />
          <select key={`a${f.area}`} name="area" defaultValue={f.area ?? ""} aria-label={t.area} className={select}><option value="">{t.all}</option>{KPI_AREAS.map((a) => <option key={a} value={a}>{t.areas[a]}</option>)}</select>
          <select key={`s${f.state}`} name="state" defaultValue={f.state ?? ""} aria-label={t.state} className={select}><option value="">{t.allStates}</option>{KPI_STATES.map((s) => <option key={s} value={s}>{t.states[s]}</option>)}</select>
          <select key={f.device} name="device" defaultValue={f.device} aria-label={t.device} className={select}>{(["mobile", "desktop"] as const).map((x) => <option key={x} value={x}>{t[x]}</option>)}</select>
          <select key={f.month} name="month" defaultValue={f.month} aria-label={t.month} className={select}>{d.months.map((m) => <option key={m} value={m}>{month(m, lang, "long")}</option>)}</select>
          <Button variant="outline">{t.filter}</Button>{filtered && <Button asChild variant="ghost"><Link href={`${PATH}?tab=kpis`}>{t.clear}</Link></Button>}</form>
      </div>
      {!d.kpis.length && <EmptyState icon={Gauge} title={t.nothing} />}
      {(["stability", "ux"] as const).map(section)}
      {/* Las de una sola cifra comparten renglón. */}
      {d.kpis.some((k) => !["stability", "ux"].includes(k.area)) && <div className="grid gap-8 md:grid-cols-3 md:gap-4">{(["ui", "seo", "practices"] as const).map(section)}</div>}
      <p className="text-sm text-muted-foreground">{d.last ? `${t.last} (${t[f.device].toLowerCase()}): ${formatDateTime(d.last.checkedAt, lang)}` : t.neverMeasured}{d.since && ` · ${t.since} ${formatDateTime(d.since, lang)}`}</p>
    </div>
  );
}

function KpiCard({ kpi: k, lang, t }: { kpi: TechKpi; lang: HubLang; t: HubStrings["tech"] }) {
  const { good, up } = KPI_DEFS[k.id], Arrow = k.trend === "same" || !k.trend || k.value === null || k.before === null ? Minus : k.value > k.before ? TrendingUp : TrendingDown;
  return (
    <Card className="flex h-full flex-col p-4">
      <div className="flex items-start justify-between gap-3 text-sm"><h3 className="font-sans font-medium">{t.names[k.id]}</h3><State state={k.state} t={t} /></div>
      <p className="mt-1 font-heading text-3xl font-extrabold tabular-nums">{show(k.value, k.unit, lang)}</p>
      <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm">{k.trend ? <><Arrow aria-hidden className="size-4" /><strong className="font-semibold">{t.trend[k.trend]}</strong><span className="text-muted-foreground">{t.previous}: {show(k.before, k.unit, lang)}</span></> : <span className="text-muted-foreground">{t.previous}: {show(k.before, k.unit, lang)}</span>}</p>
      <ol aria-label={t.history} className="mt-3 grid grid-cols-6 gap-1">{k.history.map((h) => <li key={h.month} title={`${month(h.month, lang, "long")}: ${show(h.value, k.unit, lang)}, ${t.states[h.state]}`} className="min-w-0 text-center text-xs text-muted-foreground"><span aria-hidden className={cn("block h-2 rounded-sm", fills[h.state])} /><span className="mt-1 block">{month(h.month, lang, "short").replace(".", "")}</span><span className="sr-only">{show(h.value, k.unit, lang)}, {t.states[h.state]}</span></li>)}</ol>
      <p className="mt-3 text-sm text-muted-foreground">{t.help[k.id]}</p>
      <p className="mt-auto pt-2 text-sm">{t.target}: {up ? "≥" : "≤"} {show(good, k.unit, lang)}</p>
    </Card>
  );
}
