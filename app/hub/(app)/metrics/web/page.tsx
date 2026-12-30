import type { Metadata } from "next";
import { DashboardPage } from "@/components/hub/charts/dashboard-page";
import { openPage } from "@/components/hub/open-page";
import type { SpanQuery } from "@/lib/data/metrics";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("metrics_web")).title });

export default async function WebMetricsPage({ searchParams }: { searchParams: Promise<SpanQuery> }) {
  return <DashboardPage id="metrics_web" path="/metrics/web" query={await searchParams} />;
}
