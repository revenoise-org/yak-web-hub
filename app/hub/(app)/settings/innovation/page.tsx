import type { Metadata } from "next";
import { InnovationBudget } from "@/components/hub/settings/innovation-budget";
import { openPage } from "@/components/hub/open-page";
import { getInnovationCosts } from "@/lib/data/innovation";
import { houseToday } from "@/lib/web/booking";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("settings_innovation")).title });

export default async function InnovationPage() {
  const { denied, t } = await openPage("settings_innovation");
  if (denied) return denied;
  return <InnovationBudget costs={await getInnovationCosts()} month={houseToday().slice(0, 7)} t={t.metrics.innovation} />;
}
