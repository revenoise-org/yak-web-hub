import type { Collections } from "@/data/seed";

/**
 * Qué tabla de la base guarda cada colección (supabase/schemas). `parts` son los datos sensibles que viven
 * en su propia tabla: quien no tiene permiso recibe el registro sin ellos, y al guardar no los toca.
 */
type Row = Record<string, unknown>;
interface Part { table: string; key?: string; /** Campos que no van en la tabla principal. */ names: string[]; take: (row: Row) => Row; put: (row: Row, part: Row) => Row }
export interface Table { table: string; key: string; parts?: Part[]; /** Lo más nuevo primero, por esta fecha. */ newest?: string; /** Crece sin parar: solo se leen los últimos. */ latest?: number }

const pick = (row: Row, names: string[]) => Object.fromEntries(names.filter((n) => row[n] !== undefined).map((n) => [n, row[n]]));
const fields = (table: string, ...names: string[]): Part => ({ table, names, take: (row) => pick(row, names), put: (row, part) => ({ ...row, ...pick(part, names) }) });

type Goals = Record<string, { pax?: number; revenue?: number }>;
/** Los objetivos llevan dinero por actividad, dentro de la lista: se separa y se vuelve a unir. */
const goalMoney: Part = {
  table: "week_goal_revenue", names: ["revenue"],
  take: (row) => {
    const money = Object.entries((row.byCatalogId ?? {}) as Goals).filter(([, v]) => v.revenue !== undefined).map(([k, v]) => [k, v.revenue]);
    return { ...pick(row, ["revenue"]), ...(money.length && { byCatalogId: Object.fromEntries(money) }) };
  },
  put: (row, part) => {
    const goals = structuredClone((row.byCatalogId ?? {}) as Goals);
    for (const [k, revenue] of Object.entries((part.byCatalogId ?? {}) as Record<string, number>)) goals[k] = { ...goals[k], revenue };
    return { ...row, ...pick(part, ["revenue"]), byCatalogId: goals };
  },
};

export const TABLES: Record<Extract<keyof { [K in keyof Collections as string extends K ? never : K]: 1 }, string>, Table> = {
  users: { table: "people", key: "id" }, levels: { table: "levels", key: "id" }, preferences: { table: "preferences", key: "userId" }, invitations: { table: "invitations", key: "id" },
  lists: { table: "list_items", key: "id" }, categories: { table: "contact_categories", key: "id" },
  contacts: { table: "contacts", key: "id", parts: [{ ...fields("contact_phones", "phone"), key: "contactId" }] },
  talents: { table: "talent_profiles", key: "contactId" },
  bank: { table: "contact_banks", key: "contactId", parts: [fields("contact_accounts", "account"), fields("contact_clabes", "clabe")] },
  catalog: { table: "catalog_items", key: "id" }, activities: { table: "activities", key: "id" }, events: { table: "night_events", key: "id" }, promos: { table: "bar_promos", key: "id" },
  weeks: { table: "weeks", key: "id" }, slots: { table: "slots", key: "id" },
  results: { table: "slot_results", key: "slotId", parts: [fields("slot_revenue", "revenue")] },
  goals: { table: "week_goals", key: "weekId", parts: [goalMoney] },
  volunteers: { table: "volunteer_counts", key: "weekId" }, agendaSettings: { table: "agenda_settings", key: "id" }, appearance: { table: "hub_appearance", key: "id" }, innovation: { table: "innovation_costs", key: "id" }, songs: { table: "flyer_songs", key: "id" },
  web: { table: "web_pages", key: "slug" }, media: { table: "media", key: "id" },
  promotions: { table: "manual_promotions", key: "id" },
  tables: { table: "table_reservations", key: "id", parts: [{ ...fields("table_reservation_contacts", "phone", "email"), key: "reservationId" }] },
  requests: { table: "change_requests", key: "id" }, comments: { table: "request_comments", key: "id" },
  links: { table: "useful_links", key: "id" }, messages: { table: "message_templates", key: "id" }, brandFiles: { table: "brand_files", key: "id" }, meetings: { table: "meetings", key: "id" },
  wallPosts: { table: "wall_posts", key: "id" }, wallComments: { table: "wall_comments", key: "id" },
  notifications: { table: "notifications", key: "id", newest: "createdAt", latest: 1000 }, reports: { table: "ai_reports", key: "id", newest: "createdAt" },
  keys: { table: "stored_keys", key: "id" }, integrations: { table: "integrations", key: "provider" }, services: { table: "service_status", key: "service" }, siteChecks: { table: "site_checks", key: "id", newest: "checkedAt", latest: 1000 },
  outages: { table: "outages", key: "id", newest: "startedAt" }, alertRules: { table: "alert_rules", key: "id" }, audit: { table: "audit_log", key: "id", newest: "createdAt", latest: 1000 },
};

// Datos que pertenecen a una parte no van en la tabla principal.
export function split(def: Table, row: Row): { main: Row; parts: Row[] } {
  const main = { ...row };
  for (const p of def.parts ?? []) {
    for (const k of p.names) delete main[k];
    if (p === goalMoney) main.byCatalogId = Object.fromEntries(Object.entries((row.byCatalogId ?? {}) as Goals).map(([k, { revenue: _, ...rest }]) => [k, rest]));
  }
  return { main, parts: (def.parts ?? []).map((p) => p.take(row)) };
}
