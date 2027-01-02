import "server-only";
import { ribbonSettings } from "@/lib/hub/ribbon";
import { homeSample } from "@/data/seed/home";
import { houseNow } from "@/lib/agenda/week";
import { cloudbeds, ga4, isSample, metricool } from "@/lib/integrations";
import type { DateRange, StayReport } from "@/lib/integrations/types";
import { earnedIn, investedIn } from "@/lib/hub/innovation";
import { can, fieldAccess } from "@/lib/permissions/check";
import { addDays, isDate } from "@/lib/web/booking";
import { authorize } from "./index";
import { store, systemStore } from "./store";

/** Métricas y Operación. Los ingresos del hostal se quitan aquí si la persona no puede verlos. */
export const SPANS = [7, 28, 90] as const;
/** Termina ayer, porque hoy aún no se completa. Se compara con el periodo anterior del mismo largo. */
export interface SpanQuery { d?: string; from?: string; to?: string }
export const MAX_DAYS = 366;
const monthBefore = (month: string) => addDays(`${month}-01`, -1).slice(0, 7);
const monthEnd = (month: string) => { const [y, m] = month.split("-").map(Number); return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); };
const daysIn = ({ from, to }: DateRange) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5) + 1;
/** Los mismos días, un mes antes. Un mes completo se compara con el anterior completo. */
function sameDays({ from, to }: DateRange): DateRange {
  const before = monthBefore(from.slice(0, 7)), end = monthEnd(before), day = `${before}-${to.slice(8)}`;
  return { from: `${before}-01`, to: to === monthEnd(to.slice(0, 7)) || day > end ? end : day };
}
export function spans(q: SpanQuery = {}) {
  const last = addDays(houseNow().date, -1);
  // Mes contra mes: los mismos días del mes anterior, o el mes completo si ya terminó.
  const month = q.d === "month" ? last.slice(0, 7) : q.d === "last" ? monthBefore(last.slice(0, 7)) : undefined;
  if (month) { const range = { from: `${month}-01`, to: month === last.slice(0, 7) ? last : monthEnd(month) }; return { days: daysIn(range), current: q.d!, last, range, previous: sameDays(range) }; }
  const custom = q.d === "custom" && isDate(q.from ?? "") && isDate(q.to ?? "") && q.from! <= q.to! && q.from! <= last;
  const to = custom && q.to! < last ? q.to! : last;
  const from = custom ? (q.from! < addDays(to, 1 - MAX_DAYS) ? addDays(to, 1 - MAX_DAYS) : q.from!) : addDays(to, 1 - (SPANS.find((d) => String(d) === q.d) ?? 28));
  const days = Math.round((Date.parse(to) - Date.parse(from)) / 864e5) + 1;
  return { days, current: custom ? "custom" : String(days), last, range: { from, to }, previous: { from: addDays(from, -days), to: addDays(from, -1) } };
}
async function compare<T extends object>(value: SpanQuery | undefined, read: (r: { from: string; to: string }) => Promise<T>) {
  const s = spans(value);
  const [now, before] = await Promise.all([read(s.range), read(s.previous)]);
  return { span: s.days, current: s.current, last: s.last, range: s.range, previous: s.previous, now, before };
}
export const MONTHS = 6;
/** Los últimos meses, del más reciente al más viejo, cada uno con el anterior. El mes en curso se compara con los mismos días. */
async function byMonth<T extends object>(read: (r: DateRange) => Promise<T>): Promise<{ range: DateRange; now: T; before: T }[]> {
  const last = spans().last, ranges: DateRange[] = [{ from: `${last.slice(0, 7)}-01`, to: last }];
  while (ranges.length <= MONTHS) { const m = monthBefore(ranges.at(-1)!.from.slice(0, 7)); ranges.push({ from: `${m}-01`, to: monthEnd(m) }); }
  const [same, ...all] = await Promise.all([read(sameDays(ranges[0])), ...ranges.map(read)]);
  return ranges.slice(0, MONTHS).map((range, i) => ({ range, now: all[i], before: i === 0 ? same : all[i + 1] }));
}

