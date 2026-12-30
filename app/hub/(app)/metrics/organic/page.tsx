import type { Metadata } from "next";
import { DashboardPage } from "@/components/hub/charts/dashboard-page";
import { openPage } from "@/components/hub/open-page";
import type { SpanQuery } from "@/lib/data/metrics";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("metrics_organic")).title });

export default async function OrganicMetricsPage({ searchParams }: { searchParams: Promise<SpanQuery> }) {
  return <DashboardPage id="metrics_organic" path="/metrics/organic" query={await searchParams} />;
}
