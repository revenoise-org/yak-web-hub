import type { Activity, AgendaSettings, BarPromo, CatalogItem, Hours, Localized, NightEvent, Slot, SlotStatus, TalentProfile, Week } from "@/lib/data/types";
import { addDays } from "@/lib/web/booking";
import { asOneText, oneText } from "@/lib/web/localized";
import { webShows } from "./show";
import { daySlots, talentOf, weekDates, weekdayOf, weekId } from "./week";

/** Lo único que sale de la agenda al público. Se arma campo por campo: nada interno pasa por omisión. */
export interface PublicSlot {
  id: string; kind: Slot["kind"]; name: Localized; description: Localized; startTime: string; endTime: string;
  /** Tipo de evento, género, temática y dresscode. */
  details: string[]; talent?: string; guestPrice?: number; externalPrice?: number; status?: SlotStatus;
  /** La hora final sirve para saber qué ya terminó, pero no se enseña. */
  endHidden?: true;
}
export interface PublicAgenda {
  startsOn: string;
  days: { date: string; slots: PublicSlot[] }[];
  /** Días y hora de cada ficha de la web ligada a la agenda. */
  schedule: Record<string, { days: number[]; time?: string }>;
}
export interface PublicPromo { id: string; name: Localized; description: Localized; price: number; deal?: string; startTime: string; endTime: string; moreTimes?: Hours[]; days: number[]; validTo?: string }

export interface AgendaData {
  weeks: Week[]; slots: Slot[]; activities: Activity[]; events: NightEvent[]; catalog: CatalogItem[]; talents: TalentProfile[]; settings: AgendaSettings;
}

export function publicAgenda({ weeks, slots, activities, events, catalog, talents, settings }: AgendaData, today: string): PublicAgenda | null {
  const startsOn = weeks.find((w) => w.active)?.startsOn;
  if (!startsOn || addDays(startsOn, 6) < today) return null;
  const shown = slots.filter((s) => s.weekId === weekId(startsOn) && s.status !== "cancelled");
  const shows = webShows(settings);
  const itemOf = (id?: string) => catalog.find((c) => c.id === id)?.name;

  const toPublic = (s: Slot): PublicSlot[] => {
    const activity = s.kind === "activity" ? activities.find((a) => a.id === s.catalogId) : undefined;
    const event = s.kind === "night" ? events.find((e) => e.id === s.catalogId) : undefined;
    const source = activity ?? event;
    if (!source) return [];
    const who = talentOf(s.talent, source.talentId);
    const talent = talents.find((t) => t.contactId === who)?.stageName;
    return [{
      id: s.id, kind: s.kind, name: asOneText(event ? event.name : oneText(activity!.name)), description: asOneText(shows.includes("description") ? oneText(source.description) : ""), startTime: s.startTime, endTime: s.endTime,
      details: event && shows.includes("details") ? [event.typeId, event.genreId, event.themeId, event.dresscodeId].flatMap((id) => itemOf(id) ?? []).filter((d) => d !== event.name) : [],
      ...(talent && shows.includes("talent") && { talent }),
      ...(!shows.includes("endTime") && { endHidden: true as const }),
      ...(settings.showPrices && { guestPrice: s.guestPrice, externalPrice: s.externalPrice }),
      ...(settings.showStatus && { status: s.status }),
    }];
  };

  const schedule: PublicAgenda["schedule"] = {};
  for (const [kind, rows] of [["activity", activities], ["night", events]] as const) for (const { id, webItemId } of rows) {
    if (!webItemId) continue;
    const mine = shown.filter((s) => s.kind === kind && s.catalogId === id).sort((a, b) => a.date.localeCompare(b.date));
    const entry = (schedule[webItemId] ??= { days: [] });
    const times = new Set([...mine.map((s) => s.startTime), ...(entry.time ? [entry.time] : [])]);
    const hadDays = entry.days.length > 0;
    entry.days = [...new Set([...entry.days, ...mine.map((s) => weekdayOf(s.date))])].sort();
    // Con horas distintas, la hora se ve en la agenda de la semana.
    if (times.size === 1 && (!hadDays || entry.time)) entry.time = [...times][0]; else delete entry.time;
  }
  return {
    startsOn, schedule,
    days: weekDates(startsOn).map((date) => ({ date, slots: [...daySlots(shown, date, "activity"), ...daySlots(shown, date, "night")].flatMap(toPublic) })),
  };
}

/** Lo que falta por terminar, en orden. `now`: "2026-12-31 20:15"; vacío, desde el lunes. Si termina antes de lo que empieza, acaba al día siguiente. */
export function upcoming<T extends { startTime: string; endTime: string }>(days: { date: string; slots: T[] }[], now: string, count: number): (T & { date: string })[] {
  return days.flatMap(({ date, slots }) => slots.map((s) => ({ ...s, date })))
    .filter((s) => `${s.endTime <= s.startTime ? addDays(s.date, 1) : s.date} ${s.endTime}` > now)
    .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)).slice(0, count);
}

/** Con qué día abre la agenda: hoy si aún hay algo; si no, el siguiente con actividades. */
export function openingDay(days: { date: string; slots: { startTime: string; endTime: string }[] }[], now: string): string | undefined {
  const today = now.slice(0, 10), next = upcoming(days, now, 50).find((s) => s.date >= today);
  return next?.date ?? days.findLast((d) => d.slots.length)?.date;
}

export function publicPromos(promos: BarPromo[], settings: AgendaSettings, today: string): PublicPromo[] {
  if (!settings.showPromos) return [];
  return promos.filter((p) => p.active && (!p.validFrom || p.validFrom <= today) && (!p.validTo || p.validTo >= today))
    .map(({ id, name, description, price, deal, startTime, endTime, moreTimes, days, validTo }) => ({ id, name: asOneText(oneText(name)), description: asOneText(oneText(description)), price, ...(deal && { deal }), startTime, endTime, ...(moreTimes?.length && { moreTimes }), days, ...(validTo && { validTo }) }));
}
