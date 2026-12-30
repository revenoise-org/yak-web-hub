import type { Metadata } from "next";
import Link from "next/link";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { Tabs } from "@/components/hub/tabs";
import { cancunNow } from "@/lib/agenda/week";
import { getEvents } from "@/lib/data/catalogs";
import { formatDay } from "@/lib/hub/format";
import { can as may } from "@/lib/permissions/check";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("agenda_events")).title });
const TABS = ["event", "event_type", "genre", "theme", "dresscode"] as const;

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { denied, t, lang, viewer } = await openPage("agenda_events");
  if (denied) return denied;
  const wanted = (await searchParams).tab;
  const tab = TABS.find((x) => x === wanted) ?? "event";
  const { events, catalog, choices, can } = await getEvents();
  const today = cancunNow().date;
  const label = (key: keyof typeof choices, id?: string) => choices[key].find((c) => c.value === id)?.label;
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-3xl">{t.pages.agenda_events}</h1>
      <Tabs label={t.pages.agenda_events} items={TABS.map((x) => ({ href: x === "event" ? "/agenda/events" : `/agenda/events?tab=${x}`, label: t.agenda.tabs[x], active: x === tab }))} />
      {may(viewer, "contacts", "view") && <p className="-mt-2 mb-4"><Link href="/docs/contacts?c=talent" className="inline-flex min-h-11 items-center underline underline-offset-4">{t.agenda.talentLink}</Link></p>}
      {tab === "event" ? (
        <RecordManager key={tab} form="event" lang={lang} t={t} can={can} choices={choices} newLabel={t.agenda.newRecord.event} groups={[t.agenda.upcoming, t.agenda.past]} defaults={{ guestPrice: 0, externalPrice: 0 }}
          rows={events.map(({ id, ...e }) => ({
            id, title: e.name, values: e, group: e.date && e.date < today ? t.agenda.past : t.agenda.upcoming,
            lines: [`${e.date ? formatDay(e.date, lang) : t.agenda.noDate}, ${e.startTime} – ${e.endTime}`, [label("types", e.typeId), label("talents", e.talentId), label("genres", e.genreId), label("themes", e.themeId), label("dresscodes", e.dresscodeId)].filter(Boolean).join(", ")],
          }))} />
      ) : (
        <RecordManager key={tab} form={tab} lang={lang} t={t} can={can} newLabel={t.agenda.newRecord[tab]}
          rows={catalog.filter((c) => c.kind === tab).map((c) => ({ id: c.id, title: c.name, values: { name: c.name, description: c.description, internalNotes: c.internalNotes }, lines: [c.description?.values[lang] ?? "", c.internalNotes ?? ""].filter(Boolean) }))} />
      )}
    </div>
  );
}
