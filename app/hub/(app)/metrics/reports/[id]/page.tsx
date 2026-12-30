import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { Chart, ChartTable } from "@/components/hub/charts/chart";
import { openPage } from "@/components/hub/open-page";
import { PrintButton } from "@/components/hub/reports/report-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/surface";
import { getReport } from "@/lib/data/reports";
import { typesFor } from "@/lib/hub/charts";
import { formatDateTime, formatDay } from "@/lib/hub/format";
import type { HubPageId } from "@/lib/hub/pages";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("metrics_reports")).title });

/** Reporte: la idea principal primero, después las pruebas con lo importante resaltado y al final qué hacer. */
export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { denied, t } = await openPage("metrics_reports");
  if (denied) return denied;
  const report = await getReport((await params).id);
  if (!report) notFound();
  const r = t.report, { content: c, lang } = report;
  return (
    <article lang={lang} className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-wrap justify-between gap-2 print:hidden"><Button asChild variant="ghost"><Link href="/metrics/reports"><ArrowLeft aria-hidden />{r.back}</Link></Button><PrintButton label={r.print} /></div>
      <p className="text-sm text-muted-foreground">{t.pages[report.dashboard as HubPageId]}. {formatDay(report.range.from, lang)} – {formatDay(report.range.to, lang)}</p>
      <h2 className="mt-2 text-2xl leading-tight text-balance sm:text-3xl">{c.headline}</h2>
      {report.question && <p className="mt-3 text-sm text-muted-foreground">{r.askedFor}: {report.question}</p>}
      {report.sample && <p className="mt-4 rounded-lg bg-arena px-4 py-2.5 text-sm font-medium text-noche">{r.sample}</p>}
      <p className="mt-5 text-pretty">{c.context}</p>
      <h2 className="mt-10 mb-4 text-xl">{r.findings}</h2>
      <div className="flex flex-col gap-6">{c.findings.map((f, i) => {
        const chart = report.charts.find((x) => x.id === f.chart);
        // Con datos resaltados, barras o línea: en un pastel gris no se compara bien.
        const type = chart && (["pie", "stacked"].includes(chart.type) ? typesFor(chart).find((x) => x === "bar")! : chart.type);
        return <Card key={i} className="break-inside-avoid p-5 sm:p-6"><h3 className="text-lg leading-snug text-balance">{f.title}</h3><p className="mt-2 text-pretty">{f.explanation}</p>
          {chart && type && <figure className="mt-5"><figcaption className="mb-2 text-sm text-muted-foreground">{chart.title}</figcaption><div className="flex h-64 flex-col"><Chart module={chart} type={type} highlight={f.highlight} lang={lang} t={t} /></div><ChartTable module={chart} lang={lang} t={t} /></figure>}
          <p className="mt-5 border-t pt-4 text-pretty"><strong>{r.soWhat}:</strong> {f.so_what}</p></Card>;
      })}</div>
      {!!c.actions.length && <><h2 className="mt-10 mb-4 text-xl">{r.actions}</h2><ol className="flex flex-col gap-4">{c.actions.map((a, i) => <li key={i} className="grid grid-cols-[2rem_1fr] gap-3"><span aria-hidden className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{i + 1}</span><div><p className="font-semibold">{a.action}</p><p className="text-pretty">{a.reason}</p><p className="mt-1 text-sm text-muted-foreground">{r.owner}: {a.owner}. {r.when}: {a.when}</p></div></li>)}</ol></>}
      {c.limits && <><h2 className="mt-10 mb-2 text-xl">{r.limits}</h2><p className="text-pretty">{c.limits}</p></>}
      <p className="mt-8 border-t pt-4 text-sm text-muted-foreground">{r.byAi} {formatDateTime(report.createdAt, lang)}. {report.model}</p>
    </article>
  );
}
