import type { TableReservation, WebBlock } from "@/lib/data/types";
import { cleanPhone, isPhone } from "@/lib/phone";
import { cleanTime, isTime } from "@/lib/time";
import { isEmail } from "./social";

/** `day`: la fecha es válida, pero ese día no se reciben reservaciones. */
export type TableField = "name" | "contact" | "date" | "day" | "time" | "people";
export type TableData = Pick<TableReservation, "name" | "phone" | "email" | "date" | "time" | "people" | "notes">;
/** Lo que se elige en Configuración de la web. 1 = lunes. Sin horario, acepta cualquier hora. */
export interface TableRules { from: string; until: string; max: number; days: number[] }

export const MAX_PEOPLE = 40, WEEK = [1, 2, 3, 4, 5, 6, 7];
export function tableRules(block?: Pick<WebBlock, "facts" | "features">): TableRules {
  const { fromTime = "", untilTime = "", maxPeople } = block?.facts ?? {}, both = !!fromTime && !!untilTime;
  const days = WEEK.filter((d) => block?.features?.includes(String(d)));
  return { from: both ? fromTime : "", until: both ? untilTime : "", max: Number(maxPeople) || MAX_PEOPLE, days: days.length ? days : WEEK };
}
/** El horario puede pasar de medianoche. */
const inHours = (time: string, { from, until }: TableRules) => !from || (from <= until ? time >= from && time <= until : time >= from || time <= until);

/** Revisa el formulario del restaurante. `today` va en la hora de la casa. */
export function readTableForm(form: FormData, today: string, rules: TableRules = tableRules()): { data?: TableData; errors?: TableField[] } {
  const get = (key: string, max: number) => String(form.get(key) ?? "").trim().slice(0, max);
  const name = get("name", 100), phone = cleanPhone(get("phone", 30)), email = get("email", 200), notes = get("notes", 1000);
  const date = get("date", 10), time = cleanTime(get("time", 10)), people = Number(get("people", 5));
  const validPhone = isPhone(phone), validEmail = isEmail(email);

  const errors: TableField[] = [];
  if (!name) errors.push("name");
  if ((!phone && !email) || (phone && !validPhone) || (email && !validEmail)) errors.push("contact");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || date < today) errors.push("date");
  else if (!rules.days.includes(new Date(date).getUTCDay() || 7)) errors.push("day");
  if (!isTime(time) || !inHours(time, rules)) errors.push("time");
  if (!Number.isInteger(people) || people < 1 || people > rules.max) errors.push("people");
  if (errors.length) return { errors };
  return { data: { name, ...(phone && { phone }), ...(email && { email }), date, time, people, ...(notes && { notes }) } };
}
