"use client";

import { useState } from "react";
import type { ChartType, HubLang } from "@/lib/data/types";
import { byWeekdays, byWeeks, slices, totalOf, type ChartModule, type ChartRow, type ChartUnit } from "@/lib/hub/charts";
import { formatMoney, formatNumber, weekdayShort } from "@/lib/hub/format";
import type { HubStrings } from "@/lib/i18n/hub";
import { cn } from "@/lib/utils";
import { LineChart } from "./line-chart";

/** En orden fijo y validados para daltonismo en claro y oscuro. El texto nunca los usa. */
const fills = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5", "bg-chart-6", "bg-chart-7"], strokes = ["stroke-chart-1", "stroke-chart-2", "stroke-chart-3", "stroke-chart-4", "stroke-chart-5", "stroke-chart-6", "stroke-chart-7"];
const QUIET = "bg-input/45", QUIET_STROKE = "stroke-input/45";
export const formatUnit = (n: number, unit: ChartUnit, lang: HubLang) => (unit === "money" ? formatMoney(n, lang) : unit === "percent" ? `${formatNumber(n, lang, 1)}%` : formatNumber(n, lang, unit === "decimal" ? 1 : 0));

/** Una gráfica en el tipo elegido. `highlight`: solo esos datos llevan color y el resto queda en gris, para llevar la mirada a lo importante. */
export function Chart({ module: m, type, highlight, lang, t }: { module: ChartModule; type: ChartType; highlight?: string[]; lang: HubLang; t: HubStrings }) {
  const b = t.board, time = m.nature === "time" || m.nature === "rate";
  const value = (n: number) => formatUnit(n, m.unit, lang);
  const focus = highlight?.filter((k) => m.rows.some((r) => r.key === k));
  const lit = (r: { key: string }) => !focus?.length || focus.includes(r.key);
  if (!m.rows.some((r) => totalOf(r) > 0)) return <p className="py-6 text-center text-sm text-muted-foreground">{b.empty}</p>;

  // Sin nada resaltado, el punto más alto y el más bajo llevan su valor: sirven de escala.
  const line = m.rows.map((r) => r.values[0]), top = line.indexOf(Math.max(...line)), low = line.indexOf(Math.min(...line));
  if (type === "line") return m.series
    ? <Lines rows={m.rows} series={m.series} value={value} />
    : <LineChart className="min-h-0 flex-1" label={m.title} help={t.metrics.chartHelp} points={m.rows.map((r, i) => ({ label: r.label, value: r.values[0], text: value(r.values[0]), mark: focus?.length ? (focus.includes(r.key) ? "focus" as const : undefined) : i === top || i === low ? "peak" as const : undefined }))} />;

  // Los días se juntan cuando no caben, y por día de la semana cuando se comparan contra el total.
  const weekdays = time && (type === "pie" || (type === "stacked" && !m.series));
  const weekly = time && !weekdays && m.rows.length > (type === "column" ? 92 : 14);
  const rows = weekdays ? byWeekdays(m.rows, (d) => weekdayShort(d, lang)) : weekly ? byWeeks(m.rows, m.nature === "rate") : m.rows;
  const note = weekdays ? b.byWeekday : weekly ? b.byWeek : "";
  const Note = note && <p className="mb-2 text-xs text-muted-foreground">{note}</p>;
  if (type === "pie") return <>{Note}<Pie rows={rows} value={value} lit={lit} t={b} /></>;
  if (type === "stacked" && !m.series) return <>{Note}<Whole rows={rows} value={value} lit={lit} t={b} /></>;
  if (type === "column") return <>{Note}<Columns rows={rows} series={m.series} value={value} lit={lit} /></>;
  return <>{Note}<Rows rows={rows} series={m.series} whole={type === "stacked"} value={value} lit={lit} percentOf={m.nature === "parts"} /></>;
}

function Legend({ series }: { series: string[] }) {
  return <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">{series.map((x, i) => <li key={x} className="flex items-center gap-2"><span aria-hidden className={cn("size-3 rounded-sm", fills[i])} />{x}</li>)}</ul>;
}
const Tip = ({ children }: { children: React.ReactNode }) => <span role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1 hidden w-max max-w-56 -translate-x-1/2 rounded-lg border bg-popover px-3 py-2 text-left text-sm text-popover-foreground shadow-lg group-hover:block group-focus-visible:block">{children}</span>;

