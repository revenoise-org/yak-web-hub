import type { Metadata } from "next";
import { openPage } from "@/components/hub/open-page";
import { TrackingForm } from "@/components/hub/settings/tracking";
import { getTracking } from "@/lib/data/tracking";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("settings_tracking")).title });

export default async function TrackingPage() {
  const { denied, t } = await openPage("settings_tracking");
  if (denied) return denied;
  return (
    <div className="max-w-2xl">
      <p className="text-sm text-pretty text-muted-foreground">{t.tracking.intro}</p>
      <p className="mt-2 mb-6 text-sm text-pretty text-muted-foreground">{t.tracking.limit}</p>
      <TrackingForm initial={await getTracking()} t={t} />
    </div>
  );
}
