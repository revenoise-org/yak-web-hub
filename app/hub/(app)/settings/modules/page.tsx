import type { Metadata } from "next";
import { ModulesForm } from "@/components/hub/settings/modules";
import { openPage } from "@/components/hub/open-page";
import { getAppearanceEditor } from "@/lib/data/appearance";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("settings_modules")).title });

export default async function ModulesPage() {
  const { denied, t } = await openPage("settings_modules");
  if (denied) return denied;
  return <ModulesForm off={(await getAppearanceEditor()).look.modulesOff ?? []} t={t} />;
}
