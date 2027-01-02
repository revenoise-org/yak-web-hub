import type { Metadata } from "next";
import { openPage } from "@/components/hub/open-page";
import { RequestQuota } from "@/components/hub/request-quota";
import { RequestForm } from "@/components/hub/request-form";
import { Card } from "@/components/ui/surface";
import { getRequestQuota } from "@/lib/data/hub-web";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("request_new")).title });

export default async function NewRequestPage() {
  const { denied, t, lang } = await openPage("request_new");
  if (denied) return denied;
  return (
    <div className="max-w-2xl">
      <p className="mb-4 text-sm text-muted-foreground">{t.requests.intro}</p>
      <RequestQuota {...await getRequestQuota(lang)} t={t.requests} />
      <Card className="p-5"><RequestForm t={t.requests} /></Card>
    </div>
  );
}
