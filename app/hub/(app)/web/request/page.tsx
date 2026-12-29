import type { Metadata } from "next";
import { openPage } from "@/components/hub/open-page";
import { RequestForm } from "@/components/hub/request-form";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("request_new")).title });

export default async function NewRequestPage() {
  const { denied, t } = await openPage("request_new");
  if (denied) return denied;
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-3xl">{t.pages.request_new}</h1>
      <p className="mt-2 mb-6 text-muted-foreground">{t.requests.intro}</p>
      <RequestForm t={t.requests} />
    </div>
  );
}
