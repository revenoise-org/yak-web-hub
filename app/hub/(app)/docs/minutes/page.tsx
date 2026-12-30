import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, Plus } from "lucide-react";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { Tabs } from "@/components/hub/tabs";
import { Button } from "@/components/ui/button";
import { SectionHead } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
import { cancunNow } from "@/lib/agenda/week";
import { listMinutes } from "@/lib/data/docs";
import { formatDay } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("minutes")).title });

export default async function MinutesPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { denied, t: all, lang } = await openPage("minutes");
  if (denied) return denied;
  const t = all.minutes, past = (await searchParams).tab === "past", today = cancunNow().date;
  const { minutes, people, events, can } = await listMinutes();
  const k = all.columns;
  const shown = minutes.filter((m) => m.date < today === past);
  // Lo próximo empieza por lo más cercano; el registro, por lo más reciente.
  if (!past) shown.reverse();
  const open = events.filter((e) => e.date < today === past && !minutes.some((m) => m.calendarEventId === e.id));
  if (past) open.reverse();
  const list = (items: string[]) => items.length ? <ul className="flex flex-col gap-0.5">{items.map((x) => <li key={x}>{x}</li>)}</ul> : undefined;
  return (
    <div>
      <Tabs label={all.pages.minutes} items={[{ href: "/docs/minutes", label: t.upcoming, active: !past }, { href: "/docs/minutes?tab=past", label: t.history, active: past }]} />
      <RecordManager key={String(past)} form="minute" lang={lang} t={all} can={can} newLabel={t.new} newHref="/docs/minutes/new"
        columns={[{ key: "date", label: k.date, className: "md:whitespace-nowrap" }, { key: "time", label: k.time, className: "tabular-nums" }, { key: "calendar", label: k.calendar }, { key: "people", label: k.attendees }, { key: "topics", label: k.topics }, { key: "agreements", label: k.agreements }]}
        rows={shown.map(({ id, topics, agreements, ...x }) => {
          const names = people.filter((p) => x.attendeeIds.includes(p.value)).map((p) => p.label);
          return {
            id, title: x.title, values: {}, to: `/docs/minutes/${id}`, find: [...names, ...topics, ...agreements, x.notes ?? ""],
            cells: { date: formatDay(x.date, lang), time: x.startTime, calendar: x.calendarEventId && <span className="inline-flex items-center gap-1.5"><CalendarCheck aria-hidden className="size-4" />{t.linked}</span>, people: names.join(", "), topics: list(topics), agreements: list(agreements) },
          };
        })} />
      {can.create && open.length > 0 && (
        <section className="mt-10"><SectionHead title={t.meetings} note={t.calendar} />
          <Table label={t.meetings} head={[{ label: k.name }, { label: k.date }, { label: k.time }, { label: all.shell.actions, className: "text-right" }]}>
            {open.map((e) => <Row key={e.id}><Cell className="font-medium">{e.title}</Cell><Cell label={k.date}>{formatDay(e.date, lang)}</Cell><Cell label={k.time} className="tabular-nums">{e.startTime}</Cell>
              <Cell className="md:text-right"><Button asChild variant="outline" size="sm"><Link href={`/docs/minutes/new?event=${e.id}`} aria-label={`${t.openMinute}: ${e.title}, ${formatDay(e.date, lang)}`}><Plus aria-hidden />{t.openMinute}</Link></Button></Cell></Row>)}
          </Table></section>
      )}
      <p className="mt-6 text-sm text-muted-foreground">{t.private}</p>
    </div>
  );
}
