import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { HubLang } from "@/lib/data/types";
import type { Count } from "@/lib/integrations/types";
import { formatNumber, formatShortDay } from "@/lib/hub/format";
import type { HubStrings } from "@/lib/i18n/hub";
import { Bars, DataTable, TableToggle } from "./bars";
import { LineChart } from "./line-chart";

export function SampleTag({ show, t }: { show: boolean; t: HubStrings }) {
  return show ? <p className="rounded-lg bg-arena px-3 py-1 text-sm font-medium text-noche">{t.sampleData}</p> : null;
}
export function PageHead({ title, sample, t, children }: { title: string; sample: boolean; t: HubStrings; children?: React.ReactNode }) {
  return <div className="mb-6"><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl">{title}</h1><SampleTag show={sample} t={t} /></div>{children}</div>;
}

export function SpanPicker({ path, span, range, lang, t }: { path: string; span: number; range: { from: string; to: string }; lang: HubLang; t: HubStrings }) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
      <nav aria-label={t.metrics.period} className="flex gap-1">{[7, 28, 90].map((d) => <Button key={d} asChild variant={d === span ? "default" : "outline"}><Link href={`${path}?d=${d}`} aria-current={d === span ? "true" : undefined}>{d} {t.metrics.days}</Link></Button>)}</nav>
      <p className="text-muted-foreground">{formatShortDay(range.from, lang)} – {formatShortDay(range.to, lang)}</p>
    </div>
  );
}

/** Cambio contra el periodo anterior. Sin color: subir no siempre es bueno. */
export function change(now: number, before: number, span: number, lang: HubLang, t: HubStrings["metrics"]): string {
  if (!before) return "";
  const p = Math.round((100 * (now - before)) / before);
  return `${p === 0 ? t.same : `${p > 0 ? "+" : ""}${formatNumber(p, lang)}%`} ${t.versus} ${span} ${t.before}`;
}

export function Daily({ title, points, unit = "", lang, t }: { title: string; points: { date: string; value: number }[]; unit?: string; lang: HubLang; t: HubStrings["metrics"] }) {
  const rows = points.map((p) => ({ label: formatShortDay(p.date, lang), value: p.value, text: `${formatNumber(p.value, lang)}${unit}` }));
  return <section><h2 className="mb-4 text-xl">{title}</h2><LineChart points={rows} label={title} help={t.chartHelp} /><TableToggle label={t.table}><div className="max-h-96 overflow-y-auto"><DataTable caption={title} head={[t.date, t.total]} rows={rows.map((r) => [r.label, r.text])} /></div></TableToggle></section>;
}

/** Partes de un total, con su porcentaje. */
export function Shares({ title, rows, lang }: { title: string; rows: Count[]; lang: HubLang }) {
  const total = rows.reduce((n, r) => n + r.count, 0) || 1;
  return <section><h2 className="mb-3 text-xl">{title}</h2><Bars rows={rows.map((r) => ({ key: r.key, label: r.name[lang], parts: [r.count], text: `${formatNumber(r.count, lang)} (${Math.round((100 * r.count) / total)}%)` }))} /></section>;
}