export async function webMetrics(span?: SpanQuery) {
  await authorize("metrics", "view");
  const r = await compare(span, ga4.report);
  return { sample: await isSample("ga4"), months: await byMonth(ga4.report), ...r, days: r.now.days, funnel: r.now.funnel };
}
export async function adsMetrics(span?: SpanQuery) {
  await authorize("metrics", "view");
  return { sample: await isSample("metricool"), months: await byMonth(metricool.ads), ...(await compare(span, metricool.ads)) };
}
export async function organicMetrics(span?: SpanQuery) {
  await authorize("metrics", "view");
  return { sample: await isSample("metricool"), months: await byMonth((r) => metricool.organic(r, { light: true })), ...(await compare(span, (r) => metricool.organic(r))) };
}
export async function operationMetrics(span?: SpanQuery) {
  const viewer = await authorize("metrics", "view");
  const showIncome = fieldAccess(viewer, "income") === "all";
  const costs = showIncome ? await systemStore.read("innovation") : [];
  const read = async (range: { from: string; to: string }): Promise<StayReport & { /** Presupuesto de innovación: lo invertido esos días y lo que dejó la web mientras. */ innovation?: { invested: number; web: number } }> => {
    const report = await cloudbeds.stays(range);
    if (showIncome) return { ...report, ...(costs.length && { innovation: { invested: investedIn(costs, range), web: earnedIn(costs, report.days) } }) };
    const { revenue: _, adr: __, revpar: ___, ...rest } = report;
    return { ...rest, days: rest.days.map(({ revenue: _r, webRevenue: _w, ...d }) => d), byRoom: rest.byRoom.map(({ revenue: _r, ...r }) => r) };
  };
  const today = houseNow().date, [next, months, periods] = await Promise.all([cloudbeds.stays({ from: today, to: addDays(today, 13) }), byMonth(read), compare(span, read)]);
  return { sample: await isSample("cloudbeds"), showIncome, upcoming: next.days.map(({ date, occupancy }) => ({ date, occupancy })), months, ...periods };
}

/** Cuartos con lo que queda libre cada noche. Sin fechas: hoy. Máximo 92 noches, y nunca antes de hoy. */
export async function getRooms(q: { r?: string; from?: string; to?: string } = {}) {
  await authorize("operations", "view");
  const today = houseNow().date;
  const custom = q.r === "custom" && isDate(q.from ?? "") && isDate(q.to ?? "") && q.to! >= q.from! && q.to! >= today;
  const period = custom ? "custom" : q.r === "week" || q.r === "month" ? q.r : "today";
  const from = custom && q.from! > today ? q.from! : today;
  const last = addDays(from, 91), to = custom ? (q.to! < last ? q.to! : last) : addDays(from, { today: 0, week: 6, month: 29, custom: 0 }[period]);
  const days: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  const [rooms, availability] = await Promise.all([cloudbeds.rooms(), cloudbeds.availability(days)]);
  return { sample: true, today, period, days, rooms: rooms.map((r) => ({ ...r, free: availability.find((a) => a.id === r.id)?.free ?? days.map(() => 0) })) };
}
export async function getPromotions() {
  const viewer = await authorize("operations", "view");
  return { sample: true, today: houseNow().date, promotions: await cloudbeds.promotions(), manual: await store.read("promotions"), ribbon: ribbonSettings((await store.read("agendaSettings"))[0]), can: { create: can(viewer, "operations", "create"), edit: can(viewer, "operations", "edit"), delete: can(viewer, "operations", "delete") } };
}
/** 14 noches. Las fechas pasadas empiezan hoy. */
export async function getAvailability(from?: string) {
  await authorize("operations", "view");
  const today = houseNow().date;
  const start = from && isDate(from) && from > today ? from : today;
  const days = Array.from({ length: 14 }, (_, i) => addDays(start, i));
  return { sample: true, today, days, rooms: await cloudbeds.availability(days) };
}
/** Solo para Home, que ya revisa cada permiso. */
export const hostelToday = async () => homeSample;
