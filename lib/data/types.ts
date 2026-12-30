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
export interface Preference { userId: Id; lang: HubLang; theme: Theme; /** Pantallas marcadas con estrella en el menú. */ favorites?: string[] }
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
export type ActivityColor = "laguna" | "arena" | "atardecer" | "agua" | "noche";
/** Lo que ve el público de la agenda. Es un solo registro. */
export interface AgendaSettings { id: "public"; showPrices: boolean; showStatus: boolean; showPromos: boolean }
export interface SlotResult { slotId: Id; guestPax: number; externalPax: number; revenue: number; evidenceUrl?: string }
export interface Activity { id: Id; name: Localized; description: Localized; startTime: string; endTime: string; guestPrice: number; externalPrice: number; talentId?: Id; color: ActivityColor; /** Ficha de la web que toma de aquí sus días y su hora. */ webItemId?: string; internalNotes?: string }
export interface NightEvent { id: Id; date?: string; typeId: Id; name: string; genreId?: Id; talentId?: Id; warmUpId?: Id; themeId?: Id; dresscodeId?: Id; startTime: string; endTime: string; guestPrice: number; externalPrice: number; description: Localized; mediaUrl?: string; webItemId?: string; internalNotes?: string }
export interface CatalogItem { id: Id; kind: "genre" | "event_type" | "theme" | "dresscode"; name: string; description?: Localized; internalNotes?: string }
export interface BarPromo { id: Id; name: Localized; description: Localized; price: number; startTime: string; endTime: string; days: number[]; validFrom?: string; validTo?: string; internalTerms?: string; active: boolean }
export interface WeekGoal { weekId: Id; revenue?: number; pax?: number; guestPax?: number; externalPax?: number; minVolunteers?: number; byCatalogId: Record<Id, { revenue?: number; pax?: number }> }
export interface VolunteerCount { weekId: Id; actual: number }

// Web
/** Texto en los 7 idiomas. `pending` marca los que faltan de traducir. */
export interface Localized { values: Partial<Record<WebLang, string>>; pending?: WebLang[] }
/** Dibujo provisional que se ve mientras no haya foto. */
export type Scene = "sunrise" | "lagoon" | "night" | "room" | "table" | "paddle";
export type BlockType =
  | "hero" | "page_title" | "direct" | "activities_preview" | "tours_preview" | "rooms_preview" | "lagoon" | "location"
  | "reviews" | "faq" | "activities_list" | "rooms_list" | "tours_list" | "gallery" | "promos" | "menu" | "table_form"
  | "groups" | "contact" | "engine" | "legal" | "site" | "agenda";
export interface WebItem {
  id: Id; visible: boolean;
  /** Dato tomado del sitio anterior que Yak debe confirmar. */
  toConfirm?: boolean;
  /** Reseña de ejemplo: nunca se publica. */
  example?: boolean;
  texts: Record<string, Localized>;
  /** Datos que no se traducen: autor, fuente, enlace. */
  plain: Record<string, string>;
  mediaId?: Id; scene?: Scene; price?: number; days?: number[]; time?: string;
}
export interface WebBlock {
  id: Id; type: BlockType; visible: boolean; toConfirm?: boolean;
  texts: Record<string, Localized>; media: Record<string, Id | undefined>; scene?: Scene; links: Record<string, string>; items?: WebItem[];
}
export interface WebPage { slug: string; seoTitle: Localized; seoDescription: Localized; blocks: WebBlock[] }
export interface WebVersion { id: Id; page: WebPage; publishedAt: string; publishedBy?: Id }
/** Una página con lo que ve el público, su borrador y las versiones anteriores. `rev` evita que dos personas se pisen. */
export interface WebRecord {
  slug: string; rev: number; published: WebPage; publishedAt?: string; publishedBy?: Id;
  draft?: WebPage; draftAt?: string; draftBy?: Id; versions: WebVersion[];
}
export interface MediaFile { id: Id; url: string; name: string; kind: "image" | "video"; width: number; height: number; createdAt: string }

// Solicitudes
export type RequestStatus = "new" | "in_review" | "in_progress" | "done" | "rejected";
export interface ChangeRequest extends Timestamps { id: Id; title: string; description: string; status: RequestStatus; authorId: Id; attachments: Attachment[] }
export interface Attachment { id: Id; name: string; type: string; size: number }
export interface RequestComment { id: Id; requestId: Id; authorId: Id; text: string; createdAt: string }
export interface TableReservation extends Timestamps { id: Id; name: string; phone?: string; email?: string; date: string; time: string; people: number; status: "pending" | "confirmed" | "cancelled"; notes?: string }

// Comunicación
export interface WallPost { id: Id; authorId: Id; text: string; createdAt: string }
export interface WallComment { id: Id; postId: Id; authorId: Id; text: string; createdAt: string }
export interface Notification { id: Id; userId: Id; text: Record<HubLang, string>; path: string; readAt?: string; createdAt: string }
export interface Meeting { id: Id; title: string; date: string; startTime: string; attendeeIds: Id[]; topics: string[]; notes: string; agreements: string[]; calendarEventId?: string }
/** Logo para descargar. */
export interface BrandFile { id: Id; name: string; file: Attachment; createdAt: string }
export interface UsefulLink { id: Id; category: string; title: string; url: string }

// Sistema
export type Provider = "cloudbeds" | "metricool" | "ga4" | "claude" | "google_calendar";
export interface IntegrationStatus { provider: Provider; state: "sample" | "ok" | "error"; lastCallAt?: string; latencyMs?: number; errors?: number; lastError?: string }
export type AuditAction = "user_changed" | "invited" | "invitation_cancelled" | "level_changed" | "level_reset" | "samples_restored" | "web_published" | "week_published" | "week_replaced" | "record_deleted";
export interface AuditEntry { id: Id; userId: Id; action: AuditAction; target: string; createdAt: string }

// Home (sale de Cloudbeds y de la agenda)
export interface HomeData {
  operation: { arrivals: number; departures: number; occupancy: number };
  income: { month: number; previousMonth: number };
  events: { id: Id; name: Record<HubLang, string>; date: string; startTime: string; kind: "activity" | "night" }[];
}
