import { client } from "@/client";

export interface BookingRange { checkIn: string; checkOut: string }

export const isDate = (v: string | null | undefined): v is string => {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};

export function bookingRange(checkIn: string | null | undefined, checkOut: string | null | undefined, today: string): BookingRange | null {
  return isDate(checkIn) && isDate(checkOut) && checkIn >= today && checkOut > checkIn ? { checkIn, checkOut } : null;
}

/** Cloudbeds lee las fechas, las personas y el tipo de cuarto (su código corto) después del "#". */
export function bookingUrl(base: string, range: BookingRange | null, more: { adults?: number; children?: number; code?: string } = {}): string {
  if (!range) return base;
  const { adults, children, code } = more;
  return `${base}#${new URLSearchParams({ checkin: range.checkIn, checkout: range.checkOut, ...(adults && { adults: String(adults) }), ...(children && { kids: String(children) }), ...(code && { room_type: code }) })}`;
}

/** La clave de la casa en Cloudbeds, al final de su enlace de reservas. Sin ella no hay último paso en nuestro sitio. */
export const propertyCode = (url: string) => /^https:\/\/hotels\.cloudbeds\.com\/(?:[a-z-]+\/)?reservation\/([A-Za-z0-9]{4,10})\/?$/.exec(url)?.[1];

/** El último paso en nuestro sitio. El motor de Cloudbeds lee estos mismos nombres en la dirección de la página. */
export function checkoutUrl(base: string, range: BookingRange, more: { adults: number; children: number; code?: string; plan?: string }): string {
  const { adults, children, code, plan } = more;
  // El ";" separa varias tarifas: un nombre que lo trae no se puede mandar.
  return `${base}?${new URLSearchParams({ checkin: range.checkIn, checkout: range.checkOut, adults: String(adults), kids: String(children), ...(code && { room_type: code }), ...(plan && !plan.includes(";") && { rate_plan: plan }) })}`;
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Hoy en la casa, sin importar dónde esté la persona o el servidor. */
export function houseToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: client.timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Mismo día de otro mes; si ese mes es más corto, su último día. */
export function addMonths(date: string, months: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const last = new Date(Date.UTC(y, m + months, 0));
  return `${last.toISOString().slice(0, 8)}${String(Math.min(d, last.getUTCDate())).padStart(2, "0")}`;
}

/** Días de un mes en semanas que empiezan en lunes; `null` son los huecos antes del día 1. */
export function monthGrid(first: string): (string | null)[] {
  const start = new Date(`${first}T00:00:00Z`);
  const days = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate();
  return [...Array<null>((start.getUTCDay() + 6) % 7).fill(null), ...Array.from({ length: days }, (_, i) => addDays(first, i))];
}
