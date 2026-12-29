import type { HubStrings } from "@/lib/i18n/hub";
import { can } from "@/lib/permissions/check";
import type { Action, PermissionHolder, Section } from "@/lib/permissions/types";

export type GroupId = "docs" | "metrics" | "agenda" | "operations" | "web" | "settings";

/** Toda pantalla debe tener nombre en español e inglés. */
export type HubPageId = keyof HubStrings["pages"];

export interface HubPage {
  id: HubPageId;
  path: string;
  section: Section;
  /** Acción mínima para entrar. */
  action: Action;
  group?: GroupId;
  /** Fase en la que se construye la pantalla. */
  phase: number;
}

const page = (id: HubPageId, path: string, section: Section, phase: number, group?: GroupId, action: Action = "view"): HubPage =>
  ({ id, path, section, phase, group, action });

/** Única lista de pantallas: de aquí salen el menú, los accesos de Home y la revisión de permisos. */
export const hubPages: readonly HubPage[] = [
  page("home", "/", "home", 1),
  page("branding", "/docs/branding", "branding", 5, "docs"),
  page("links", "/docs/links", "links", 5, "docs"),
  page("contacts", "/docs/contacts", "contacts", 5, "docs"),
  page("minutes", "/docs/minutes", "minutes", 5, "docs"),
  page("agenda_week", "/agenda/week", "agenda_week", 4, "agenda"),
  page("agenda_activities", "/agenda/activities", "agenda_activities", 4, "agenda"),
  page("agenda_events", "/agenda/events", "agenda_events", 4, "agenda"),
  page("agenda_promos", "/agenda/promos", "agenda_promos", 4, "agenda"),
  page("agenda_results", "/agenda/results", "agenda_results", 4, "agenda"),
  page("ops_promotions", "/operations/promotions", "operations", 6, "operations"),
  page("ops_rooms", "/operations/rooms", "operations", 6, "operations"),
  page("ops_availability", "/operations/availability", "operations", 6, "operations"),
  page("table_reservations", "/operations/tables", "table_reservations", 3, "operations"),
  page("metrics_web", "/metrics/web", "metrics", 6, "metrics"),
  page("metrics_ads", "/metrics/ads", "metrics", 6, "metrics"),
  page("metrics_organic", "/metrics/organic", "metrics", 6, "metrics"),
  page("metrics_operation", "/metrics/operation", "metrics", 6, "metrics"),
  page("request_new", "/web/request", "requests", 3, "web", "create"),
  page("request_status", "/web/requests", "requests", 3, "web"),
  page("web_editor", "/web/editor", "web_editor", 3, "web"),
  page("settings_users", "/settings/users", "settings", 6, "settings"),
  page("settings_levels", "/settings/levels", "settings", 6, "settings"),
  page("settings_keys", "/settings/keys", "settings", 6, "settings"),
  page("settings_monitoring", "/settings/monitoring", "settings", 6, "settings"),
];

export function pageForPath(path: string): HubPage | undefined {
  return hubPages.find((p) => p.path === path);
}

export function canOpen(who: PermissionHolder, p: HubPage): boolean {
  return can(who, p.section, p.action);
}

export function visiblePages(who: PermissionHolder): HubPage[] {
  return hubPages.filter((p) => canOpen(who, p));
}
