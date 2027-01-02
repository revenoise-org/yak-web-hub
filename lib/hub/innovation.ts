import type { InnovationCost } from "@/lib/data/types";

/** Presupuesto de innovación y su retorno. Los meses van como "2027-01" y los montos en pesos. */
export const MAX_COSTS = 200, MAX_AMOUNT = 99_999_999;
const isMonth = (v: unknown): v is string => typeof v === "string" && /^20\d\d-(0[1-9]|1[0-2])$/.test(v);

export const monthAfter = (month: string) => { const [y, m] = month.split("-").map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`; };
/** Con qué meses nace una copia: un pago único pasa al mes siguiente, y uno con fin sigue donde terminó. Uno que no termina se copia igual. */
export const copyMonths = ({ fromMonth, untilMonth, once }: { fromMonth: string; untilMonth: string; once: boolean }) =>
  once ? { fromMonth: isMonth(fromMonth) ? monthAfter(fromMonth) : fromMonth, untilMonth: "" } : { fromMonth: isMonth(untilMonth) ? monthAfter(untilMonth) : fromMonth, untilMonth: "" };

/** Revisa la lista completa. `null`: hay algo que no es válido y no se guarda nada. */
export function cleanCosts(input: unknown, newId: () => string): InnovationCost[] | null {
  if (!Array.isArray(input) || input.length > MAX_COSTS) return null;
  const out: InnovationCost[] = [];
  for (const row of input as Partial<Record<keyof InnovationCost, unknown>>[]) {
    const name = typeof row?.name === "string" ? row.name.trim().replace(/\s+/g, " ") : "", amount = Number(row?.amount), until = row?.untilMonth || undefined;
    if (!name || name.length > 80 || !Number.isInteger(amount) || amount < 1 || amount > MAX_AMOUNT || !isMonth(row.fromMonth) || (until !== undefined && (!isMonth(until) || until < row.fromMonth))) return null;
    const id = typeof row.id === "string" && /^[\w-]{1,60}$/.test(row.id) && !out.some((x) => x.id === row.id) ? row.id : newId();
    out.push({ id, name, amount, fromMonth: row.fromMonth, ...(until !== undefined && { untilMonth: until as string }) });
  }
  return out;
}

/** Lo invertido en esas fechas. De un mes incompleto cuenta la parte de sus días, para compararlo con lo que la web generó en esos mismos días. */
export function investedIn(costs: InnovationCost[], { from, to }: { from: string; to: string }): number {
  let total = 0;
  for (let [y, m] = from.split("-").map(Number); ; m === 12 ? (y++, m = 1) : m++) {
    const month = `${y}-${String(m).padStart(2, "0")}`;
    if (month > to.slice(0, 7)) return Math.round(total);
    const size = new Date(Date.UTC(y, m, 0)).getUTCDate(), first = month === from.slice(0, 7) ? Number(from.slice(8)) : 1, last = month === to.slice(0, 7) ? Number(to.slice(8)) : size;
    for (const c of costs) if (c.fromMonth <= month && (!c.untilMonth || c.untilMonth >= month)) total += (c.amount * (last - first + 1)) / size;
  }
}
/** Lo que dejó la web en los meses con inversión. Los días sin inversión no cuentan: inflarían el retorno. */
export const earnedIn = (costs: InnovationCost[], days: { date: string; webRevenue?: number }[]): number =>
  days.reduce((n, d) => (investedIn(costs.map((c) => ({ ...c, amount: 31 })), { from: d.date, to: d.date }) ? n + (d.webRevenue ?? 0) : n), 0);
/** Retorno en porcentaje: lo ganado, ya sin lo invertido, entre lo invertido. Sin inversión no hay retorno que calcular. */
export const roiOf = (earned: number, invested: number): number | undefined => (invested > 0 ? (100 * (earned - invested)) / invested : undefined);
