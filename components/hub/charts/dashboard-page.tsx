import { Stats } from "./bars";
import { Board } from "./board";
import { FunnelChart } from "./funnel";
import { PageHead } from "./report";
import { canOpenPage } from "@/lib/hub/pages";
import { ReportButton } from "@/components/hub/reports/report-button";
import { openPage } from "@/components/hub/open-page";
import { RangeNav } from "@/components/hub/range-nav";
import { getDashboard, type DashboardId } from "@/lib/data/dashboards";
import { hasOwnKey } from "@/lib/data/keys";
import { spans, type SpanQuery } from "@/lib/data/metrics";
import { formatDay, formatMonth, formatShortDay } from "@/lib/hub/format";
import { can } from "@/lib/permissions/check";

const PROVIDERS = { metrics_web: "ga4", metrics_ads: "metricool", metrics_organic: "metricool", metrics_operation: "cloudbeds" } as const;

/** Pantalla de cualquier tablero de Métricas: periodo, cifras, módulos y reporte. */
export async function DashboardPage({ id, path, query, children }: { id: DashboardId; path: string; query: SpanQuery; children?: React.ReactNode }) {
  const { denied, t, lang, viewer } = await openPage(id);
  if (denied) return denied;
  const d = await getDashboard(id, query, lang);
  return (
    <div>
      <PageHead sample={d.sample} t={t}>
        <RangeNav path={path} param="d" current={d.current} from={d.range.from} to={d.range.to} max={d.last} items={[...(["month", "last"] as const).map((value) => ({ value, label: formatMonth(spans({ d: value }).range.from, lang) })), ...[7, 28, 90].map((n) => ({ value: String(n), label: `${n} ${t.metrics.days}` }))]} labels={{ nav: t.metrics.period, from: t.results.from, to: t.results.to, apply: t.board.custom }} />
      </PageHead>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground">{formatDay(d.range.from, lang)} – {formatDay(d.range.to, lang)}<span className="block text-xs">{t.metrics.compared} {formatShortDay(d.previous.from, lang)} – {formatShortDay(d.previous.to, lang)}</span></p>
        {!d.problem && canOpenPage(viewer, "metrics_reports") && can(viewer, "reports", "create") && <ReportButton dashboard={id} query={{ d: d.current, from: d.range.from, to: d.range.to }} ready={await hasOwnKey()} t={t} />}</div>
      {d.problem && <div role="status" className="max-w-prose rounded-xl bg-card p-5 ring-1 ring-foreground/10"><h2 className="text-lg">{t.metrics.problem.title}</h2><p className="mt-1 text-muted-foreground">{id === "metrics_ads" && d.problem === "access" && d.detail ? t.metrics.problem.ads.replace("{detail}", d.detail) : t.metrics.problem[d.problem].replace("{name}", t.providers[PROVIDERS[id]])}{d.problem === "access" && id === "metrics_operation" && ` ${t.metrics.problem.reservations}`}</p></div>}
      <Stats items={d.kpis} />
      {d.notice && <p className="mt-4 text-muted-foreground">{d.notice}</p>}
      {children}
      {d.funnel && <FunnelChart funnel={d.funnel} lang={lang} t={t} />}
      {!d.problem && <div className="mt-8"><Board id={id} modules={d.funnel ? d.modules.filter((m) => m.id !== "funnel") : d.modules} saved={viewer.preference.boards?.[id]} lang={lang} t={t} /></div>}
    </div>
  );
}
