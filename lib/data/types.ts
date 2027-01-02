/**
 * Modelo de datos completo. Cada tipo será una tabla en Supabase (fase 8).
 * Lo sensible va en su propia tabla (BankDetails, SlotResult) para que el permiso se aplique por tabla.
 * Fechas: "YYYY-MM-DD" y horas "HH:mm", siempre en la hora de la casa (`client.timeZone`). Importes en MXN.
 */
import type { FlyerSettings } from "@/lib/flyers/settings";
import type { ChartModule } from "@/lib/hub/charts";
import type { ListTone, SimpleList } from "@/lib/hub/lists";
import type { LevelId, Overrides } from "@/lib/permissions/types";

export type Id = string;
export type HubLang = "es" | "en";
export type WebLang = "en" | "es" | "fr" | "de" | "nl" | "pt" | "it";
export type Theme = "light" | "dark";
interface Timestamps { createdAt: string; updatedAt: string }

// Personas
export interface User { id: Id; firstName: string; lastName: string; email: string; levelId: LevelId; overrides?: Overrides; active: boolean; /** Su cuenta de entrada. Vacío: nunca ha entrado. */ authId?: string }
export interface Preference { userId: Id; lang: HubLang; theme: Theme; /** Pantallas marcadas con estrella en el menú. */ favorites?: string[]; /** Acomodo de los módulos de cada tablero. */ boards?: Record<string, BoardItem[]> }
export type ChartType = "bar" | "column" | "pie" | "stacked" | "line";
export interface BoardItem { id: string; w: number; h: number; type?: ChartType }
export interface Invitation extends Timestamps { id: Id; email: string; levelId: LevelId; expiresAt: string; acceptedAt?: string }

// Contactos (talento y proveedores son la misma base)
export interface ContactCategory { id: Id; name: Record<HubLang, string>; kind: "supplier" | "team" | "talent" | "other" }
export interface Contact extends Timestamps { id: Id; categoryId: Id; firstName: string; lastName: string; phone?: string; email?: string; /** Opción de la lista de estatus. */ statusId?: Id; notes?: string }
export interface TalentProfile { contactId: Id; stageName: string; country?: string; instagram?: string; mixesUrl?: string }
/** Cuenta y CLABE van cifradas (crypto.ts). Nunca guarda números de tarjeta. */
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
/** Foto de una portada del Hub y qué parte se conserva al recortarla. */
export interface Cover { url: string; focus: "top" | "center" | "bottom" }
/** Identidad del Hub, para usarlo con otra marca. */
export interface HubBrand { name?: string; logo?: string; logoDark?: string; icon?: string; /** El logo ya trae el nombre. */ hideName?: boolean; /** Letras de `lib/hub/fonts.ts`. */ heading?: string; body?: string }
/** Un solo registro. Lo que no aparece se queda como el original. */
export interface HubAppearance {
  id: "hub"; images: Partial<Record<"home" | "login" | "docs" | "metrics" | "agenda" | "operations" | "web" | "settings", Cover>>;
  colors: Partial<Record<Theme, Partial<Record<"primary" | "accent" | "background", string>>>>; /** Frase bajo el saludo. */ welcome?: Partial<Record<HubLang, string>>; brand?: HubBrand; /** Secciones y pantallas apagadas. */ modulesOff?: string[]; /** Cambios de la web que se aprueban por mes. 0 es sin límite. */ requestLimit?: number; updatedAt: string;
}
/** Un concepto del presupuesto de innovación: al mes, en pesos. Sin `untilMonth` sigue corriendo; de una sola vez, termina el mismo mes en que empieza. */
export interface InnovationCost { id: Id; name: string; amount: number; fromMonth: string; untilMonth?: string }
export interface AgendaSettings { id: "public"; showPrices: boolean; showStatus: boolean; showPromos: boolean; /** Listón de promociones de la web. */ showRibbon?: boolean; ribbonTone?: "atardecer" | "arena" | "laguna" | "noche"; /** Qué se ve en las fichas del Hub y en la web; sin elegir, lo de `lib/agenda/show.ts`. */ cardFields?: string[]; webFields?: string[]; /** Pie, QR y fotos de los flyers. */ flyers?: FlyerSettings }
/** Sin `revenue`: lo capturó quien no ve ingresos. */
export interface SlotResult { slotId: Id; guestPax: number; externalPax: number; revenue?: number; evidenceUrl?: string }
export interface Activity { id: Id; name: Localized; description: Localized; startTime: string; endTime: string; guestPrice: number; externalPrice: number; talentId?: Id; color: ActivityColor; /** Ficha de la web que toma de aquí sus días y su hora. */ webItemId?: string; internalNotes?: string }
export interface NightEvent { id: Id; date?: string; typeId: Id; name: string; genreId?: Id; talentId?: Id; warmUpId?: Id; themeId?: Id; dresscodeId?: Id; startTime: string; endTime: string; guestPrice: number; externalPrice: number; description: Localized; mediaUrl?: string; webItemId?: string; internalNotes?: string }
export interface CatalogItem { id: Id; kind: "genre" | "event_type" | "theme" | "dresscode"; name: string; description?: Localized; internalNotes?: string }
/** De qué hora a qué hora. */
export interface Hours { startTime: string; endTime: string }
export interface BarPromo extends Hours { id: Id; name: Localized; description: Localized; price: number; /** "2x1", "3x2"… Si tiene, sale en lugar del precio. */ deal?: string; /** Otros horarios los mismos días. Para mostrarlos todos: `hoursOf`. */ moreTimes?: Hours[]; days: number[]; validFrom?: string; validTo?: string; internalTerms?: string; active: boolean }
export interface WeekGoal { weekId: Id; revenue?: number; pax?: number; guestPax?: number; externalPax?: number; minVolunteers?: number; /** Por actividad o tipo de evento. */ byCatalogId: Record<Id, { revenue?: number; pax?: number; guestPax?: number; externalPax?: number }> }
export interface VolunteerCount { weekId: Id; actual: number }

