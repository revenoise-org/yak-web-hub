import type { Metadata } from "next";
import { formatMoney } from "@/lib/hub/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/surface";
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
  const { events, catalog, choices, addable, can } = await getEvents();
  const today = cancunNow().date;
  const label = (key: keyof typeof choices, id?: string) => choices[key].find((c) => c.value === id)?.label;
  const k = t.columns, price = (n: number) => (n ? formatMoney(n, lang) : t.agenda.free);
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-x-4">
        <Tabs label={t.pages.agenda_events} items={TABS.map((x) => ({ href: x === "event" ? "/agenda/events" : `/agenda/events?tab=${x}`, label: t.agenda.tabs[x], active: x === tab }))} />
        {may(viewer, "contacts", "view") && <Button asChild variant="ghost" className="max-sm:mb-3"><Link href="/docs/contacts?c=talent">{t.agenda.talentLink}</Link></Button>}
      </div>
      {tab === "event" ? (
        <RecordManager key={tab} form="event" lang={lang} t={t} can={can} addable={addable} choices={choices} newLabel={t.agenda.newRecord.event} defaults={{ guestPrice: 0, externalPrice: 0 }}
          filters={[{ key: "when", label: k.when, all: t.shell.all, options: [{ value: "upcoming", label: t.agenda.upcoming }, { value: "past", label: t.agenda.past }] }, { key: "type", label: k.type, all: t.shell.all, options: choices.types, field: "typeId" }]}
          columns={[{ key: "date", label: k.date, className: "md:whitespace-nowrap" }, { key: "time", label: k.time, className: "md:whitespace-nowrap tabular-nums" }, { key: "type", label: k.type }, { key: "talent", label: k.talent }, { key: "genre", label: k.genre }, { key: "price", label: k.visitors }]}
          rows={events.map(({ id, ...e }) => {
            const past = !!e.date && e.date < today, more = [label("themes", e.themeId), label("dresscodes", e.dresscodeId)].filter(Boolean).join(", ");
            return {
              id, title: e.name, subtitle: more || undefined, values: e, filters: { when: past ? "past" : "upcoming", type: e.typeId }, find: [label("types", e.typeId) ?? "", label("talents", e.talentId) ?? "", label("genres", e.genreId) ?? ""],
              cells: { date: e.date ? formatDay(e.date, lang) : <span className="text-muted-foreground">{t.agenda.noDate}</span>, time: `${e.startTime} – ${e.endTime}`, type: <Badge>{label("types", e.typeId)}</Badge>, talent: label("talents", e.talentId), genre: label("genres", e.genreId), price: price(e.externalPrice) },
            };
          })} />
      ) : (
        <RecordManager key={tab} form={tab} lang={lang} t={t} can={can} newLabel={t.agenda.newRecord[tab]} columns={[{ key: "description", label: k.description }, { key: "notes", label: k.notes }]}
          rows={catalog.filter((c) => c.kind === tab).map((c) => ({ id: c.id, title: c.name, values: { name: c.name, description: c.description, internalNotes: c.internalNotes }, find: [c.description?.values[lang] ?? "", c.internalNotes ?? ""], cells: { description: c.description?.values[lang], notes: c.internalNotes } }))} />
      )}
    </div>
  );
}
