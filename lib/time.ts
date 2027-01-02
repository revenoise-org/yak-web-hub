import type { Hours } from "@/lib/data/types";

/** Todas las horas del sistema van en 24 horas: "HH:mm", de 00:00 a 23:59. */
export const isTime = (v: unknown): v is string => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

/** Lo que alguien escribió, ya como "HH:mm": "9" → 09:00, "1930" → 19:30, "7:30 pm" → 19:30. Lo que no es una hora regresa igual. */
export function cleanTime(value: string): string {
  const text = value.trim(), m = /^(\d{1,2})(?:\s*[:.h]?\s*(\d{2}))?\s*(?:h|hrs?)?\s*([ap]\.?\s?m\.?)?$/i.exec(text);
  if (!m) return text;
  const half = m[3]?.[0].toLowerCase(), written = Number(m[1]);
  if (half && (written < 1 || written > 12)) return text;
  const hour = half ? (written % 12) + (half === "p" ? 12 : 0) : written, out = `${String(hour).padStart(2, "0")}:${m[2] ?? "00"}`;
  return out === "24:00" ? "00:00" : isTime(out) ? out : text;
}

/** Si cae entre dos horas. El horario puede pasar de medianoche; sin horario, cualquiera vale. */
export const inHours = (time: string, from?: string, until?: string) => !from || !until || (from <= until ? time >= from && time <= until : time >= from || time <= until);
const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
/** Las horas para elegir, cada 15 minutos. Empieza en `from` o a las 06:00 y termina en la madrugada. `keep`: la que ya estaba guardada, aunque no caiga en la lista. */
export function timeOptions({ from, until, keep }: { from?: string; until?: string; keep?: string } = {}): string[] {
  const start = minutes(from && until ? from : "06:00"), all = Array.from({ length: 96 }, (_, i) => `${String(Math.floor(i / 4)).padStart(2, "0")}:${String((i % 4) * 15).padStart(2, "0")}`).filter((t) => inHours(t, from, until));
  const since = (t: string) => (minutes(t) - start + 1440) % 1440;
  return [...new Set([...all, ...(isTime(keep) ? [keep] : [])])].sort((a, b) => since(a) - since(b));
}

type WithHours = Hours & { moreTimes?: Hours[] };
/** Un día empieza a las 5: lo de la madrugada va al final de la noche anterior. */
const late = (time: string) => (time < "05:00" ? `1${time}` : `0${time}`);
/** Todos los horarios de una promo, en orden y sin repetir. */
export const hoursOf = (p: WithHours): Hours[] =>
  [{ startTime: p.startTime, endTime: p.endTime }, ...(p.moreTimes ?? [])].filter((a, i, all) => all.findIndex((b) => b.startTime === a.startTime && b.endTime === a.endTime) === i).toSorted((a, b) => late(a.startTime).localeCompare(late(b.startTime)));
export const hoursRange = (h: Hours) => `${h.startTime} – ${h.endTime}`;
/** "12:00 – 14:00 y 18:00 – 20:00", en el idioma que se pida. */
export const hoursText = (p: WithHours, locale: string) => new Intl.ListFormat(locale, { type: "conjunction" }).format(hoursOf(p).map(hoursRange));
