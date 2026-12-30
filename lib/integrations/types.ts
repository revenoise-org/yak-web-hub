import type { HubLang } from "@/lib/data/types";

/** Lo que entrega cada conexión. En la fase 7 cambian los datos de ejemplo por los reales, con esta misma forma. */
export interface DateRange { from: string; to: string }
export interface Count { key: string; name: Record<HubLang, string>; count: number }
export interface WebReport { days: { date: string; sessions: number }[]; sessions: number; users: number; bookings: number; funnel: Count[]; sources: Count[]; languages: Count[] }
export interface AdsReport { days: { date: string; clicks: number }[]; spend: number; impressions: number; clicks: number; bookings: number; campaigns: { id: string; name: string; network: string; spend: number; impressions: number; clicks: number; bookings: number }[] }
export interface OrganicReport { days: { date: string; reach: number }[]; followers: number; newFollowers: number; reach: number; interactions: number; networks: { name: string; followers: number; reach: number; interactions: number }[]; posts: { id: string; date: string; network: string; text: string; reach: number; interactions: number }[] }
export interface StayReport { days: { date: string; occupancy: number }[]; reservations: number; nights: number; occupancy: number; revenue?: number; adr?: number; sources: Count[] }
export interface Room { id: string; name: Record<HubLang, string>; units: number; people: number; shared: boolean; priceFrom: number }
export interface Promotion { id: string; name: string; discount: number; from: string; to: string; minNights: number; active: boolean }
