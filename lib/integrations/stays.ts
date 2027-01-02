import type { HubLang } from "@/lib/data/types";
import { addDays, isDate } from "@/lib/web/booking";
import { heardKey, heardName, sameField } from "@/lib/web/heard-groups";
import type { Count, DateRange, StayReport } from "./types";

/** Una reservación sin nada que diga de quién es: ni nombre, ni correo, ni número. Es lo único que se guarda en memoria. */
export interface Stay { in: string; out: string; made?: string; status: string; country?: string; source: string; direct?: boolean; heard?: string; rooms: { type: string; nights: [string, number][] }[] }
export interface RoomUnits { id: string; name: string; units: number }

type Raw = Record<string, unknown>;
const text = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : "");
const rows = (v: unknown): Raw[] => (Array.isArray(v) ? v.filter((x): x is Raw => !!x && typeof x === "object") : []);
const day = (v: unknown) => { const d = text(v).slice(0, 10); return isDate(d) ? d : undefined; };
const both = (es: string, en = es): Record<HubLang, string> => ({ es, en });

/** Toma de Cloudbeds solo lo que se cuenta. */
export function readStay(r: Raw, field: string, thirdParty: Map<string, boolean>): Stay | null {
  const from = day(r.reservationCheckIn), to = day(r.reservationCheckOut), source = (r.source ?? {}) as Raw;
  if (!from || !to) return null;
  const country = text(r.guestCountry).toUpperCase(), third = thirdParty.get(text(source.sourceID)), made = day(r.dateCreated);
  const heard = field ? heardKey(rows(r.customFields).filter((f) => sameField(text(f.shortcode), field)).map((f) => text(f.customFieldValue)).join(" ")) : undefined;
  return {
    in: from, out: to, status: text(r.status), source: text(r.sourceName || source.name).replace(/\s*\(.*\)\s*$/, "").slice(0, 60), ...(made && { made }), ...(/^[A-Z]{2}$/.test(country) && { country }), ...(third !== undefined && { direct: !third }), ...(heard && { heard }),
    rooms: rows(r.rooms).filter((x) => !/^cancel/.test(text(x.roomStatus))).map((x) => {
      const rates = Object.entries((x.detailedRoomRates ?? {}) as Raw).flatMap(([d, n]): [string, number][] => (isDate(d) && Number.isFinite(Number(n)) ? [[d, Number(n)]] : []));
      const nights: [string, number][] = [];
      if (!rates.length) for (let d = day(x.roomCheckIn) ?? from; d < (day(x.roomCheckOut) ?? to) && nights.length < 366; d = addDays(d, 1)) nights.push([d, 0]);
      return { type: text(x.roomTypeID), nights: rates.length ? rates : nights };
    }),
  };
}

const OUT = ["canceled", "cancelled", "no_show"];
const gap = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const SOURCES: [RegExp, Record<HubLang, string>][] = [[/web ?site|booking engine|sitio web/i, both("Web propia", "Own website")], [/walk/i, both("En recepción", "Walk-in")], [/^(phone|tel[eé]fono)/i, both("Teléfono", "Phone")], [/^(e-?mail|correo)/i, both("Correo", "Email")]];
const isWeb = (s: string) => SOURCES[0][0].test(s);
const sourceName = (s: string) => SOURCES.find(([is]) => is.test(s))?.[1] ?? both(s || "Sin origen", s || "No source");
const regions = { es: new Intl.DisplayNames(["es-MX"], { type: "region" }), en: new Intl.DisplayNames(["en-US"], { type: "region" }) };
const country = (code: string) => both(regions.es.of(code) ?? code, regions.en.of(code) ?? code);

/** De mayor a menor; lo que pasa del máximo se junta en "Otros". */
function tally(list: Stay[], of: (s: Stay) => { key: string; name: Record<HubLang, string> } | undefined, max = 12): Count[] {
  const found = new Map<string, Count>();
  for (const s of list) { const g = of(s); if (g) found.set(g.key, { ...g, count: (found.get(g.key)?.count ?? 0) + 1 }); }
  const all = [...found.values()].sort((a, b) => b.count - a.count), rest = all.slice(max);
  return rest.length ? [...all.slice(0, max), { key: "_rest", name: both("Otros", "Other"), count: rest.reduce((n, r) => n + r.count, 0) }] : all;
}
const steps = (list: Stay[], value: (s: Stay) => number | undefined, groups: [string, Record<HubLang, string>, number, number][]): Count[] =>
  groups.map(([key, name, min, max]) => ({ key, name, count: list.filter((s) => { const v = value(s); return v !== undefined && v >= min && v <= max; }).length }));

