import "server-only";
import { ribbonSettings } from "@/lib/hub/ribbon";
import { homeSample } from "@/data/seed/home";
import { cancunNow } from "@/lib/agenda/week";
import { cloudbeds, ga4, isSample, metricool } from "@/lib/integrations";
import type { StayReport } from "@/lib/integrations/types";
import { can, fieldAccess } from "@/lib/permissions/check";
import { addDays, isDate } from "@/lib/web/booking";
import { authorize } from "./index";
import { store } from "./store";

/** Métricas y Operación. Los ingresos del hostal se quitan aquí si la persona no puede verlos. */
export const SPANS = [7, 28, 90] as const;
/** Termina ayer, porque hoy aún no se completa. Se compara con el periodo anterior del mismo largo. */
export interface SpanQuery { d?: string; from?: string; to?: string }
export const MAX_DAYS = 366;
export function spans(q: SpanQuery = {}) {
  const last = addDays(cancunNow().date, -1);
  const custom = q.d === "custom" && isDate(q.from ?? "") && isDate(q.to ?? "") && q.from! <= q.to! && q.from! <= last;
  const to = custom && q.to! < last ? q.to! : last;
  const from = custom ? (q.from! < addDays(to, 1 - MAX_DAYS) ? addDays(to, 1 - MAX_DAYS) : q.from!) : addDays(to, 1 - (SPANS.find((d) => String(d) === q.d) ?? 28));
  const days = Math.round((Date.parse(to) - Date.parse(from)) / 864e5) + 1;
  return { days, current: custom ? "custom" : String(days), last, range: { from, to }, previous: { from: addDays(from, -days), to: addDays(from, -1) } };
}
async function compare<T extends object>(value: SpanQuery | undefined, read: (r: { from: string; to: string }) => Promise<T>) {
  const s = spans(value);
  const [now, before] = await Promise.all([read(s.range), read(s.previous)]);
  return { span: s.days, current: s.current, last: s.last, range: s.range, now, before };
}

export async function webMetrics(span?: SpanQuery) {
  await authorize("metrics", "view");
  const r = await compare(span, ga4.report);
  return { sample: isSample("ga4"), ...r, days: r.now.days, funnel: r.now.funnel };
}
export async function adsMetrics(span?: SpanQuery) {
  await authorize("metrics", "view");
  return { sample: isSample("metricool"), ...(await compare(span, metricool.ads)) };
}
export async function organicMetrics(span?: SpanQuery) {
  await authorize("metrics", "view");
  return { sample: isSample("metricool"), ...(await compare(span, metricool.organic)) };
}
export async function operationMetrics(span?: SpanQuery) {
  const viewer = await authorize("metrics", "view");
  const showIncome = fieldAccess(viewer, "income") === "all";
  const read = async (range: { from: string; to: string }): Promise<StayReport> => {
    const report = await cloudbeds.stays(range);
    if (showIncome) return report;
    const { revenue: _, adr: __, revpar: ___, ...rest } = report;
    return { ...rest, days: rest.days.map(({ revenue: _r, ...d }) => d), byRoom: rest.byRoom.map(({ revenue: _r, ...r }) => r) };
  };
  const today = cancunNow().date, rooms = await cloudbeds.rooms(), next = await cloudbeds.availability(Array.from({ length: 14 }, (_, i) => addDays(today, i)));
  const units = rooms.reduce((n, r) => n + r.units, 0);
  const upcoming = Array.from({ length: 14 }, (_, i) => ({ date: addDays(today, i), occupancy: Math.round((100 * (units - next.reduce((n, r) => n + r.free[i], 0))) / units) }));
  return { sample: isSample("cloudbeds"), showIncome, upcoming, ...(await compare(span, read)) };
}

/** Cuartos con lo que queda libre cada noche. Sin fechas: hoy. Máximo 92 noches, y nunca antes de hoy. */
export async function getRooms(q: { r?: string; from?: string; to?: string } = {}) {
  await authorize("operations", "view");
  const today = cancunNow().date;
  const custom = q.r === "custom" && isDate(q.from ?? "") && isDate(q.to ?? "") && q.to! >= q.from! && q.to! >= today;
  const period = custom ? "custom" : q.r === "week" || q.r === "month" ? q.r : "today";
  const from = custom && q.from! > today ? q.from! : today;
  const last = addDays(from, 91), to = custom ? (q.to! < last ? q.to! : last) : addDays(from, { today: 0, week: 6, month: 29, custom: 0 }[period]);
  const days: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  const [rooms, availability] = await Promise.all([cloudbeds.rooms(), cloudbeds.availability(days)]);
  return { sample: isSample("cloudbeds"), today, period, days, rooms: rooms.map((r) => ({ ...r, free: availability.find((a) => a.id === r.id)?.free ?? days.map(() => 0) })) };
}
export async function getPromotions() {
  const viewer = await authorize("operations", "view");
  return { sample: isSample("cloudbeds"), today: cancunNow().date, promotions: await cloudbeds.promotions(), manual: await store.read("promotions"), ribbon: ribbonSettings((await store.read("agendaSettings"))[0]), can: { create: can(viewer, "operations", "create"), edit: can(viewer, "operations", "edit"), delete: can(viewer, "operations", "delete") } };
}
/** 14 noches. Las fechas pasadas empiezan hoy. */
export async function getAvailability(from?: string) {
  await authorize("operations", "view");
  const today = cancunNow().date;
  const start = from && isDate(from) && from > today ? from : today;
  const days = Array.from({ length: 14 }, (_, i) => addDays(start, i));
  return { sample: isSample("cloudbeds"), today, days, rooms: await cloudbeds.availability(days) };
}
/** Solo para Home, que ya revisa cada permiso. */
export const hostelToday = async () => homeSample;
