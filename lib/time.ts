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

type WithHours = Hours & { moreTimes?: Hours[] };
/** Un día empieza a las 5: lo de la madrugada va al final de la noche anterior. */
const late = (time: string) => (time < "05:00" ? `1${time}` : `0${time}`);
/** Todos los horarios de una promo, en orden y sin repetir. */
export const hoursOf = (p: WithHours): Hours[] =>
  [{ startTime: p.startTime, endTime: p.endTime }, ...(p.moreTimes ?? [])].filter((a, i, all) => all.findIndex((b) => b.startTime === a.startTime && b.endTime === a.endTime) === i).toSorted((a, b) => late(a.startTime).localeCompare(late(b.startTime)));
export const hoursRange = (h: Hours) => `${h.startTime} – ${h.endTime}`;
/** "12:00 – 14:00 y 18:00 – 20:00", en el idioma que se pida. */
export const hoursText = (p: WithHours, locale: string) => new Intl.ListFormat(locale, { type: "conjunction" }).format(hoursOf(p).map(hoursRange));
