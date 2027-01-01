import type { Metadata } from "next";
import Link from "next/link";
import { Activity, CircleCheck } from "lucide-react";
import { Light } from "@/components/hub/charts/light";
import { AlertsForm, CheckServices } from "@/components/hub/monitoring/controls";
import { ImpactBadge, OutageState, serviceName } from "@/components/hub/monitoring/outage";
import { Security } from "@/components/hub/monitoring/security";
import { TechKpis } from "@/components/hub/monitoring/tech-kpis";
import { openPage } from "@/components/hub/open-page";
import { CheckButton, RestoreSamples } from "@/components/hub/settings/tools";
import { Tabs } from "@/components/hub/tabs";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { EmptyState, SectionHead } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
import { describeAudit, getAlerts, getMonitoring } from "@/lib/data/monitoring";
import { formatDateTime } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("settings_monitoring")).title });
const TABS = ["status", "kpis", "security", "outages", "log", "alerts"] as const;
const lights = { ok: "good", issue: "warn", down: "bad", unknown: "warn", sample: "warn", error: "bad" } as const;

export default async function MonitoringPage({ searchParams }: { searchParams: Promise<{ tab?: string; origin?: string; who?: string; q?: string; area?: string; state?: string; device?: string; month?: string }> }) {
  const { denied, t: all, lang, viewer } = await openPage("settings_monitoring");
  if (denied) return denied;
  const t = all.settings, m = all.monitor, k = all.columns, q = await searchParams, tab = TABS.find((x) => x === q.tab) ?? "status";
  const data = await getMonitoring();
  return (
    <div>
      <Tabs label={all.pages.settings_monitoring} items={TABS.map((x) => ({ href: `/settings/monitoring${x === "status" ? "" : `?tab=${x}`}`, label: m.tabs[x], active: x === tab }))} />
      {tab === "status" && <div className="flex flex-col gap-10">
        <section><SectionHead title={m.platforms} note={`${m.platformsNote} ${m.whileOpen}`}><CheckServices stale={data.stale} t={all} /></SectionHead>
          <Table label={m.platforms} head={[{ label: m.service }, { label: k.state }, { label: k.last }]}>{data.services.map((s) => {
            const open = data.outages.filter((o) => o.service === s.service && o.cause === "platform" && !o.endedAt);
            return <Row key={s.service}><Cell className="font-medium">{m.services[s.service]}</Cell><Cell label={k.state}>{s.state ? <Light state={lights[s.state]} label={m.states[s.state]} /> : <span className="text-muted-foreground">{m.never}</span>}{open.map((o) => <Link key={o.id} href={`/settings/monitoring/${o.id}`} className="block text-sm underline underline-offset-4">{o.title}</Link>)}</Cell>
              <Cell label={k.last} className="text-muted-foreground">{s.checkedAt && `${formatDateTime(s.checkedAt, lang)}${s.latencyMs ? ` (${t.latency.toLowerCase()} ${s.latencyMs} ms)` : ""}`}</Cell></Row>;
          })}</Table></section>
        <section><SectionHead title={t.connections} />
          <Table label={t.connections} head={[{ label: k.connection }, { label: k.state }, { label: k.last }, { label: t.errors }, { label: all.shell.actions, className: "text-right" }]}>
            {data.integrations.map((i) => <Row key={i.provider}><Cell className="font-medium">{all.providers[i.provider]}</Cell><Cell label={k.state}><Light state={lights[i.state]} label={t.state[i.state]} /></Cell>
              <Cell label={k.last}>{i.lastCallAt ? `${formatDateTime(i.lastCallAt, lang)} (${t.latency.toLowerCase()} ${i.latencyMs} ms)` : <span className="text-muted-foreground">{t.never}</span>}</Cell>
              <Cell label={t.errors}>{i.lastCallAt ? `${i.errors ?? 0}${i.lastError ? `. ${i.lastError}` : ""}` : undefined}</Cell><Cell className="md:text-right">{data.can.edit && <CheckButton provider={i.provider} name={all.providers[i.provider]} t={t} />}</Cell></Row>)}
          </Table></section>
        {data.can.restore && <section><SectionHead title={t.samples} note={t.samplesText} /><RestoreSamples t={t} /></section>}
      </div>}
      {tab === "kpis" && <TechKpis query={{ area: q.area, state: q.state, device: q.device, month: q.month }} lang={lang} t={all} />}
      {tab === "security" && <Security lang={lang} t={all} />}
      {tab === "outages" && (!data.outages.length ? <EmptyState icon={CircleCheck} title={m.noOutages} /> : <Table label={m.tabs.outages} head={[{ label: k.what }, { label: m.service }, { label: m.impactLabel }, { label: m.started }, { label: k.state }]}>
        {data.outages.map((o) => <Row key={o.id}><Cell className="font-medium"><Link href={`/settings/monitoring/${o.id}`} className="underline-offset-4 hover:underline">{o.title}</Link>{o.path && <span className="block text-sm font-normal break-all text-muted-foreground">{o.path}</span>}</Cell><Cell label={m.service}>{serviceName(o.service, all)}</Cell><Cell label={m.impactLabel}><ImpactBadge impact={o.impact} t={all} /></Cell>
          <Cell label={m.started} className="text-muted-foreground md:whitespace-nowrap">{formatDateTime(o.startedAt, lang)}</Cell><Cell label={k.state}><OutageState outage={o} t={all} /></Cell></Row>)}</Table>)}
      {tab === "log" && <Log />}
      {tab === "alerts" && <><p className="mb-4 text-sm text-muted-foreground">{m.alertsIntro}</p><AlertsForm {...await getAlerts()} t={all} /></>}
    </div>
  );

  function Log() {
    const people = [...new Map(data.audit.filter((a) => a.author).map((a) => [a.userId, a.author]))], needle = q.q?.trim().toLowerCase();
    const who = (a: (typeof data.audit)[number]) => a.author || (a.origin === "platform" ? m.byPlatform : a.origin === "app" ? m.byApp : m.nobody);
    const rows = data.audit.map((a) => ({ ...a, text: describeAudit(a, all), by: who(a) })).filter((a) => (!q.origin || (a.origin ?? "person") === q.origin) && (!q.who || a.userId === q.who) && (!needle || `${a.by} ${a.text}`.toLowerCase().includes(needle)));
    return <>
      <form action="/settings/monitoring" className="mb-4 flex flex-wrap items-end gap-2"><input type="hidden" name="tab" value="log" />
        <input type="search" name="q" defaultValue={q.q} aria-label={m.search} placeholder={m.search} className={`${fieldClass} sm:max-w-64`} />
        <select name="origin" defaultValue={q.origin ?? ""} aria-label={m.cause} className={`${fieldClass} sm:w-auto`}><option value="">{m.allOrigins}</option><option value="person">{m.people}</option><option value="app">{m.byApp}</option><option value="platform">{m.byPlatform}</option></select>
        <select name="who" defaultValue={q.who ?? ""} aria-label={k.who} className={`${fieldClass} sm:w-auto`}><option value="">{m.everyone}</option>{people.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select><Button variant="outline">{all.results.filter}</Button></form>
      {!rows.length ? <EmptyState icon={Activity} title={t.emptyLog} /> : <Table label={t.log} head={[{ label: k.who }, { label: k.what }, { label: k.date }]}>
        {rows.map((a) => <Row key={a.id}><Cell className="font-medium">{a.by}</Cell><Cell className="break-words">{a.text} {a.outageId && <Link href={`/settings/monitoring/${a.outageId}`} className="whitespace-nowrap underline underline-offset-4">{m.details}</Link>}</Cell><Cell label={k.date} className="text-muted-foreground md:whitespace-nowrap">{formatDateTime(a.createdAt, lang)}</Cell></Row>)}</Table>}
    </>;
  }
}