function Rows({ rows, series, whole, value, lit, percentOf }: { rows: ChartRow[]; series?: string[]; whole: boolean; value: (n: number) => string; lit: (r: ChartRow) => boolean; percentOf: boolean }) {
  const max = Math.max(1, ...rows.map(totalOf)), sum = rows.reduce((n, r) => n + totalOf(r), 0) || 1;
  return (
    <>{series && <Legend series={series} />}
      <ul className="flex min-h-0 flex-1 flex-col justify-around gap-1 overflow-y-auto overscroll-contain">{rows.map((r) => {
        const total = totalOf(r);
        return (
          <li key={r.key} className="py-1 text-sm">
            <div className="flex items-baseline justify-between gap-3"><span className={cn("min-w-0 break-words first-letter:uppercase", !lit(r) && "text-muted-foreground")}>{r.label}</span><span className={cn("shrink-0 tabular-nums", lit(r) && "font-semibold")}>{series && total ? r.values.map((v) => (whole ? `${Math.round((100 * v) / total)}%` : value(v))).join(" + ") : value(total)}{percentOf && !series && <span className="ml-1.5 font-normal text-muted-foreground">{Math.round((100 * total) / sum)}%</span>}</span></div>
            <div aria-hidden className="mt-1 flex h-2.5 gap-0.5">{r.values.map((v, i) => v > 0 && <span key={i} className={cn("h-full last:rounded-r", lit(r) ? fills[i] : QUIET)} style={{ width: `${(100 * v) / (whole ? total : max)}%` }} />)}</div>
            {r.note && <p className="mt-0.5 text-xs text-muted-foreground">{r.note}</p>}
          </li>);
      })}</ul></>
  );
}

function Columns({ rows, series, value, lit }: { rows: ChartRow[]; series?: string[]; value: (n: number) => string; lit: (r: ChartRow) => boolean }) {
  const max = Math.max(1, ...rows.map(totalOf)), few = rows.length <= 12, tight = rows.length > 40;
  return (
    <>{series && <Legend series={series} />}
      <div className="flex min-h-0 flex-1 flex-col">
        <ul className={cn("flex min-h-0 flex-1 items-end border-b pt-6", tight ? "gap-px" : few ? "gap-2" : "gap-0.5")}>{rows.map((r) => (
          <li key={r.key} tabIndex={few ? undefined : 0} className="group relative flex h-full min-w-0 flex-1 flex-col justify-end outline-offset-0">
            {few ? <span className={cn("mb-1 truncate text-center text-xs tabular-nums", lit(r) ? "font-semibold" : "text-muted-foreground")}>{value(totalOf(r))}</span> : <Tip><strong className="block tabular-nums">{value(totalOf(r))}</strong>{r.label}</Tip>}
            <span aria-hidden className="mx-auto flex w-full max-w-14 flex-col-reverse gap-0.5" style={{ height: `${(100 * totalOf(r)) / max}%` }}>{r.values.map((v, i) => v > 0 && <span key={i} className={cn("w-full last:rounded-t group-hover:opacity-80", lit(r) ? fills[i] : QUIET)} style={{ flexGrow: v, flexBasis: 0 }} />)}</span>
          </li>))}</ul>
        {few ? <ul aria-hidden className="mt-1.5 flex gap-2">{rows.map((r) => <li key={r.key} className="line-clamp-2 min-w-0 flex-1 text-center text-xs break-words text-muted-foreground first-letter:uppercase">{r.label}</li>)}</ul>
          : <div aria-hidden className="mt-1.5 flex justify-between text-xs text-muted-foreground"><span>{rows[0].label}</span><span>{rows[rows.length - 1].label}</span></div>}
      </div></>
  );
}