// Web
/** Texto en los 7 idiomas. `pending` marca los que faltan de traducir. */
export interface Localized { values: Partial<Record<WebLang, string>>; pending?: WebLang[] }
/** Dibujo provisional que se ve mientras no haya foto. */
export type Scene = "sunrise" | "lagoon" | "night" | "room" | "table" | "paddle";
export type BlockType =
  | "hero" | "page_title" | "direct" | "agenda_preview" | "activities_preview" | "tours_preview" | "rooms_preview" | "lagoon" | "location"
  | "reviews" | "faq" | "activities_list" | "rooms_list" | "tours_list" | "gallery" | "promos" | "menu" | "table_form"
  | "groups" | "contact" | "engine" | "legal" | "site" | "site_frame" | "site_services" | "site_words" | "site_photos" | "site_map" | "site_look" | "agenda" | "amenities" | "posts_list" | "posts_preview" | "reasons" | "faq_list";
export interface WebItem {
  id: Id; visible: boolean;
  /** Dato tomado del sitio anterior que falta confirmar. */
  toConfirm?: boolean;
  /** Reseña de ejemplo: nunca se publica. */
  example?: boolean;
  texts: Record<string, Localized>;
  /** Datos que no se traducen: autor, fuente, enlace. */
  plain: Record<string, string>;
  mediaId?: Id; scene?: Scene; price?: number; days?: number[]; time?: string;
  /** Más fotos para la galería de la habitación. */
  mediaIds?: Id[]; roomKind?: "private" | "shared"; features?: string[];
}
export interface WebBlock {
  id: Id; type: BlockType; visible: boolean; toConfirm?: boolean;
  texts: Record<string, Localized>; media: Record<string, Id | undefined>; scene?: Scene; links: Record<string, string>; items?: WebItem[];
  badge?: BlockBadge;
  /** Datos de la casa que no se traducen: horarios y dirección. */
  facts?: Record<string, string>;
  /** Opciones elegidas de una lista fija. */
  features?: string[];
  /** Apagado: la sección sigue, pero sin lo que recibe datos. */
  off?: boolean;
}
export interface WebPage {
  slug: string; seoTitle: Localized; seoDescription: Localized; blocks: WebBlock[];
  /** Foto que sale al compartir la página. En "site" es la de todas las que no tienen una propia. */
  seoImage?: Id;
  /** Solo en "site": ícono de la pestaña del navegador. */
  icon?: Id;
  /** Solo en "site": código de Search Console y permiso de salir en buscadores. */
  google?: string; listed?: boolean;
}
export interface WebVersion { id: Id; page: WebPage; publishedAt: string; publishedBy?: Id }
/** Una página con lo que ve el público, su borrador y las versiones anteriores. `rev` evita que dos personas se pisen. */
export interface WebRecord {
  slug: string; rev: number; published: WebPage; publishedAt?: string; publishedBy?: Id;
  draft?: WebPage; draftAt?: string; draftBy?: Id; versions: WebVersion[];
}
/** Sticker de la submarca dentro de una sección. Sin esto, usa el de `blockDefs`. */
export interface BlockBadge { area: string; side: "left" | "right"; size: "s" | "m" | "l" }
export interface MediaFile { id: Id; url: string; name: string; kind: "image" | "video"; width: number; height: number; createdAt: string; /** Descripción en el idioma de la página. Se arma al mostrarla: no se guarda aquí. */ alt?: string }