/** Ocupación e ingresos salen de las noches del periodo. Lo demás, de quienes llegan en el periodo. */
export function stayReportOf(stays: Stay[], rooms: RoomUnits[], { from, to }: DateRange): StayReport {
  const inside = (d: string) => d >= from && d <= to, units = rooms.reduce((n, r) => n + r.units, 0);
  const real = stays.filter((s) => !OUT.includes(s.status)), due = stays.filter((s) => inside(s.in)), came = real.filter((s) => inside(s.in));
  const sold = new Map<string, { nights: number; revenue: number; web: number }>(), byRoom = new Map(rooms.map((r) => [r.id, { nights: 0, revenue: 0 }]));
  for (const s of real) for (const r of s.rooms) for (const [d, rate] of r.nights) {
    if (!inside(d)) continue;
    const a = sold.get(d) ?? { nights: 0, revenue: 0, web: 0 }, b = byRoom.get(r.type);
    if (isWeb(s.source)) a.web += rate;
    a.nights++; a.revenue += rate; sold.set(d, a);
    if (b) { b.nights++; b.revenue += rate; }
  }
  const days: StayReport["days"] = [], part = (n: number, of: number) => (of ? Math.min(100, Math.round((100 * n) / of)) : 0), mean = (n: number[]) => (n.length ? n.reduce((a, b) => a + b, 0) / n.length : 0);
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const x = sold.get(d);
    days.push({ date: d, occupancy: part(x?.nights ?? 0, units), revenue: Math.round(x?.revenue ?? 0), webRevenue: Math.round(x?.web ?? 0), arrivals: came.filter((s) => s.in === d).length, departures: real.filter((s) => s.out === d).length });
  }
  const nights = [...sold.values()].reduce((n, x) => n + x.nights, 0), revenue = Math.round([...sold.values()].reduce((n, x) => n + x.revenue, 0)), available = units * days.length;
  const length = (s: Stay) => gap(s.in, s.out), lead = (s: Stay) => (s.made ? Math.max(0, gap(s.made, s.in)) : undefined), known = came.filter((s) => s.direct !== undefined);
  return {
    days, nights, revenue, available, reservations: came.length, occupancy: part(nights, available), adr: nights ? Math.round(revenue / nights) : 0, revpar: available ? Math.round(revenue / available) : 0,
    stay: Math.round(10 * mean(came.map(length))) / 10, lead: Math.round(mean(came.flatMap((s) => lead(s) ?? []))), cancelled: part(due.filter((s) => /^cancel/.test(s.status)).length, due.length), noShow: part(due.filter((s) => s.status === "no_show").length, due.length),
    ...(known.length > 0 && { direct: part(known.filter((s) => s.direct).length, known.length) }),
    byRoom: rooms.map((r) => { const x = byRoom.get(r.id)!; return { key: r.id, name: both(r.name), occupancy: part(x.nights, r.units * days.length), revenue: Math.round(x.revenue) }; }),
    sources: tally(came, (s) => { const name = sourceName(s.source); return { key: name.en.toLowerCase(), name }; }), heard: tally(came, (s) => (s.heard ? { key: s.heard, name: heardName(s.heard) } : undefined)),
    countries: tally(came, (s) => (s.country ? { key: s.country.toLowerCase(), name: country(s.country) } : undefined)),
    stayLengths: steps(came, length, [["1", both("1 noche", "1 night"), 0, 1], ["2", both("2 noches", "2 nights"), 2, 2], ["3", both("3 noches", "3 nights"), 3, 3], ["4", both("4 a 6 noches", "4 to 6 nights"), 4, 6], ["7", both("7 o más", "7 or more"), 7, Infinity]]),
    leadTimes: steps(came, lead, [["0", both("El mismo día", "Same day"), 0, 0], ["1", both("1 a 7 días", "1 to 7 days"), 1, 7], ["8", both("8 a 30 días", "8 to 30 days"), 8, 30], ["31", both("Más de 30 días", "Over 30 days"), 31, Infinity]]),
  };
}
