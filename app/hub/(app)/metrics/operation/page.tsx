import type { Metadata } from "next";
import { DashboardPage } from "@/components/hub/charts/dashboard-page";
import { openPage } from "@/components/hub/open-page";
import type { SpanQuery } from "@/lib/data/metrics";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("metrics_operation")).title });

export default async function OperationMetricsPage({ searchParams }: { searchParams: Promise<SpanQuery> }) {
  return <DashboardPage id="metrics_operation" path="/metrics/operation" query={await searchParams} />;
}
