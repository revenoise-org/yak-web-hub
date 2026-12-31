import type { Metadata } from "next";
import { AppearanceForm } from "@/components/hub/settings/appearance";
import { openPage } from "@/components/hub/open-page";
import { getAppearanceEditor } from "@/lib/data/appearance";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("settings_appearance")).title });

export default async function AppearancePage() {
  const { denied, t } = await openPage("settings_appearance");
  if (denied) return denied;
  const { look, media } = await getAppearanceEditor();
  return <AppearanceForm look={look} media={media} t={t} />;
}