function Key({ parts, total, value, lit }: { parts: ReturnType<typeof slices>; total: number; value: (n: number) => string; lit: (r: { key: string }) => boolean }) {
  return <ul className="flex min-w-0 flex-col gap-1.5 text-sm">{parts.map((p) => <li key={p.key} className="flex items-baseline gap-2"><span aria-hidden className={cn("size-3 shrink-0 translate-y-0.5 rounded-sm", lit(p) ? fills[p.color] : QUIET)} /><span className="min-w-0 flex-1 break-words first-letter:uppercase">{p.label}</span><strong className="tabular-nums">{Math.round((100 * p.value) / total)}%</strong><span className="min-w-14 text-right text-muted-foreground tabular-nums">{value(p.value)}</span></li>)}</ul>;
}
function Pie({ rows, value, lit, t }: { rows: ChartRow[]; value: (n: number) => string; lit: (r: { key: string }) => boolean; t: HubStrings["board"] }) {
  const parts = slices(rows, t.other), total = parts.reduce((n, p) => n + p.value, 0), size = 2 * Math.PI * 38;
  const starts = parts.map((_, i) => parts.slice(0, i).reduce((n, p) => n + p.value, 0) / total);
  return (
    <div className="@container flex min-h-0 flex-1 items-center overflow-y-auto"><div className="flex w-full flex-col items-center gap-4 @sm:flex-row @sm:gap-6">
      <div className="relative aspect-square w-40 shrink-0 @lg:w-48"><svg aria-hidden viewBox="0 0 100 100" className="size-full -rotate-90">{parts.map((p, i) => { const len = (size * p.value) / total, gap = parts.length > 1 ? Math.min(1.2, len / 2) : 0; return <circle key={p.key} cx="50" cy="50" r="38" fill="none" strokeWidth="20" className={lit(p) ? strokes[p.color] : QUIET_STROKE} strokeDasharray={`${len - gap} ${size}`} strokeDashoffset={-starts[i] * size} />; })}</svg>
        <p className="absolute inset-0 flex flex-col items-center justify-center text-center text-xs text-muted-foreground"><strong className="text-base text-foreground tabular-nums">{value(total)}</strong>{t.total}</p></div>
      <div className="w-full min-w-0 flex-1"><Key parts={parts} total={total} value={value} lit={lit} /></div>
    </div></div>
  );
}
/** Una sola barra que suma 100%. */
function Whole({ rows, value, lit, t }: { rows: ChartRow[]; value: (n: number) => string; lit: (r: { key: string }) => boolean; t: HubStrings["board"] }) {
  const parts = slices(rows, t.other), total = parts.reduce((n, p) => n + p.value, 0);
  return <div className="flex min-h-0 flex-1 flex-col justify-center gap-4 overflow-y-auto"><div aria-hidden className="flex h-10 shrink-0 gap-0.5 overflow-hidden rounded-lg">{parts.map((p) => <span key={p.key} className={lit(p) ? fills[p.color] : QUIET} style={{ width: `${(100 * p.value) / total}%` }} />)}</div><Key parts={parts} total={total} value={value} lit={lit} /></div>;
}
/** Dos series en el tiempo, con la misma escala. */
function Lines({ rows, series, value }: { rows: ChartRow[]; series: string[]; value: (n: number) => string }) {
  const [at, setAt] = useState<number | null>(null);
  const last = rows.length - 1, top = Math.max(1, ...rows.flatMap((r) => r.values)) * 1.08;
  const x = (i: number) => (last ? (100 * i) / last : 50), y = (v: number) => 100 - (100 * v) / top;
  const now = at === null ? undefined : rows[at];
  return (
    <><Legend series={series} />
      <div className="relative min-h-0 flex-1 touch-pan-y" onPointerLeave={() => setAt(null)} onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setAt(Math.min(last, Math.max(0, Math.round(((e.clientX - r.left) / r.width) * last)))); }}>
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">{[0, 50, 100].map((g) => <line key={g} x1="0" x2="100" y1={g} y2={g} className="stroke-border" vectorEffect="non-scaling-stroke" />)}
          {series.map((s, k) => <path key={s} d={rows.map((r, i) => `${i ? "L" : "M"}${x(i).toFixed(2)},${y(r.values[k]).toFixed(2)}`).join("")} fill="none" className={strokes[k]} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}</svg>
        {now && <><span aria-hidden className="absolute inset-y-0 w-px bg-input" style={{ left: `${x(at!)}%` }} /><span aria-hidden className="pointer-events-none absolute top-0 z-10 rounded-lg border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-lg" style={x(at!) > 50 ? { right: `calc(${100 - x(at!)}% + .75rem)` } : { left: `calc(${x(at!)}% + .75rem)` }}><strong className="block">{now.label}</strong>{series.map((s, k) => <span key={s} className="block whitespace-nowrap">{s}: {value(now.values[k])}</span>)}</span></>}
      </div>
      <div aria-hidden className="mt-1.5 flex justify-between text-xs text-muted-foreground"><span>{rows[0].label}</span><span>{rows[last].label}</span></div></>
  );
}
/** Los mismos datos para quien usa lector de pantalla. */
export function ChartTable({ module: m, lang, t }: { module: ChartModule; lang: HubLang; t: HubStrings }) {
  return <table className="sr-only"><caption>{m.title}</caption><thead><tr><th scope="col">{t.metrics.date}</th>{(m.series ?? [t.board.total]).map((s) => <th key={s} scope="col">{s}</th>)}</tr></thead><tbody>{m.rows.map((r) => <tr key={r.key}><th scope="row">{r.label}</th>{r.values.map((v, i) => <td key={i}>{formatUnit(v, m.unit, lang)}</td>)}</tr>)}</tbody></table>;
}
