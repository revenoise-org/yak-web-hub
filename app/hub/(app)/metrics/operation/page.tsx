import type { Metadata } from "next";
import { DashboardPage } from "@/components/hub/charts/dashboard-page";
import { openPage } from "@/components/hub/open-page";
import { InnovationBudget } from "@/components/hub/innovation-budget";
import { getInnovationCosts } from "@/lib/data/innovation";
import type { SpanQuery } from "@/lib/data/metrics";
import { houseToday } from "@/lib/web/booking";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("metrics_operation")).title });

export default async function OperationMetricsPage({ searchParams }: { searchParams: Promise<SpanQuery> }) {
  const { denied, t } = await openPage("metrics_operation");
  if (denied) return denied;
  const costs = await getInnovationCosts();
  return <DashboardPage id="metrics_operation" path="/metrics/operation" query={await searchParams}>{costs && <InnovationBudget costs={costs} month={houseToday().slice(0, 7)} t={t.metrics.innovation} />}</DashboardPage>;
}
