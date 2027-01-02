import type { HubLang } from "@/lib/data/types";
import { addDays } from "@/lib/web/booking";
import { heardName } from "@/lib/web/heard-groups";
import type { CalendarEvent, AdsReport, Count, DateRange, OrganicReport, Promotion, Room, StayReport, WebReport } from "./types";

/** Números inventados. La misma fecha siempre da el mismo número, para que los periodos se puedan comparar. */
function noise(seed: string): number {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}
const between = (seed: string, min: number, max: number) => Math.round(min + noise(seed) * (max - min));
const datesOf = ({ from, to }: DateRange) => { const out = []; for (let d = from; d <= to; d = addDays(d, 1)) out.push(d); return out; };
const sum = (n: number[]) => n.reduce((a, b) => a + b, 0);
const weekend = (date: string) => [0, 5, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay());
const both = (es: string, en: string): Record<HubLang, string> => ({ es, en });
const share = (total: number, rows: [string, Record<HubLang, string>, number][]): Count[] => rows.map(([key, name, part]) => ({ key, name, count: Math.round(total * part) }));

export function webReport(range: DateRange): WebReport {
  const days = datesOf(range).map((date) => ({ date, sessions: between(`w${date}`, 140, 260) + (weekend(date) ? 45 : 0) }));
  const sessions = sum(days.map((d) => d.sessions)), bookings = Math.round(sessions * 0.021);
  return {
    days, sessions, users: Math.round(sessions * 0.81), bookings, goal: "purchase",
    funnel: [...share(sessions, [["visit", both("Visitas", "Visits"), 1], ["rooms", both("Vieron habitaciones", "Viewed rooms"), 0.46], ["search", both("Buscaron fechas", "Searched dates"), 0.17], ["begin_checkout", both("Empezaron a reservar", "Started booking"), 0.062]]), { key: "purchase", name: both("Reservaron", "Booked"), count: bookings }],
    sources: share(sessions, [["search", both("Buscadores", "Search engines"), 0.41], ["social", both("Redes sociales", "Social media"), 0.27], ["direct", both("Directo", "Direct"), 0.19], ["ads", both("Anuncios", "Ads"), 0.09], ["other", both("Otros sitios", "Other sites"), 0.04]]),
    languages: share(sessions, [["en", both("Inglés", "English"), 0.44], ["es", both("Español", "Spanish"), 0.31], ["fr", both("Francés", "French"), 0.09], ["de", both("Alemán", "German"), 0.07], ["it", both("Italiano", "Italian"), 0.04], ["nl", both("Neerlandés", "Dutch"), 0.03], ["pt", both("Portugués", "Portuguese"), 0.02]]),
    devices: share(sessions, [["mobile", both("Celular", "Phone"), 0.72], ["desktop", both("Computadora", "Computer"), 0.23], ["tablet", both("Tableta", "Tablet"), 0.05]]),
    pages: share(sessions * 2.4, [["home", both("Inicio", "Home"), 0.34], ["rooms", both("Habitaciones", "Rooms"), 0.27], ["activities", both("Actividades", "Activities"), 0.14], ["tours", both("Tours", "Tours"), 0.11], ["restaurant", both("Restaurante", "Restaurant"), 0.08], ["faq", both("Preguntas", "FAQ"), 0.06]]),
  };
}

export function adsReport(range: DateRange): AdsReport {
  const dates = datesOf(range);
  const campaigns = [["a1", "Reserva directa", "Meta", 1], ["a2", "Fin de año en la laguna", "Meta", 0.7], ["a3", "Noches de fiesta", "TikTok", 0.4]].map(([id, name, network, weight]) => {
    const clicks = sum(dates.map((d) => Math.round(between(`${id}${d}`, 40, 90) * (weight as number))));
    return { id: id as string, name: name as string, network: network as string, clicks, impressions: Math.round(clicks * (38 + noise(id as string) * 20)), spend: Math.round(clicks * (3.2 + noise(`${id}s`) * 2)), bookings: Math.round(clicks * 0.013) };
  });
  const total = (k: "spend" | "impressions" | "clicks" | "bookings") => sum(campaigns.map((c) => c[k]));
  return { campaigns, spend: total("spend"), impressions: total("impressions"), clicks: total("clicks"), bookings: total("bookings"), days: dates.map((date) => ({ date, clicks: sum([["a1", 1], ["a2", 0.7], ["a3", 0.4]].map(([id, w]) => Math.round(between(`${id}${date}`, 40, 90) * (w as number)))) })) };
}

export function organicReport(range: DateRange): OrganicReport {
  const dates = datesOf(range);
  const days = dates.map((date) => ({ date, reach: between(`o${date}`, 1800, 4200) }));
  const reach = sum(days.map((d) => d.reach)), interactions = Math.round(reach * 0.052), newFollowers = sum(dates.map((d) => between(`f${d}`, 4, 19)));
  const network = (name: string, part: number, followers: number) => ({ name, followers, reach: Math.round(reach * part), interactions: Math.round(interactions * part) });
  const texts = ["Amanecer en el muelle", "Así se vive una Party Night", "Yoga frente a la laguna", "Lo nuevo del menú", "Tu cama con vista"];
  return {
    days, reach, interactions, newFollowers, followers: 18420, networks: [network("Instagram", 0.62, 12900), network("TikTok", 0.27, 3780), network("Facebook", 0.11, 1740)],
    posts: texts.map((text, i) => ({ id: `s${i}`, date: dates[Math.max(0, dates.length - 1 - i * 2)], network: i % 2 ? "TikTok" : "Instagram", text, reach: between(`p${i}${range.to}`, 1500, 9000) })).map((p) => ({ ...p, interactions: Math.round(p.reach * 0.06) })).sort((a, b) => b.reach - a.reach),
  };
}

