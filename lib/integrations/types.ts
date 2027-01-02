import type { HubLang } from "@/lib/data/types";

/** Lo que entrega cada conexión. Los datos de ejemplo y los reales tienen esta misma forma. */
export interface DateRange { from: string; to: string }
export interface Count { key: string; name: Record<HubLang, string>; count: number }
export interface WebReport { days: { date: string; sessions: number }[]; sessions: number; users: number; bookings: number; /** Qué cuenta como reserva: la compra, o llegar a la tarjeta si Cloudbeds no avisa de la compra. */ goal: "purchase" | "checkout"; funnel: Count[]; sources: Count[]; languages: Count[]; devices: Count[]; pages: Count[] }
export interface AdsReport { days: { date: string; clicks: number }[]; spend: number; /** La de la cuenta de anuncios, si la dice. */ currency?: string; impressions: number; clicks: number; bookings: number; /** Redes que Metricool no dejó leer, con lo que respondió. */ missing?: { network: string; code: number }[]; campaigns: { id: string; name: string; network: string; spend: number; impressions: number; clicks: number; bookings: number }[] }
export interface OrganicReport { days: { date: string; reach: number }[]; followers: number; newFollowers: number; reach: number; interactions: number; networks: { name: string; followers: number; reach: number; interactions: number }[]; posts: { id: string; date: string; network: string; text: string; reach: number; interactions: number }[] }
export interface StayReport {
  days: { date: string; occupancy: number; arrivals: number; departures: number; revenue?: number; /** De las noches reservadas en la web propia. */ webRevenue?: number }[];
  reservations: number; nights: number; /** Lugares que se pudieron vender. */ available: number; occupancy: number; revenue?: number; adr?: number; /** Ingreso entre lugares disponibles. */ revpar?: number;
  /** Noches por reservación, días de anticipación y porcentajes sobre reservaciones. */
  stay: number; lead: number; cancelled: number; noShow: number; /** Falta si Cloudbeds no dice qué orígenes son externos. */ direct?: number;
  /** `heard`: cómo nos conocieron, solo de quienes contestaron. */
  sources: Count[]; heard: Count[]; stayLengths: Count[]; leadTimes: Count[]; countries: Count[]; byRoom: { key: string; name: Record<HubLang, string>; occupancy: number; revenue?: number }[];
}
export interface Room { id: string; name: Record<HubLang, string>; units: number; people: number; shared: boolean; priceFrom: number }
/** Reunión del calendario de una persona. */
export interface CalendarEvent { id: string; title: string; date: string; startTime: string }
export interface Promotion { id: string; name: string; discount: number; from: string; to: string; minNights: number; active: boolean }
