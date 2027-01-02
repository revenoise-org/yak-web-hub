import type { GroupId, HubPageId } from "./pages";

/** Secciones que se pueden apagar, con sus pantallas. Settings siempre queda: desde ahí se vuelve a prender lo demás. */
export const MODULES: Record<Exclude<GroupId, "settings">, readonly HubPageId[]> = {
  docs: ["branding", "links", "messages", "contacts", "minutes"],
  agenda: ["agenda_week", "agenda_activities", "agenda_events", "agenda_talent", "agenda_promos", "agenda_results", "agenda_flyers"],
  operations: ["ops_promotions", "ops_rooms", "ops_availability", "table_reservations"],
  metrics: ["metrics_web", "metrics_ads", "metrics_organic", "metrics_operation", "metrics_reports"],
  web: ["request_new", "request_status", "web_info", "web_editor"],
};
export type ModuleGroup = keyof typeof MODULES;
export const MODULE_GROUPS = Object.keys(MODULES) as ModuleGroup[];
const ALL: string[] = [...MODULE_GROUPS, ...Object.values(MODULES).flat(), "wall"];

export const cleanModules = (input: unknown): string[] => (Array.isArray(input) ? ALL.filter((id) => input.includes(id)) : []);

/** ¿Está apagada esta pantalla, o su sección? */
export function isOff(off: readonly string[] | undefined, id: string, group?: string): boolean {
  if (!off?.length) return false;
  // Mi cuenta solo guarda la llave de los reportes.
  if (id === "settings_account") return isOff(off, "metrics_reports", "metrics");
  return off.includes(id) || (!!group && off.includes(group));
}
