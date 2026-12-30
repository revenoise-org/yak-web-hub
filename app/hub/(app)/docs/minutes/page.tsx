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
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-3xl">{all.pages.minutes}</h1>
      <p className="mt-2 mb-5 text-muted-foreground">{t.private} {t.calendar}</p>
      <RecordManager key={m} form="minute" lang={lang} t={all} can={can} newLabel={t.new} choices={{ people }} openId={m} defaults={{ date: today, startTime: "10:00", attendeeIds: [me] }} groups={[t.upcoming, t.past]}
        rows={minutes.map(({ id, topics, agreements, ...x }) => ({
          id, title: x.title, group: x.date >= today ? t.upcoming : t.past, values: { ...x, topics: topics.join("\n"), agreements: agreements.join("\n") },
          lines: [`${formatDay(x.date, lang)}, ${x.startTime}`, people.filter((p) => x.attendeeIds.includes(p.value)).map((p) => p.label).join(", "), `${topics.length} ${t.topics}, ${agreements.length} ${t.agreements}`],
        }))} />
    </div>
  );
}
