import type { HubLang } from "@/lib/data/types";
import type { Funnel } from "@/lib/hub/funnel";
import { formatNumber } from "@/lib/hub/format";
import type { HubStrings } from "@/lib/i18n/hub";
import { cn } from "@/lib/utils";

/** Embudo por etapas: el ancho de la figura es la gente que queda. De lado en computadora, hacia abajo en celular. Cada cifra va escrita. */
export function FunnelChart({ funnel: { stages, worst }, span, lang, t }: { funnel: Funnel; span: number; lang: HubLang; t: HubStrings }) {
  const f = t.funnel, num = (n: number) => formatNumber(n, lang), pct = (n: number) => `${formatNumber(n, lang, n < 10 ? 1 : 0)}%`;
  const sign = (n: number, unit: string) => { const r = Math.round(n * 10) / 10; return r === 0 ? t.metrics.same : `${r > 0 ? "+" : ""}${formatNumber(r, lang, 1)}${unit}`; };
  const bad = stages.find((s) => s.key === worst), last = stages[stages.length - 1];
  if (!stages[0]?.count) return null;
  return (
    <section aria-labelledby="funnel" className="mt-8 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1"><h2 id="funnel" className="text-xl">{t.metrics.funnel}</h2><p className="text-sm text-muted-foreground">{f.overall.replace("{n}", pct(last.share))}</p></div>
      {bad && <p className="mt-1 text-sm">{f.worst} <strong>{bad.label}</strong>. {f.worstText.replace("{n}", pct(bad.rate!))}</p>}
      <ol className="mt-5 flex flex-col lg:flex-row lg:gap-0.5">{stages.map((s, i) => {
        const next = stages[i + 1]?.share ?? s.share, h = Math.max(s.share, 1.5), to = Math.max(next, 1.5), low = s.key === worst;
        return (
          <li key={s.key} className="min-w-0 max-lg:border-t max-lg:py-3 max-lg:first:border-t-0 max-lg:first:pt-0 lg:flex lg:flex-1 lg:flex-col">
            <div className="flex items-baseline justify-between gap-3 lg:block lg:px-3">
              <h3 className="text-sm font-medium lg:min-h-10">{i + 1}. {s.label}</h3>
              <p className="shrink-0 lg:mt-1"><span className="font-heading text-xl font-extrabold tabular-nums lg:text-2xl">{num(s.count)}</span><span className="ml-2 text-sm text-muted-foreground tabular-nums">{pct(s.share)}</span></p>
            </div>
            <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="mt-3 hidden h-44 w-full fill-chart-1 lg:block"><polygon points={`0,${50 - h / 2} 100,${50 - to / 2} 100,${50 + to / 2} 0,${50 + h / 2}`} /></svg>
            <div aria-hidden className="mt-2 flex h-6 justify-center rounded bg-muted lg:hidden"><span className="h-full rounded bg-chart-1" style={{ width: `${h}%` }} /></div>
            <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm lg:mt-3 lg:grid-cols-1 lg:px-3">
              {s.rate !== undefined && <div className={cn(low && "font-semibold")}><dt className="inline">{f.passed}: </dt><dd className="inline tabular-nums">{pct(s.rate)}{s.rateChange !== undefined && <span className="block text-xs font-normal text-muted-foreground">{sign(s.rateChange, ` ${f.points}`)}</span>}</dd></div>}
              {s.lost !== undefined && <div><dt className="inline">{f.lost}: </dt><dd className="inline tabular-nums">{num(s.lost)}</dd></div>}
              {s.change !== undefined && <div className="text-muted-foreground"><dt className="inline">{f.volume}: </dt><dd className="inline tabular-nums">{sign(s.change, "%")}</dd></div>}
            </dl>
          </li>);
      })}</ol>
      <p className="mt-4 text-xs text-muted-foreground">{f.note.replace("{n}", String(span))}</p>
    </section>
  );
}
