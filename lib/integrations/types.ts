import type { HubLang } from "@/lib/data/types";

/** Lo que entrega cada conexión. En la fase 7 cambian los datos de ejemplo por los reales, con esta misma forma. */
export interface DateRange { from: string; to: string }
export interface Count { key: string; name: Record<HubLang, string>; count: number }
export interface WebReport { days: { date: string; sessions: number }[]; sessions: number; users: number; bookings: number; funnel: Count[]; sources: Count[]; languages: Count[]; devices: Count[]; pages: Count[] }
export interface AdsReport { days: { date: string; clicks: number }[]; spend: number; impressions: number; clicks: number; bookings: number; campaigns: { id: string; name: string; network: string; spend: number; impressions: number; clicks: number; bookings: number }[] }
export interface OrganicReport { days: { date: string; reach: number }[]; followers: number; newFollowers: number; reach: number; interactions: number; networks: { name: string; followers: number; reach: number; interactions: number }[]; posts: { id: string; date: string; network: string; text: string; reach: number; interactions: number }[] }
export interface StayReport {
  days: { date: string; occupancy: number; arrivals: number; departures: number; revenue?: number }[];
  reservations: number; nights: number; /** Lugares que se pudieron vender. */ available: number; occupancy: number; revenue?: number; adr?: number; /** Ingreso entre lugares disponibles. */ revpar?: number;
  /** Noches por reservación, días de anticipación y porcentajes sobre reservaciones. */
  stay: number; lead: number; cancelled: number; noShow: number; direct: number;
  sources: Count[]; stayLengths: Count[]; leadTimes: Count[]; countries: Count[]; byRoom: { key: string; name: Record<HubLang, string>; occupancy: number; revenue?: number }[];
}
export interface Room { id: string; name: Record<HubLang, string>; units: number; people: number; shared: boolean; priceFrom: number }
/** Reunión del calendario de una persona. */
export interface CalendarEvent { id: string; title: string; date: string; startTime: string }
export interface Promotion { id: string; name: string; discount: number; from: string; to: string; minNights: number; active: boolean }
