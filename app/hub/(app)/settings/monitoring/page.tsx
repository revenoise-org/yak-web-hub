import type { Metadata } from "next";
import { openPage } from "@/components/hub/open-page";
import { Light } from "@/components/hub/charts/light";
import { CheckButton, RestoreSamples } from "@/components/hub/settings/tools";
import { getMonitoring } from "@/lib/data/settings";
import { formatDateTime } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("settings_monitoring")).title });

export default async function MonitoringPage() {
  const { denied, t: all, lang } = await openPage("settings_monitoring");
  if (denied) return denied;
  const t = all.settings, { integrations, audit } = await getMonitoring();
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-6 text-3xl">{all.pages.settings_monitoring}</h1>
      <h2 className="mb-1 text-2xl">{t.connections}</h2><p className="mb-3 text-muted-foreground">{t.mailLater}</p>
      <ul className="divide-y border-y">
        {integrations.map((i) => <li key={i.provider} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4"><div className="min-w-0 flex-1 basis-60"><h3 className="text-lg">{all.providers[i.provider]}</h3>
          <p className="text-sm text-muted-foreground">{i.lastCallAt ? `${t.lastCall}: ${formatDateTime(i.lastCallAt, lang)}. ${t.latency} ${i.latencyMs} ms. ${t.errors}: ${i.errors ?? 0}` : t.never}</p>{i.lastError && <p className="text-sm">{t.lastError}: {i.lastError}</p>}</div>
          <Light state={{ sample: "warn", ok: "good", error: "bad" }[i.state] as "warn" | "good" | "bad"} label={t.state[i.state]} /><CheckButton provider={i.provider} name={all.providers[i.provider]} t={t} /></li>)}
      </ul>
      <h2 className="mt-10 mb-2 text-2xl">{t.log}</h2>
      {!audit.length && <p className="text-muted-foreground">{t.emptyLog}</p>}
      <ul className="divide-y">{audit.map((a) => <li key={a.id} className="py-3"><p className="break-words"><strong>{a.author}</strong> {t.audit[a.action]} {a.action === "level_changed" || a.action === "level_reset" ? all.levels[a.target as keyof typeof all.levels] : a.target}</p><p className="text-sm text-muted-foreground">{formatDateTime(a.createdAt, lang)}</p></li>)}</ul>
      <h2 className="mt-10 mb-1 text-2xl">{t.samples}</h2><p className="max-w-prose text-muted-foreground">{t.samplesText}</p><RestoreSamples t={t} />
    </div>
  );
}