export const rooms: Room[] = [
  { id: "mixed", name: both("Compartida mixta", "Mixed dorm"), units: 24, people: 1, shared: true, priceFrom: 380 },
  { id: "female", name: both("Compartida femenina", "Female dorm"), units: 8, people: 1, shared: true, priceFrom: 420 },
  { id: "private", name: both("Privada con vista a la laguna", "Private with lagoon view"), units: 6, people: 2, shared: false, priceFrom: 1650 },
  { id: "suite", name: both("Suite Laguna", "Lagoon Suite"), units: 1, people: 2, shared: false, priceFrom: 2600 },
];
/** Lugares libres esa noche. */
export const freeOn = (room: Room, date: string) => Math.min(room.units, Math.floor(noise(`${room.id}${date}`) * room.units * (weekend(date) ? 0.35 : 0.6)));

export function stayReport(range: DateRange): StayReport {
  const units = sum(rooms.map((r) => r.units));
  let nights = 0, revenue = 0;
  const soldBy = rooms.map(() => 0);
  const days = datesOf(range).map((date) => {
    const sold = rooms.map((r) => r.units - freeOn(r, date));
    nights += sum(sold);
    sold.forEach((n, i) => { soldBy[i] += n; });
    const income = sum(sold.map((n, i) => n * rooms[i].priceFrom));
    revenue += income;
    return { date, occupancy: Math.round((100 * sum(sold)) / units), revenue: income, webRevenue: Math.round(income * 0.34), arrivals: between(`in${date}`, 6, 13), departures: between(`out${date}`, 6, 13) };
  });
  const stay = Math.round(10 * (2.4 + noise(`stay${range.to}`) * 0.7)) / 10, reservations = Math.round(nights / stay), available = units * days.length;
  return {
    days, nights, reservations, revenue, adr: Math.round(revenue / nights), occupancy: Math.round((100 * nights) / available), available, revpar: Math.round(revenue / available),
    stay, lead: between(`lead${range.to}`, 12, 21), cancelled: between(`can${range.to}`, 6, 13), noShow: between(`ns${range.to}`, 1, 4), direct: 43,
    byRoom: rooms.map((r, i) => ({ key: r.id, name: r.name, occupancy: Math.round((100 * soldBy[i]) / (r.units * days.length)), revenue: soldBy[i] * r.priceFrom })),
    stayLengths: share(reservations, [["1", both("1 noche", "1 night"), 0.24], ["2", both("2 noches", "2 nights"), 0.33], ["3", both("3 noches", "3 nights"), 0.21], ["4", both("4 a 6 noches", "4 to 6 nights"), 0.16], ["7", both("7 o más", "7 or more"), 0.06]]),
    leadTimes: share(reservations, [["0", both("El mismo día", "Same day"), 0.13], ["1", both("1 a 7 días", "1 to 7 days"), 0.31], ["8", both("8 a 30 días", "8 to 30 days"), 0.34], ["31", both("Más de 30 días", "Over 30 days"), 0.22]]),
    countries: share(reservations, [["mx", both("México", "Mexico"), 0.29], ["de", both("Alemania", "Germany"), 0.14], ["fr", both("Francia", "France"), 0.13], ["us", both("Estados Unidos", "United States"), 0.12], ["nl", both("Países Bajos", "Netherlands"), 0.09], ["gb", both("Reino Unido", "United Kingdom"), 0.08], ["other", both("Otros", "Other"), 0.15]]),
    heard: share(reservations, [["instagram", 0.24], ["friend", 0.17], ["google", 0.13], ["ota", 0.08], ["tiktok", 0.06], ["ai", 0.03], ["facebook", 0.02]].map(([key, part]) => [key as string, heardName(key as string), part as number])),
    sources: share(reservations, [["direct", both("Web propia", "Own website"), 0.34], ["booking", both("Booking.com", "Booking.com"), 0.31], ["hostelworld", both("Hostelworld", "Hostelworld"), 0.26], ["walkin", both("En recepción", "Walk-in"), 0.09]]),
  };
}

export const promotions: Promotion[] = [
  { id: "p1", name: "Quédate 4 noches", discount: 10, from: "2026-11-01", to: "2027-03-31", minNights: 4, active: true },
  { id: "p2", name: "Reserva directa", discount: 5, from: "2026-01-01", to: "2027-12-31", minNights: 1, active: true },
  { id: "p3", name: "Temporada tranquila", discount: 15, from: "2026-09-01", to: "2026-10-31", minNights: 2, active: false },
];

/** Una junta semanal los lunes y otras sueltas. El id sale de la fecha, así que la minuta conserva su enlace. */
export function calendarEvents(today: string): CalendarEvent[] {
  return Array.from({ length: 29 }, (_, i) => addDays(today, i - 14)).flatMap((date): CalendarEvent[] => {
    const day = new Date(`${date}T00:00:00Z`).getUTCDay();
    return day === 1 ? [{ id: `cal-${date}`, title: "Junta semanal de operación", date, startTime: "10:00" }] : day === 4 ? [{ id: `cal-${date}`, title: "Revisión de redes y web", date, startTime: "16:00" }] : [];
  });
}
