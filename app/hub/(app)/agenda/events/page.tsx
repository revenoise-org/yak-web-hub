import type { Metadata } from "next";
import { Badge } from "@/components/ui/surface";
import { redirect } from "next/navigation";
import { instagramCell, outLink } from "@/components/hub/records/contact-cells";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { Tabs } from "@/components/hub/tabs";
import { houseNow, weekdayOf } from "@/lib/agenda/week";
import { getEvents } from "@/lib/data/catalogs";
import type { ActivityColor } from "@/lib/data/types";
import { formatDay, formatMoney } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("agenda_events")).title });
const TABS = ["event", "event_type", "genre", "theme", "dresscode"] as const;

/** Un color por día, para distinguir de un vistazo la noche de cada fila. */
const DAY_COLORS: ActivityColor[] = ["noche", "arena", "laguna", "noche", "arena", "atardecer", "laguna"];

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ tab?: string; open?: string }> }) {
  const { denied, t, lang } = await openPage("agenda_events");
  if (denied) return denied;
  const { tab: wanted, open } = await searchParams;
  if (wanted === "talent") redirect("/agenda/talent");
  const { talents, events, catalog, choices, addable, can, canWeek } = await getEvents();
  const tab = TABS.find((x) => x === wanted) ?? "event";
  const today = houseNow().date;
  const label = (key: keyof typeof choices, id?: string) => choices[key].find((c) => c.value === id)?.label;
  const k = t.columns, price = (n: number) => (n ? formatMoney(n, lang) : t.agenda.free);
  const f = t.fields, nowrap = "md:whitespace-nowrap", isPast = (date?: string) => !!date && date < today;
  const uses = (id: string) => events.filter((e) => [e.typeId, e.genreId, e.themeId, e.dresscodeId].includes(id)).length;
  return (
    <div>
      <Tabs label={t.pages.agenda_events} items={TABS.map((x) => ({ href: x === "event" ? "/agenda/events" : `/agenda/events?tab=${x}`, label: t.agenda.tabs[x], active: x === tab }))} />
      {tab === "event" ? (
        <RecordManager key={tab} form="event" lang={lang} t={t} can={can} addable={addable} choices={choices} newLabel={t.agenda.newRecord.event} defaults={{ guestPrice: 0, externalPrice: 0 }}
          duplicate={["date"]} repeat={{ canWeek }} openId={open} oldLabel={t.agenda.past}
          filters={[{ key: "type", label: k.type, all: t.shell.all, options: choices.types, field: "typeId" }, { key: "genre", label: k.genre, all: t.shell.all, options: choices.genres, field: "genreId" }]}
          columns={[
            { key: "date", label: k.date, field: "date", className: nowrap }, { key: "type", label: k.type, field: "typeId", className: nowrap }, { key: "genre", label: k.genre, field: "genreId", className: nowrap },
            { key: "talent", label: k.talent, field: "talentId", className: nowrap }, ...(talents ? [{ key: "country", label: k.country }, { key: "instagram", label: t.agenda.instagram }] : []), { key: "warmUp", label: f.warmUpId, field: "warmUpId", className: nowrap },
            { key: "theme", label: f.themeId, field: "themeId", className: nowrap }, { key: "dresscode", label: f.dresscodeId, field: "dresscodeId", className: nowrap }, { key: "start", label: f.startTime, field: "startTime", className: "tabular-nums" }, { key: "end", label: f.endTime, field: "endTime", className: "tabular-nums" },
            { key: "guests", label: k.guests, field: "guestPrice", className: "tabular-nums" }, { key: "visitors", label: k.visitors, field: "externalPrice", className: "tabular-nums" }, { key: "media", label: t.agenda.media },
          ]}
          rows={[...events.filter((e) => !isPast(e.date)), ...events.filter((e) => isPast(e.date)).reverse()].map(({ id, ...e }) => {
            const who = talents?.find((x) => x.id === e.talentId);
            const names = { type: label("types", e.typeId), genre: label("genres", e.genreId), talent: label("talents", e.talentId), warmUp: label("talents", e.warmUpId), theme: label("themes", e.themeId), dresscode: label("dresscodes", e.dresscodeId) };
            return {
              id, title: e.name, values: e, old: isPast(e.date), swatch: e.date && DAY_COLORS[weekdayOf(e.date) - 1], filters: { type: e.typeId, genre: e.genreId ?? "" }, find: [...Object.values(names).map((x) => x ?? ""), e.date ? formatDay(e.date, lang) : ""],
              sort: { ...names, date: e.date, country: who?.country, start: e.startTime, end: e.endTime, guests: e.guestPrice, visitors: e.externalPrice },
              cells: {
                ...names, date: e.date ? formatDay(e.date, lang) : <span className="text-muted-foreground">{t.agenda.noDate}</span>, type: names.type && <Badge>{names.type}</Badge>, country: who?.country, instagram: instagramCell(who?.instagram),
                start: e.startTime, end: e.endTime, guests: price(e.guestPrice), visitors: price(e.externalPrice), media: e.mediaUrl && outLink(e.mediaUrl, t.agenda.see),
              },
            };
          })} />
      ) : (
        <RecordManager key={tab} form={tab} lang={lang} t={t} can={can} newLabel={t.agenda.newRecord[tab]} duplicate={[]} columns={[{ key: "events", label: t.agenda.tabs.event, className: "tabular-nums" }, { key: "description", label: k.description }, { key: "notes", label: k.notes }]}
          rows={catalog.filter((c) => c.kind === tab).map((c) => ({ id: c.id, title: c.name, values: { name: c.name, description: c.description, internalNotes: c.internalNotes }, find: [c.description?.values[lang] ?? "", c.internalNotes ?? ""], sort: { events: uses(c.id) }, cells: { events: uses(c.id), description: c.description?.values[lang], notes: c.internalNotes } }))} />
      )}
    </div>
  );
}
