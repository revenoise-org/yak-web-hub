import { headers } from "next/headers";
import { Minus } from "lucide-react";
import { Light } from "@/components/hub/charts/light";
import { Card, SectionHead } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
import { getSecurity } from "@/lib/data/security";
import type { HubLang } from "@/lib/data/types";
import { formatDateTime } from "@/lib/hub/format";
import type { KpiState } from "@/lib/hub/tech-kpis";
import type { HubStrings } from "@/lib/i18n/hub";
import { ConfirmCheck } from "./confirm-check";

const State = ({ state, label }: { state: KpiState; label: string }) => (state === "none" ? <span className="inline-flex items-center gap-1.5 text-muted-foreground"><Minus aria-hidden className="size-4" />{label}</span> : <Light state={state} label={label} />);

/** Semáforos de seguridad: unos se revisan al abrir la pestaña y otros los confirma una persona. */
export async function Security({ lang, t: all }: { lang: HubLang; t: HubStrings }) {
  const t = all.security, k = all.columns, d = await getSecurity((await headers()).get("host"));
  const head = [{ label: t.check, className: "md:w-1/2" }, { label: k.state }, { label: t.todo }];
  const about = (name: string, help: string) => <Cell><span className="font-medium">{name}</span><span className="mt-0.5 block text-sm text-pretty text-muted-foreground">{help}</span></Cell>;
  return (
    <div className="flex flex-col gap-8">
      <div><SectionHead title={all.monitor.tabs.security} note={t.intro} />
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">{d.counts.map(({ state, n }) => <li key={state}><Card className="flex items-baseline justify-between gap-3 p-4 text-sm"><State state={state} label={t.states[state]} /><span className="font-heading text-2xl font-extrabold tabular-nums">{n}</span></Card></li>)}</ul></div>
      {d.areas.map(({ area, lights }) => <section key={area}><SectionHead title={t.areas[area]} />
        <Table label={t.areas[area]} head={head}>{lights.map((l) => <Row key={l.id}>{about(t.auto[l.id].name, t.auto[l.id].help)}
          <Cell label={k.state}><State state={l.state} label={t.states[l.state]} />{l.n !== undefined && <span className="block text-sm text-muted-foreground">{(t.auto[l.id].n ?? "{n}").replace("{n}", String(l.n))}</span>}</Cell>
          <Cell label={t.todo} className="text-pretty">{l.state === "warn" || l.state === "bad" ? t.auto[l.id].fix : undefined}</Cell></Row>)}</Table></section>)}
      <section><SectionHead title={t.manual} note={t.manualNote} />
        <Table label={t.manual} head={[head[0], head[1], { label: all.shell.actions, className: "text-right" }]}>{d.manual.map((m) => <Row key={m.id}>{about(t.byHand[m.id].name, t.byHand[m.id].help)}
          <Cell label={k.state}><State state={m.state} label={m.state === "good" ? t.states.good : t.pending} />{m.at && <span className="block text-sm text-muted-foreground">{formatDateTime(m.at, lang)}{m.by && `, ${m.by}`}</span>}</Cell>
          <Cell className="md:text-right">{d.can.edit && <ConfirmCheck id={m.id} name={t.byHand[m.id].name} t={t} />}</Cell></Row>)}</Table></section>
    </div>
  );
}
