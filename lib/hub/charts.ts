import type { BoardItem, ChartType } from "@/lib/data/types";

/** Tableros con módulos que cada persona acomoda a su gusto. */
export const BOARDS = ["metrics_web", "metrics_ads", "metrics_organic", "metrics_operation", "agenda_results"] as const;
export type BoardId = (typeof BOARDS)[number];
export const CHART_TYPES = ["bar", "column", "line", "pie", "stacked"] as const satisfies readonly ChartType[];
export type ChartUnit = "number" | "money" | "percent" | "decimal";
/**
 * Qué clase de dato es, y por eso qué gráficas lo cuentan bien:
 * `time` días que se suman; `rate` días que no se suman (porcentajes); `parts` partes de un total; `steps` pasos en orden; `compare` cosas que no suman un total.
 */
export type ChartNature = "time" | "rate" | "parts" | "steps" | "compare";
export interface ChartRow { key: string; label: string; values: number[]; note?: string }
export interface ChartModule { id: string; title: string; note?: string; nature: ChartNature; unit: ChartUnit; rows: ChartRow[]; /** Nombre de cada serie, si hay dos. */ series?: string[]; type: ChartType; w: number; h: number }
export interface TableModule { id: string; title: string; head: string[]; table: string[][]; w: number; h: number }

const kinds: Record<ChartNature, readonly ChartType[]> = { time: ["line", "column", "bar", "pie", "stacked"], rate: ["line", "column", "bar"], parts: ["bar", "column", "pie", "stacked"], steps: ["bar", "column", "line"], compare: ["bar", "column"] };
export const typesFor = (m: Pick<ChartModule, "nature" | "series">): readonly ChartType[] => (m.series ? CHART_TYPES.filter((x) => (m.nature === "time" ? x !== "pie" : ["bar", "column", "stacked"].includes(x))) : kinds[m.nature]);

export const GRID = { cols: 12, minW: 3, minH: 3, maxH: 14 } as const;
const clamp = (v: unknown, min: number, max: number) => Math.min(max, Math.max(min, Math.round(Number(v)) || min));
export const cleanSize = (w: unknown, h: unknown) => ({ w: clamp(w, GRID.minW, GRID.cols), h: clamp(h, GRID.minH, GRID.maxH) });
/** Lo que llega del navegador: solo tamaños posibles y gráficas que existen. */
export function cleanBoard(input: unknown): BoardItem[] {
  const seen = new Set<string>();
  return (Array.isArray(input) ? input : []).slice(0, 40).flatMap((x: Partial<BoardItem> | null) => {
    if (typeof x !== "object" || !x || typeof x.id !== "string" || !/^[\w-]{1,40}$/.test(x.id) || seen.has(x.id)) return [];
    seen.add(x.id);
    const type = CHART_TYPES.find((c) => c === x.type);
    return [{ id: x.id, ...cleanSize(x.w, x.h), ...(type && { type }) }];
  });
}
/** Acomodo guardado más los módulos que aún no conoce, al final. */
export function layoutOf(modules: { id: string; w: number; h: number; type?: ChartType }[], saved: BoardItem[] = []): BoardItem[] {
  const known = saved.filter((s) => modules.some((m) => m.id === s.id));
  return [...known, ...modules.filter((m) => !known.some((s) => s.id === m.id)).map(({ id, w, h, type }) => ({ id, w, h, ...(type && { type }) }))];
}
export function moveItem(items: BoardItem[], id: string, to: number): BoardItem[] {
  const from = items.findIndex((x) => x.id === id);
  if (from < 0 || to < 0 || to >= items.length || from === to) return items;
  const next = [...items], [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export const totalOf = (r: ChartRow) => r.values.reduce((a, b) => a + b, 0);
/** Junta los días de 7 en 7 cuando son demasiados para leerse uno por uno. */
export function byWeeks(rows: ChartRow[], average: boolean): ChartRow[] {
  const out: ChartRow[] = [];
  for (let i = 0; i < rows.length; i += 7) {
    const part = rows.slice(i, i + 7);
    out.push({ key: part[0].key, label: part.length > 1 ? `${part[0].label} – ${part[part.length - 1].label}` : part[0].label, values: part[0].values.map((_, s) => { const sum = part.reduce((n, r) => n + r.values[s], 0); return average ? Math.round((10 * sum) / part.length) / 10 : sum; }) });
  }
  return out;
}
/** Días de la semana de una serie por fecha ("YYYY-MM-DD"), de lunes a domingo. */
export function byWeekdays(rows: ChartRow[], name: (day: number) => string): ChartRow[] {
  return [1, 2, 3, 4, 5, 6, 7].map((day) => {
    const part = rows.filter((r) => (new Date(`${r.key}T00:00:00Z`).getUTCDay() || 7) === day);
    return { key: String(day), label: name(day), values: rows[0]?.values.map((_, s) => part.reduce((n, r) => n + r.values[s], 0)) ?? [0] };
  });
}
export const SLICES = 7;
/** Los primeros con su color y el resto en "Otros". El color sigue al dato, no a su tamaño. */
export function slices(rows: ChartRow[], other: string): { key: string; label: string; value: number; color: number }[] {
  const all = rows.map((r, color) => ({ key: r.key, label: r.label, value: totalOf(r), color })).filter((r) => r.value > 0);
  if (rows.length <= SLICES) return all;
  const head = all.filter((r) => r.color < SLICES - 1), tail = all.filter((r) => r.color >= SLICES - 1);
  return tail.length ? [...head, { key: "_other", label: other, value: tail.reduce((n, r) => n + r.value, 0), color: SLICES - 1 }] : head;
}
