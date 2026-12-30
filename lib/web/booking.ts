export interface BookingRange { checkIn: string; checkOut: string }

export const isDate = (v: string | null | undefined): v is string => {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
};

export function bookingRange(checkIn: string | null | undefined, checkOut: string | null | undefined, today: string): BookingRange | null {
  return isDate(checkIn) && isDate(checkOut) && checkIn >= today && checkOut > checkIn ? { checkIn, checkOut } : null;
}

export function bookingUrl(base: string, range: BookingRange | null): string {
  return range ? `${base}#checkin=${range.checkIn}&checkout=${range.checkOut}` : base;
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Hoy en Bacalar, sin importar dónde esté la persona o el servidor. */
export function todayInCancun(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Cancun", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
