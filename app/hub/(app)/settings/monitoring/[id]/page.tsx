import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { notFound } from "next/navigation";
import { duration, ImpactBadge, OutageState, serviceName } from "@/components/hub/monitoring/outage";
import { openPage } from "@/components/hub/open-page";
import { Button } from "@/components/ui/button";
import { Card, SectionHead } from "@/components/ui/surface";
import { describeAudit, getOutage } from "@/lib/data/monitoring";
import { formatDateTime } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("settings_monitoring")).title });

export default async function OutagePage({ params }: { params: Promise<{ id: string }> }) {
  const { denied, t, lang } = await openPage("settings_monitoring");
  if (denied) return denied;
  const found = await getOutage((await params).id);
  if (!found) notFound();
  const m = t.monitor, { outage: o, person, related } = found, app = o.cause === "app";
  const facts: [string, React.ReactNode][] = [
    [m.service, serviceName(o.service, t)], [m.cause, m.causes[o.cause]], [m.started, formatDateTime(o.startedAt, lang)],
    ...(app ? [[m.times, String(o.count ?? 1)], [m.where, <code key="p" className="text-sm break-all">{o.path}</code>], [m.who, person ?? m.nobody]] as [string, React.ReactNode][] : [...(o.endedAt ? [[m.ended, formatDateTime(o.endedAt, lang)] as [string, string]] : []), [m.duration, duration(o)], [m.detected, formatDateTime(o.detectedAt, lang)]] as [string, React.ReactNode][]),
  ];
  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <div><Button asChild variant="ghost" className="-ml-3"><Link href="/settings/monitoring?tab=outages"><ArrowLeft aria-hidden />{m.back}</Link></Button>
        <h2 className="mt-3 text-2xl leading-tight break-words">{o.title}</h2><p className="mt-2 flex flex-wrap gap-2">{!app && <OutageState outage={o} t={t} />}<ImpactBadge impact={o.impact} t={t} /></p></div>
      <Card className="p-5"><dl className="grid gap-4 sm:grid-cols-2">{facts.map(([label, value]) => <div key={label}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="font-medium">{value}</dd></div>)}</dl>
        {o.url && <a href={o.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-1.5 underline underline-offset-4">{m.source}<ExternalLink aria-hidden className="size-4" /></a>}</Card>
      {!app && <section><SectionHead title={m.timeline} note={o.updates.length ? m.originalLang : undefined} />{o.updates.length ? <ol className="border-l-2 pl-5">{o.updates.map((u, i) => <li key={i} className="pb-5 last:pb-0"><p className="text-sm text-muted-foreground">{formatDateTime(u.at, lang)}{u.status && `. ${u.status}`}</p><p lang="en" className="break-words">{u.text}</p></li>)}</ol> : <p>{m.noDetail}</p>}</section>}
      <section><SectionHead title={m.related} note={m.relatedNote} />{related.length ? <ul className="divide-y rounded-xl bg-card px-4 ring-1 ring-foreground/10">{related.map((a) => <li key={a.id} className="flex flex-wrap justify-between gap-x-4 py-2.5 text-sm"><span><strong>{a.author || m.nobody}</strong> {describeAudit(a, t)}</span><span className="text-muted-foreground">{formatDateTime(a.createdAt, lang)}</span></li>)}</ul> : <p>{m.nothingRelated}</p>}</section>
    </div>
  );
}
