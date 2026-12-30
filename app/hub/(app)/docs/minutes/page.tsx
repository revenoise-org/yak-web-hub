import type { Metadata } from "next";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { cancunNow } from "@/lib/agenda/week";
import { listMinutes } from "@/lib/data/docs";
import { formatDay } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("minutes")).title });

export default async function MinutesPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { denied, t: all, lang } = await openPage("minutes");
  if (denied) return denied;
  const t = all.minutes, { m } = await searchParams, today = cancunNow().date;
  const { minutes, people, me, can } = await listMinutes();
  const k = all.columns, when = [{ value: "upcoming", label: t.upcoming }, { value: "past", label: t.past }];
  const list = (items: string[]) => items.length ? <ul className="flex flex-col gap-0.5">{items.map((x) => <li key={x}>{x}</li>)}</ul> : undefined;
  return (
    <div>
      <p className="mb-4 text-sm text-muted-foreground">{t.private} {t.calendar}</p>
      <RecordManager key={m} form="minute" lang={lang} t={all} can={can} newLabel={t.new} choices={{ people }} openId={m} defaults={{ date: today, startTime: "10:00", attendeeIds: [me] }}
        filters={[{ key: "when", label: k.when, all: all.shell.allFeminine, options: when }]}
        columns={[{ key: "date", label: k.date, className: "md:whitespace-nowrap" }, { key: "people", label: k.attendees }, { key: "topics", label: k.topics }, { key: "agreements", label: k.agreements }]}
        rows={minutes.map(({ id, topics, agreements, ...x }) => {
          const names = people.filter((p) => x.attendeeIds.includes(p.value)).map((p) => p.label), next = x.date >= today;
          return {
            id, title: x.title, values: { ...x, topics: topics.join("\n"), agreements: agreements.join("\n") }, filters: { when: next ? "upcoming" : "past" }, find: [...names, ...topics, ...agreements, x.notes ?? ""], tags: next ? [{ label: t.upcoming, tone: "laguna" as const }] : [],
            cells: { date: `${formatDay(x.date, lang)}, ${x.startTime}`, people: names.join(", "), topics: list(topics), agreements: list(agreements) },
          };
        })} />
    </div>
  );
}
