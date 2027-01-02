import { client } from "@/client";
import type { Id, Slot, SlotTalent } from "@/lib/data/types";
import type { Access } from "@/lib/permissions/types";
import { addDays, isDate } from "@/lib/web/booking";

/** Reglas de la semana. Fechas "YYYY-MM-DD" y horas "HH:mm" en la hora de la casa. */
export const DAY_LIMIT: Record<Slot["kind"], number> = { activity: 5, night: 3 };
export const SLOT_STATUSES = ["approved", "scheduled", "pending", "cancelled"] as const satisfies readonly Slot["status"][];

/** 1 = lunes. */
export const weekdayOf = (date: string) => ((new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;
export const weekStart = (date: string) => addDays(date, 1 - weekdayOf(date));
export const weekDates = (startsOn: string) => Array.from({ length: 7 }, (_, i) => addDays(startsOn, i));
export const isMonday = (date: string) => isDate(date) && weekdayOf(date) === 1;
/** Cuántas fechas se crean de una vez: dos días por semana durante un año. */
export const MAX_REPEAT = 110;
/** Las fechas que caen en esos días de la semana, con inicio y fin incluidos. Se detiene en cuanto pasa del límite. */
export function repeatDates(days: readonly number[], from: string, to: string): string[] {
  const dates: string[] = [];
  if (!isDate(from) || !isDate(to) || !days.some((d) => d >= 1 && d <= 7)) return dates;
  for (let d = from; d <= to && dates.length <= MAX_REPEAT; d = addDays(d, 1)) if (days.includes(weekdayOf(d))) dates.push(d);
  return dates;
}
export const weekId = (startsOn: string): Id => `w-${startsOn}`;

export function houseNow(now = new Date()) {
  const [date, time] = new Intl.DateTimeFormat("sv-SE", { timeZone: client.timeZone, dateStyle: "short", timeStyle: "short" }).format(now).split(" ");
  return { date, time };
}
export const hasStarted = (s: Pick<Slot, "date" | "startTime">, now: { date: string; time: string }) => `${s.date} ${s.startTime}` <= `${now.date} ${now.time}`;

/** DJ Manager trabaja solo con eventos nocturnos. */
export const inScope = (kind: Slot["kind"], access: Access) => access === "all" || (access === "night" && kind === "night");

/** Siempre por hora; a la misma hora, en el orden en que se agregaron. */
export const daySlots = <T extends Pick<Slot, "date" | "kind" | "order" | "startTime">>(slots: T[], date: string, kind: Slot["kind"]) =>
  slots.filter((s) => s.date === date && s.kind === kind).sort((a, b) => a.startTime.localeCompare(b.startTime) || a.order - b.order);

export const DAY_PARTS = ["morning", "afternoon", "night"] as const;
export type DayPart = (typeof DAY_PARTS)[number];
/** Manda la hora, sea actividad o evento. Lo que empieza de madrugada es parte de la noche. */
export const NIGHT_FROM = "20:00", NIGHT_UNTIL = "05:00";
export const dayPart = (s: Pick<Slot, "startTime">): DayPart => (s.startTime >= NIGHT_FROM || s.startTime < NIGHT_UNTIL ? "night" : s.startTime >= "12:00" ? "afternoon" : "morning");

const withOrder = (slots: Slot[], day: Slot[]) => {
  const order = new Map(day.map((s, i) => [s.id, i]));
  return slots.map((s) => (order.has(s.id) ? { ...s, order: order.get(s.id)! } : s));
};

/** Agrega o cambia una ficha. `null`: ese día ya está lleno. */
export function placeSlot(slots: Slot[], slot: Slot): Slot[] | null {
  const old = slots.find((s) => s.id === slot.id);
  if (old && old.date === slot.date && old.kind === slot.kind) return slots.map((s) => (s.id === slot.id ? { ...slot, order: old.order } : s));
  const rest = slots.filter((s) => s.id !== slot.id);
  const day = daySlots(rest, slot.date, slot.kind);
  if (day.length >= DAY_LIMIT[slot.kind]) return null;
  const at = day.findIndex((s) => s.startTime > slot.startTime);
  day.splice(at < 0 ? day.length : at, 0, slot);
  return withOrder([...rest, slot], day);
}

/** Copia el plan. Los resultados viven aparte y no se copian. */
export function copyWeek(slots: Slot[], from: string, to: string, newId: () => Id, now: string): Slot[] {
  const shift = (Date.parse(to) - Date.parse(from)) / 86_400_000;
  return slots.filter((s) => s.weekId === weekId(from)).map((s) => ({ ...s, id: newId(), weekId: weekId(to), date: addDays(s.date, shift), createdAt: now, updatedAt: now }));
}

/** Quitado a propósito no es lo mismo que sin tocar. */
export function talentOf(talent: SlotTalent, fromCatalog?: Id): Id | undefined {
  return talent.mode === "set" ? talent.contactId : talent.mode === "none" ? undefined : fromCatalog;
}
