/**
 * Modelo de datos completo. Cada tipo será una tabla en Supabase (fase 8).
 * Lo sensible va en su propia tabla (BankDetails, SlotResult) para que el permiso se aplique por tabla.
 * Fechas: "YYYY-MM-DD" y horas "HH:mm", siempre en America/Cancun. Importes en MXN.
 */
import type { LevelId, Overrides } from "@/lib/permissions/types";

export type Id = string;
export type HubLang = "es" | "en";
export type WebLang = "en" | "es" | "fr" | "de" | "nl" | "pt" | "it";
export type Theme = "light" | "dark";
interface Timestamps { createdAt: string; updatedAt: string }

// Personas
export interface User { id: Id; firstName: string; lastName: string; email: string; levelId: LevelId; overrides?: Overrides; active: boolean }
export interface Preference { userId: Id; lang: HubLang; theme: Theme }
export interface Invitation extends Timestamps { id: Id; email: string; levelId: LevelId; expiresAt: string; acceptedAt?: string }

// Contactos (talento y proveedores son la misma base)
export interface ContactCategory { id: Id; name: Record<HubLang, string>; kind: "supplier" | "team" | "talent" | "other" }
export interface Contact extends Timestamps { id: Id; categoryId: Id; firstName: string; lastName: string; phone?: string; email?: string; notes?: string }
export interface TalentProfile { contactId: Id; stageName: string; country?: string; instagram?: string; mixesUrl?: string; hasPlayedAtYak: boolean }
/** Cifrado en la fase 8. Nunca guarda números de tarjeta. */
export interface BankDetails { contactId: Id; bank?: string; account?: string; clabe?: string }

// Agenda
export type SlotStatus = "approved" | "scheduled" | "pending" | "cancelled";
/** `startsOn` siempre es lunes. Solo una semana está activa. */
export interface Week { id: Id; startsOn: string; active: boolean }
/** `inherit`: toma el talento del catálogo. `none`: se quitó a propósito y no se vuelve a asignar. */
export type SlotTalent = { mode: "inherit" } | { mode: "none" } | { mode: "set"; contactId: Id };
export interface Slot extends Timestamps {
  id: Id; weekId: Id; date: string; order: number; kind: "activity" | "night"; catalogId: Id;
  startTime: string; endTime: string; guestPrice: number; externalPrice: number;
  status: SlotStatus; talent: SlotTalent; internalNotes?: string;
}
export interface SlotResult { slotId: Id; guestPax: number; externalPax: number; revenue: number; evidenceUrl?: string }
export interface Activity { id: Id; name: Localized; description: Localized; startTime: string; endTime: string; guestPrice: number; externalPrice: number; talentId?: Id; color: string; internalNotes?: string }
export interface NightEvent { id: Id; date?: string; typeId: Id; name: string; genreId?: Id; talentId?: Id; warmUpId?: Id; themeId?: Id; dresscodeId?: Id; startTime: string; endTime: string; guestPrice: number; externalPrice: number; description: Localized; mediaUrl?: string; internalNotes?: string }
export interface CatalogItem { id: Id; kind: "genre" | "event_type" | "theme" | "dresscode"; name: string; description?: Localized; internalNotes?: string }
export interface BarPromo { id: Id; name: Localized; description: Localized; price: number; startTime: string; endTime: string; days: number[]; validFrom?: string; validTo?: string; internalTerms?: string; active: boolean }
export interface WeekGoal { weekId: Id; revenue?: number; pax?: number; guestPax?: number; externalPax?: number; minVolunteers?: number; byCatalogId: Record<Id, { revenue?: number; pax?: number }> }
export interface VolunteerCount { weekId: Id; actual: number }

// Web
/** Texto en los 7 idiomas. `pending` marca los que faltan de traducir. */
export interface Localized { values: Partial<Record<WebLang, string>>; pending?: WebLang[] }
export interface WebBlock { id: Id; type: string; visible: boolean; order: number; texts: Record<string, Localized>; mediaIds: Id[]; links: Record<string, string> }
export interface WebPage { slug: string; seoTitle: Localized; seoDescription: Localized; blocks: WebBlock[] }
export interface WebVersion { id: Id; slug: string; state: "draft" | "published" | "archived"; page: WebPage; authorId: Id; createdAt: string }
export interface MediaFile { id: Id; url: string; kind: "image" | "video"; width: number; height: number; alt: Localized }
export interface Room { id: Id; name: Localized; description: Localized; capacity: number; mediaIds: Id[]; confirmed: boolean }
export interface Tour { id: Id; name: Localized; description: Localized; price?: number; confirmed: boolean }
/** Una reseña de ejemplo nunca se publica. */
export interface Review { id: Id; author: string; text: string; source: string; sourceUrl?: string; example: boolean }
export interface Faq { id: Id; question: Localized; answer: Localized; order: number }
export interface MenuItem { id: Id; category: Localized; name: Localized; description: Localized; price?: number; order: number }

// Solicitudes
export type RequestStatus = "new" | "in_review" | "in_progress" | "done" | "rejected";
export interface ChangeRequest extends Timestamps { id: Id; title: string; description: string; status: RequestStatus; authorId: Id; attachmentUrls: string[] }
export interface RequestComment { id: Id; requestId: Id; authorId: Id; text: string; createdAt: string }
export interface TableReservation extends Timestamps { id: Id; name: string; phone?: string; email?: string; date: string; time: string; people: number; status: "pending" | "confirmed" | "cancelled"; notes?: string }

// Comunicación
export interface WallPost { id: Id; authorId: Id; text: string; createdAt: string }
export interface WallComment { id: Id; postId: Id; authorId: Id; text: string; createdAt: string }
export interface Notification { id: Id; userId: Id; text: Record<HubLang, string>; path: string; readAt?: string; createdAt: string }
export interface Meeting { id: Id; title: string; startsAt: string; attendeeIds: Id[]; topics: string[]; notes: string; agreements: string[]; calendarEventId?: string }
export interface UsefulLink { id: Id; category: string; title: string; url: string }

// Sistema
export type Provider = "cloudbeds" | "metricool" | "ga4" | "claude" | "google_calendar";
/** Al navegador solo llegan los últimos 4 caracteres de una llave. */
export interface ApiKeyInfo { id: Id; provider: Provider; ownerId?: Id; last4: string; updatedAt: string }
export interface IntegrationStatus { provider: Provider; state: "sample" | "ok" | "error"; lastCallAt?: string; latencyMs?: number; lastError?: string }
export interface AuditEntry { id: Id; userId: Id; action: string; target: string; createdAt: string }

// Home (sale de Cloudbeds y de la agenda)
export interface HomeData {
  operation: { arrivals: number; departures: number; occupancy: number };
  income: { month: number; previousMonth: number };
  events: { id: Id; name: Record<HubLang, string>; daysFromToday: number; startTime: string; kind: "activity" | "night" }[];
}
