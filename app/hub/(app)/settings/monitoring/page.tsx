import type { Metadata } from "next";
import { Activity } from "lucide-react";
import { EmptyState, SectionHead } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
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
  const k = all.columns;
  return (
    <div className="flex flex-col gap-10">
      <section><SectionHead title={t.connections} note={t.mailLater} />
        <Table label={t.connections} head={[{ label: k.connection }, { label: k.last }, { label: t.errors }, { label: k.state }, { label: all.shell.actions, className: "text-right" }]}>
          {integrations.map((i) => <Row key={i.provider}><Cell className="font-medium">{all.providers[i.provider]}</Cell>
            <Cell label={k.last}>{i.lastCallAt ? `${formatDateTime(i.lastCallAt, lang)}. ${t.latency} ${i.latencyMs} ms` : <span className="text-muted-foreground">{t.never}</span>}</Cell>
            <Cell label={t.errors}>{i.lastCallAt ? `${i.errors ?? 0}${i.lastError ? `. ${i.lastError}` : ""}` : undefined}</Cell>
            <Cell label={k.state}><Light state={{ sample: "warn", ok: "good", error: "bad" }[i.state] as "warn" | "good" | "bad"} label={t.state[i.state]} /></Cell><Cell className="md:text-right"><CheckButton provider={i.provider} name={all.providers[i.provider]} t={t} /></Cell></Row>)}
        </Table></section>
      <section><SectionHead title={t.log} />
        {!audit.length ? <EmptyState icon={Activity} title={t.emptyLog} /> : (
          <Table label={t.log} head={[{ label: k.who }, { label: k.what }, { label: k.date }]}>
            {audit.map((a) => <Row key={a.id}><Cell className="font-medium">{a.author}</Cell><Cell className="break-words">{t.audit[a.action]} {a.action === "level_changed" || a.action === "level_reset" ? all.levels[a.target as keyof typeof all.levels] : a.target}</Cell><Cell label={k.date} className="text-muted-foreground md:whitespace-nowrap">{formatDateTime(a.createdAt, lang)}</Cell></Row>)}
          </Table>
        )}</section>
      <section><SectionHead title={t.samples} note={t.samplesText} /><RestoreSamples t={t} /></section>
    </div>
  );
}