// Solicitudes
export type RequestStatus = "new" | "in_review" | "in_progress" | "done" | "rejected";
export interface ChangeRequest extends Timestamps { id: Id; title: string; description: string; status: RequestStatus; authorId: Id; attachments: Attachment[]; /** Cuándo se aprobó: con esa fecha cuenta para el límite del mes. */ approvedAt?: string }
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
export interface UsefulLink { id: Id; categoryId: Id; title: string; url: string; tags?: string[] }
/** Respuesta lista para copiar. */
export interface MessageTemplate { id: Id; title: string; message: string }
/** Opción de una lista configurable (lib/hub/lists.ts). */
export interface ListItem { id: Id; list: SimpleList; name: Record<HubLang, string>; tone?: ListTone }
/** Promoción escrita a mano. Las de Cloudbeds no se guardan aquí. */
export interface ManualPromotion { id: Id; name: string; discount: number; minNights: number; validFrom: string; validTo: string; code?: string; active: boolean; internalNotes?: string;
  /** Sale en el listón de la web con este texto, en 7 idiomas. */
  ribbon?: boolean; webText?: Localized; webLink?: string; showUntil?: boolean }

// Sistema
export type Provider = "cloudbeds" | "metricool" | "ga4" | "claude" | "google_calendar" | "google_drive" | "google_flyers" | "pagespeed";
export interface IntegrationStatus { provider: Provider; state: "sample" | "ok" | "error"; lastCallAt?: string; latencyMs?: number; errors?: number; lastError?: string }
/** Llave guardada desde el Hub, cifrada. `id` es el nombre de la llave o "claude:<persona>". */
export interface StoredKey { id: string; value: string; last4: string; updatedAt: string; updatedBy: Id }
export type ServiceId = "vercel" | "github" | "supabase" | "claude" | "cloudbeds";
export interface ServiceStatus { service: ServiceId; state: "ok" | "issue" | "down" | "unknown"; text?: string; checkedAt: string; latencyMs?: number }
/** Caída o desconexión. `cause`: de quién fue la falla. */
export interface Outage { id: Id; service: ServiceId | Provider | "app"; cause: "platform" | "connection" | "app"; title: string; impact: "none" | "minor" | "major" | "critical"; startedAt: string; endedAt?: string; detectedAt: string; url?: string; path?: string; userId?: Id; count?: number; updates: { at: string; status: string; text: string }[] }
/** Revisión de la web hecha por Google PageSpeed. Calificaciones de 0 a 100; tiempos en milisegundos. `hidden`: la web pide no salir en buscadores y por eso baja SEO. */
export interface SiteCheck { id: Id; checkedAt: string; device: "mobile" | "desktop"; url: string; scores: { performance: number; accessibility: number; seo: number; practices: number }; vitals: { lcp: number; tbt: number; cls: number }; hidden: boolean }
export type AlertKind = "platform" | "connection" | "app" | "security";
export interface AlertRule { id: AlertKind; active: boolean; userIds: Id[]; channels: ("hub" | "email")[]; minImpact: "minor" | "major" | "critical" }
/** Reporte escrito por IA sobre un tablero. Solo lo ve quien lo pidió. */
export interface AiReport { id: Id; userId: Id; dashboard: string; lang: HubLang; question: string; sample: boolean; range: { from: string; to: string }; model: string; createdAt: string; charts: ChartModule[]; kpis: { label: string; value: string; note: string }[]; content: ReportContent }
export interface ReportContent { headline: string; context: string; findings: { title: string; explanation: string; chart: string; highlight: string[]; so_what: string }[]; actions: { action: string; reason: string; owner: string; when: string }[]; limits: string }
export type AuditAction = "signed_in" | "denied" | "key_set" | "key_removed" | "alerts_changed" | "site_checked" | "security_confirmed" | "outage_found" | "outage_ended" | "app_error" | "connection_failed" | "connection_checked" | "report_created" | "section_created" | "section_changed" | "section_deleted" | "record_created" | "record_changed" | "minute_saved" | "minute_deleted" | "user_changed" | "invited" | "invitation_cancelled" | "level_changed" | "level_reset" | "samples_restored" | "web_published" | "week_published" | "week_replaced" | "record_deleted";
/** `origin`: lo hizo una persona, la app o una plataforma externa. */
export interface AuditEntry { id: Id; userId: Id; origin?: "app" | "platform"; outageId?: Id; action: AuditAction; target: string; createdAt: string }

// Home (sale de Cloudbeds y de la agenda)
export interface HomeData {
  operation: { arrivals: number; departures: number; occupancy: number };
  income: { month: number; previousMonth: number };
  events: { id: Id; name: Record<HubLang, string>; date: string; startTime: string; kind: "activity" | "night" }[];
}
