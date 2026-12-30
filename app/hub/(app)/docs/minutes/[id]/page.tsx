import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { openPage } from "@/components/hub/open-page";
import { MinuteEditor } from "@/components/hub/minutes/minute-editor";
import { cancunNow } from "@/lib/agenda/week";
import { getMinute, listMinutes } from "@/lib/data/docs";
import { formatDay } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("minutes")).title });

/** Una minuta en su propia página. "new" empieza una, con o sin reunión del calendario. */
export default async function MinutePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ event?: string }> }) {
  const { denied, t: all, lang } = await openPage("minutes");
  if (denied) return denied;
  const { id } = await params, isNew = id === "new";
  const data = isNew ? { ...(await listMinutes()), minute: undefined } : await getMinute(id);
  if (!data || (isNew && !data.can.create)) notFound();
  const { minute, events, people, me, can } = data;
  const wanted = (await searchParams).event, event = isNew ? events.find((e) => e.id === wanted) : undefined;
  const { id: _, topics, agreements, ...rest } = minute ?? { id: "", topics: [], agreements: [], title: event?.title ?? "", date: event?.date ?? cancunNow().date, startTime: event?.startTime ?? "10:00", attendeeIds: [me], notes: "", calendarEventId: event?.id };
  const known = events.some((e) => e.id === rest.calendarEventId);
  return (
    <div className="max-w-4xl">
      <Link href="/docs/minutes" className="mb-4 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground lg:min-h-8"><ChevronLeft aria-hidden className="size-4" />{all.minutes.back}</Link>
      <MinuteEditor key={id} id={isNew ? null : id} lang={lang} t={all} can={can} people={people} values={{ ...rest, topics: topics.join("\n"), agreements: agreements.join("\n") }}
        events={[...events.map((e) => ({ value: e.id, label: `${e.title}, ${formatDay(e.date, lang)}`, title: e.title, date: e.date, startTime: e.startTime })), ...(rest.calendarEventId && !known ? [{ value: rest.calendarEventId, label: `${rest.title}, ${formatDay(rest.date, lang)}`, title: rest.title, date: rest.date, startTime: rest.startTime }] : [])]} />
    </div>
  );
}
