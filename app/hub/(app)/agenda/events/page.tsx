import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/surface";
import Link from "next/link";
import { canOpenPage } from "@/lib/hub/pages";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { Tabs } from "@/components/hub/tabs";
import { houseNow, weekdayOf } from "@/lib/agenda/week";
import { getEvents } from "@/lib/data/catalogs";
import type { ActivityColor } from "@/lib/data/types";
import { formatDay, formatMoney } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("agenda_events")).title });
const TABS = ["event", "talent", "event_type", "genre", "theme", "dresscode"] as const;

/** Un color por día, para distinguir de un vistazo la noche de cada fila. */
const DAY_COLORS: ActivityColor[] = ["noche", "arena", "laguna", "noche", "arena", "atardecer", "laguna"];

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { denied, t, lang, viewer } = await openPage("agenda_events");
  if (denied) return denied;
  const wanted = (await searchParams).tab;
  const { talents, events, catalog, choices, addable, can } = await getEvents();
  const tabs = TABS.filter((x) => x !== "talent" || talents);
  const tab = tabs.find((x) => x === wanted) ?? "event";
  const today = houseNow().date;
  const label = (key: keyof typeof choices, id?: string) => choices[key].find((c) => c.value === id)?.label;
  const k = t.columns, price = (n: number) => (n ? formatMoney(n, lang) : t.agenda.free);
  const f = t.fields, nowrap = "md:whitespace-nowrap", isPast = (date?: string) => !!date && date < today;
  const out = (url: string, text: string) => <a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{text}</a>;
  const uses = (id: string) => events.filter((e) => [e.typeId, e.genreId, e.themeId, e.dresscodeId].includes(id)).length;
  /** Del enlace de Instagram solo se lee la cuenta. */
  const profile = (url?: string) => url && out(url, `@${url.replace(/[?#].*$/, "").split("/").filter(Boolean).at(-1)?.replace(/^@/, "")}`);
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-x-4">
        <Tabs label={t.pages.agenda_events} items={tabs.map((x) => ({ href: x === "event" ? "/agenda/events" : `/agenda/events?tab=${x}`, label: t.agenda.tabs[x], active: x === tab }))} />
        {tab === "talent" && canOpenPage(viewer, "contacts") && <Button asChild variant="outline" className="max-sm:mb-3"><Link href="/docs/contacts?c=talent">{t.agenda.editInContacts}</Link></Button>}
      </div>
      {tab === "event" ? (
        <RecordManager key={tab} form="event" lang={lang} t={t} can={can} addable={addable} choices={choices} newLabel={t.agenda.newRecord.event} defaults={{ guestPrice: 0, externalPrice: 0 }}
          duplicate={["date"]} oldLabel={t.agenda.past}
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
                ...names, date: e.date ? formatDay(e.date, lang) : <span className="text-muted-foreground">{t.agenda.noDate}</span>, type: names.type && <Badge>{names.type}</Badge>, country: who?.country, instagram: profile(who?.instagram),
                start: e.startTime, end: e.endTime, guests: price(e.guestPrice), visitors: price(e.externalPrice), media: e.mediaUrl && out(e.mediaUrl, t.agenda.see),
              },
            };
          })} />
      ) : tab === "talent" ? (
        <>
          <p className="mb-4 max-w-prose text-muted-foreground">{t.agenda.talentNote}</p>
          <RecordManager key={tab} form="contact" lang={lang} t={t} can={{ create: false, edit: false, delete: false }} newLabel={t.agenda.tabs.talent} talentCategories={["talent"]}
            filters={[{ key: "been", label: t.agenda.hasPlayed, all: t.shell.all, options: [{ value: "yes", label: t.records.yes }, { value: "no", label: t.records.no }] }]}
            columns={[{ key: "been", label: t.agenda.hasPlayed }, { key: "days", label: t.agenda.days, className: "tabular-nums" }, { key: "last", label: t.agenda.lastDate, className: nowrap }, { key: "next", label: t.agenda.nextDate, className: nowrap }, { key: "country", label: k.country }, { key: "instagram", label: t.agenda.instagram }, { key: "mixes", label: t.agenda.mixes }, { key: "notes", label: k.notes, className: "md:max-w-60" }]}
            rows={talents!.map((x) => {
              const before = x.dates.filter((d) => d < today), last = before.at(-1), next = x.dates.find((d) => d >= today);
              return {
                id: x.id, title: x.stageName, subtitle: x.name !== x.stageName ? x.name : undefined, values: { categoryId: "talent", firstName: x.name, stageName: x.stageName, country: x.country, instagram: x.instagram, mixesUrl: x.mixesUrl, notes: x.notes },
                filters: { been: last ? "yes" : "no" }, find: [x.country ?? "", x.notes ?? ""], sort: { been: last ? 0 : 1, days: before.length, last, next, country: x.country },
                cells: { been: <Badge tone={last ? "laguna" : "outline"}>{last ? t.records.yes : t.records.no}</Badge>, days: before.length, last: last && formatDay(last, lang), next: next && formatDay(next, lang), country: x.country, instagram: profile(x.instagram), mixes: x.mixesUrl && out(x.mixesUrl, t.agenda.see), notes: x.notes && <span className="line-clamp-2">{x.notes}</span> },
              };
            })} />
        </>
      ) : (
        <RecordManager key={tab} form={tab} lang={lang} t={t} can={can} newLabel={t.agenda.newRecord[tab]} duplicate={[]} columns={[{ key: "events", label: t.agenda.tabs.event, className: "tabular-nums" }, { key: "description", label: k.description }, { key: "notes", label: k.notes }]}
          rows={catalog.filter((c) => c.kind === tab).map((c) => ({ id: c.id, title: c.name, values: { name: c.name, description: c.description, internalNotes: c.internalNotes }, find: [c.description?.values[lang] ?? "", c.internalNotes ?? ""], sort: { events: uses(c.id) }, cells: { events: uses(c.id), description: c.description?.values[lang], notes: c.internalNotes } }))} />
      )}
    </div>
  );
}
