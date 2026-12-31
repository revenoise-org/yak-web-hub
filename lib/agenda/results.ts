import type { ActivityColor, HubLang, Id, Slot, WeekGoal } from "@/lib/data/types";
import { addDays, isDate } from "@/lib/web/booking";
import { weekdayOf, weekStart } from "./week";

/** Una ficha con resultado capturado. Sin permiso de ingresos, `revenue` no existe. */
export interface Session {
  slotId: Id; date: string; startTime: string; kind: Slot["kind"]; catalogId: Id; name: Record<HubLang, string>; color?: ActivityColor;
  /** Las noches se suman por tipo de evento; las actividades, por ellas mismas. */ groupId?: Id; groupName?: Record<HubLang, string>;
  talentId?: Id; talent?: string; guestPax: number; externalPax: number; revenue?: number; evidenceUrl?: string; notes?: string;
}
export interface Range { from: string; to: string }
export const PERIODS = ["this_week", "last_week", "this_month", "custom"] as const;
export type Period = (typeof PERIODS)[number];

export function periodRange(period: Period, today: string, from = "", to = ""): Range {
  const monday = weekStart(today);
  if (period === "custom" && isDate(from) && isDate(to) && from <= to) return { from, to };
  if (period === "last_week") return { from: addDays(monday, -7), to: addDays(monday, -1) };
  if (period === "this_month") {
    const first = `${today.slice(0, 7)}-01`;
    return { from: first, to: addDays(`${addDays(first, 31).slice(0, 7)}-01`, -1) };
  }
  return { from: monday, to: addDays(monday, 6) };
}

const sum = (rows: Session[], pick: (s: Session) => number) => rows.reduce((n, s) => n + pick(s), 0);
const revenueOf = (rows: Session[]) => (rows.every((s) => s.revenue !== undefined) ? sum(rows, (s) => s.revenue!) : undefined);
const numbers = (rows: Session[]) => {
  const guestPax = sum(rows, (s) => s.guestPax), externalPax = sum(rows, (s) => s.externalPax), revenue = revenueOf(rows);
  return { sessions: rows.length, guestPax, externalPax, pax: guestPax + externalPax, ...(revenue !== undefined && { revenue }) };
};
export interface Group { key: string; name?: Record<HubLang, string>; sessions: number; guestPax: number; externalPax: number; pax: number; revenue?: number }

function group(rows: Session[], key: (s: Session) => string, name?: (s: Session) => Record<HubLang, string>): Group[] {
  const map = Map.groupBy(rows, key);
  return [...map].map(([k, list]) => ({ key: k, ...(name && { name: name(list[0]) }), ...numbers(list) }));
}
const best = (a: Group, b: Group) => (b.revenue ?? 0) - (a.revenue ?? 0) || b.pax - a.pax;

export const byCatalog = (rows: Session[]) => group(rows, (s) => s.groupId ?? s.catalogId, (s) => s.groupName ?? s.name).sort(best);
export const byTalent = (rows: Session[]) => group(rows.filter((s) => s.talentId), (s) => s.talentId!, (s) => ({ es: s.talent ?? "", en: s.talent ?? "" })).sort(best);
export const byWeek = (rows: Session[]) => group(rows, (s) => weekStart(s.date)).sort((a, b) => a.key.localeCompare(b.key));
export const byWeekday = (rows: Session[]): Group[] => [1, 2, 3, 4, 5, 6, 7].map((d) => ({ key: String(d), ...numbers(rows.filter((s) => weekdayOf(s.date) === d)) }));

export const summarize = (rows: Session[]) => ({
  ...numbers(rows),
  /** Porcentaje de sesiones con foto. */
  photos: rows.length ? Math.round((100 * rows.filter((s) => s.evidenceUrl).length) / rows.length) : 0,
  top: byCatalog(rows)[0]?.name,
});

export const light = (percent: number) => (percent >= 100 ? "good" : percent >= 70 ? "warn" : "bad");

type Goals = Omit<WeekGoal, "weekId" | "minVolunteers">;
/** Los objetivos son por semana: si el periodo toma solo unos días, cuenta esa parte. */
export function goalProgress(goals: WeekGoal[], { from, to }: Range): Goals {
  const out: Goals = { byCatalogId: {} };
  const keys = ["revenue", "pax", "guestPax", "externalPax"] as const;
  for (const g of goals) {
    const start = g.weekId.slice(2);
    const days = Array.from({ length: 7 }, (_, i) => addDays(start, i)).filter((d) => d >= from && d <= to).length;
    if (!days) continue;
    const add = (n: number, old = 0) => old + (n * days) / 7;
    for (const k of keys) if (g[k] !== undefined) out[k] = add(g[k], out[k]);
    for (const [id, c] of Object.entries(g.byCatalogId)) {
      const mine = (out.byCatalogId[id] ??= {});
      for (const k of keys) if (c[k] !== undefined) mine[k] = add(c[k], mine[k]);
    }
  }
  return out;
}
