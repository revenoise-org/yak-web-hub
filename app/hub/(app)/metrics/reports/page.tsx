import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { openPage } from "@/components/hub/open-page";
import { DeleteReport } from "@/components/hub/reports/report-button";
import { EmptyState } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
import { listReports } from "@/lib/data/reports";
import { formatDateTime, formatShortDay } from "@/lib/hub/format";
import type { HubPageId } from "@/lib/hub/pages";
import { can } from "@/lib/permissions/check";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("metrics_reports")).title });

export default async function ReportsPage() {
  const { denied, t, lang, viewer } = await openPage("metrics_reports");
  if (denied) return denied;
  const r = t.report, { reports } = await listReports();
  if (!reports.length) return <EmptyState icon={Sparkles} title={r.empty} />;
  return (
    <div><p className="mb-4 text-sm text-muted-foreground">{r.onlyYou}</p>
      <Table label={r.list} head={[{ label: r.title }, { label: r.dashboard }, { label: t.metrics.period }, { label: t.columns.date }, { label: t.shell.actions, className: "text-right" }]}>
        {reports.map((x) => <Row key={x.id}><Cell className="font-medium"><Link href={`/metrics/reports/${x.id}`} className="underline-offset-4 hover:underline">{x.headline}</Link></Cell><Cell label={r.dashboard}>{t.pages[x.dashboard as HubPageId]}</Cell>
          <Cell label={t.metrics.period} className="md:whitespace-nowrap">{formatShortDay(x.range.from, lang)} – {formatShortDay(x.range.to, lang)}</Cell><Cell label={t.columns.date} className="text-muted-foreground md:whitespace-nowrap">{formatDateTime(x.createdAt, lang)}</Cell>
          <Cell className="md:text-right">{can(viewer, "reports", "delete") && <DeleteReport id={x.id} title={x.headline} t={t} />}</Cell></Row>)}
      </Table></div>
  );
}
