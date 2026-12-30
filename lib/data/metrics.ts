import "server-only";
import { homeSample } from "@/data/seed/home";
import { cancunNow } from "@/lib/agenda/week";
import { cloudbeds, ga4, isSample, metricool } from "@/lib/integrations";
import type { StayReport } from "@/lib/integrations/types";
import { fieldAccess } from "@/lib/permissions/check";
import { addDays, isDate } from "@/lib/web/booking";
import { authorize } from "./index";

/** Métricas y Operación. Los ingresos del hostal se quitan aquí si la persona no puede verlos. */
export const SPANS = [7, 28, 90] as const;
/** Termina ayer, porque hoy aún no se completa. Se compara con el periodo anterior del mismo largo. */
export function spans(value?: string) {
  const days = SPANS.find((d) => String(d) === value) ?? 28;
  const to = addDays(cancunNow().date, -1), from = addDays(to, 1 - days);
  return { days, range: { from, to }, previous: { from: addDays(from, -days), to: addDays(from, -1) } };
}
async function compare<T extends object>(value: string | undefined, read: (r: { from: string; to: string }) => Promise<T>) {
  const s = spans(value);
  const [now, before] = await Promise.all([read(s.range), read(s.previous)]);
  return { span: s.days, range: s.range, now, before };
}

export async function webMetrics(span?: string) {
  await authorize("metrics", "view");
  const r = await compare(span, ga4.report);
  return { sample: isSample("ga4"), ...r, days: r.now.days, funnel: r.now.funnel };
}
export async function adsMetrics(span?: string) {
  await authorize("metrics", "view");
  return { sample: isSample("metricool"), ...(await compare(span, metricool.ads)) };
}
export async function organicMetrics(span?: string) {
  await authorize("metrics", "view");
  return { sample: isSample("metricool"), ...(await compare(span, metricool.organic)) };
}
export async function operationMetrics(span?: string) {
  const viewer = await authorize("metrics", "view");
  const showIncome = fieldAccess(viewer, "income") === "all";
  const read = async (range: { from: string; to: string }): Promise<StayReport> => {
    const { revenue, adr, ...rest } = await cloudbeds.stays(range);
    return showIncome ? { ...rest, revenue, adr } : rest;
  };
  return { sample: isSample("cloudbeds"), showIncome, ...(await compare(span, read)) };
}

export async function getRooms() {
  await authorize("operations", "view");
  return { sample: isSample("cloudbeds"), rooms: await cloudbeds.rooms() };
}
export async function getPromotions() {
  await authorize("operations", "view");
  return { sample: isSample("cloudbeds"), today: cancunNow().date, promotions: await cloudbeds.promotions() };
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
