import { isOff } from "./modules";
import type { HubStrings } from "@/lib/i18n/hub";
import { access, can } from "@/lib/permissions/check";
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
  /** Pide la sección completa: con un alcance, como "solo talento", no se abre. */
  whole?: true;
}

const page = (id: HubPageId, path: string, section: Section, group?: GroupId, action: Action = "view"): HubPage =>
  ({ id, path, section, group, action });

/** Única lista de pantallas: de aquí salen el menú, los accesos de Home y la revisión de permisos. */
export const hubPages: readonly HubPage[] = [
  page("home", "/", "home"),
  page("branding", "/docs/branding", "branding", "docs"),
  page("links", "/docs/links", "links", "docs"),
  page("messages", "/docs/messages", "links", "docs"),
  { ...page("contacts", "/docs/contacts", "contacts", "docs"), whole: true },
  page("minutes", "/docs/minutes", "minutes", "docs"),
  page("agenda_week", "/agenda/week", "agenda_week", "agenda"),
  page("agenda_activities", "/agenda/activities", "agenda_activities", "agenda"),
  page("agenda_events", "/agenda/events", "agenda_events", "agenda"),
  page("agenda_talent", "/agenda/talent", "contacts", "agenda"),
  page("agenda_promos", "/agenda/promos", "agenda_promos", "agenda"),
  page("agenda_results", "/agenda/results", "agenda_results", "agenda"),
  page("agenda_flyers", "/agenda/flyers", "agenda_week", "agenda"),
  page("ops_promotions", "/operations/promotions", "operations", "operations"),
  page("ops_rooms", "/operations/rooms", "operations", "operations"),
  page("ops_availability", "/operations/availability", "operations", "operations"),
  page("table_reservations", "/operations/tables", "table_reservations", "operations"),
  page("metrics_web", "/metrics/web", "metrics", "metrics"),
  page("metrics_ads", "/metrics/ads", "metrics", "metrics"),
  page("metrics_organic", "/metrics/organic", "metrics", "metrics"),
  page("metrics_operation", "/metrics/operation", "metrics", "metrics"),
  page("metrics_reports", "/metrics/reports", "reports", "metrics"),
  page("request_new", "/web/request", "requests", "web", "create"),
  page("request_status", "/web/requests", "requests", "web"),
  page("web_info", "/web/info", "web_editor", "web"),
  page("web_editor", "/web/editor", "web_editor", "web"),
  page("settings_users", "/settings/users", "settings", "settings"),
  page("settings_levels", "/settings/levels", "settings", "settings"),
  page("settings_lists", "/settings/lists", "lists", "settings"),
  page("settings_appearance", "/settings/appearance", "settings", "settings", "edit"),
  page("settings_modules", "/settings/modules", "settings", "settings", "edit"),
  page("settings_innovation", "/settings/innovation", "settings", "settings", "edit"),
  page("settings_keys", "/settings/keys", "keys", "settings"),
  page("settings_tracking", "/settings/tracking", "keys", "settings"),
  page("settings_monitoring", "/settings/monitoring", "monitoring", "settings"),
  page("settings_account", "/settings/account", "reports", "settings"),
];

/** Inicio de cada sección, con sus fichas (`app/hub/(app)/[section]`). */
export const sectionPath = (id: GroupId) => `/${id}`;

export function canOpen(who: PermissionHolder, p: HubPage): boolean {
  return !isOff(who.off, p.id, p.group) && can(who, p.section, p.action) && (!p.whole || access(who, p.section, p.action) === "all");
}

/** Para enlaces de una pantalla a otra. */
export const canOpenPage = (who: PermissionHolder, id: HubPageId) => canOpen(who, hubPages.find((p) => p.id === id)!);

export function visiblePages(who: PermissionHolder): HubPage[] {
  return hubPages.filter((p) => canOpen(who, p));
}

/** Las pantallas permitidas, por sección y en el orden del menú. Home queda fuera: se abre desde el logo. */
export function sectionsFor(who: PermissionHolder): { id: GroupId; pages: HubPage[] }[] {
  const out: { id: GroupId; pages: HubPage[] }[] = [];
  for (const p of visiblePages(who)) {
    if (!p.group) continue;
    const found = out.find((s) => s.id === p.group);
    if (found) found.pages.push(p); else out.push({ id: p.group, pages: [p] });
  }
  return out;
}
