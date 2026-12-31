import type { TableReservation } from "@/lib/data/types";

export type TableField = "name" | "contact" | "date" | "time" | "people";
export type TableData = Pick<TableReservation, "name" | "phone" | "email" | "date" | "time" | "people" | "notes">;

/** Revisa el formulario del restaurante. `today` va en la hora de la casa. */
export function readTableForm(form: FormData, today: string): { data?: TableData; errors?: TableField[] } {
  const get = (key: string, max: number) => String(form.get(key) ?? "").trim().slice(0, max);
  const name = get("name", 100), phone = get("phone", 30), email = get("email", 200), notes = get("notes", 1000);
  const date = get("date", 10), time = get("time", 5), people = Number(get("people", 5));
  const validPhone = phone.replace(/\D/g, "").length >= 7 && /^[\d\s()+.-]+$/.test(phone);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const errors: TableField[] = [];
  if (!name) errors.push("name");
  if ((!phone && !email) || (phone && !validPhone) || (email && !validEmail)) errors.push("contact");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || date < today) errors.push("date");
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.push("time");
  if (!Number.isInteger(people) || people < 1 || people > 40) errors.push("people");
  if (errors.length) return { errors };
  return { data: { name, ...(phone && { phone }), ...(email && { email }), date, time, people, ...(notes && { notes }) } };
}
