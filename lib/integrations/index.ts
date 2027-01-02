import "server-only";
import type { Provider } from "@/lib/data/types";
import { addDays, houseToday } from "@/lib/web/booking";
import * as real from "./cloudbeds";
import { brandFiles } from "./drive";
import { checkFolder } from "./flyer-drive";
import * as ga4Real from "./ga4";
import * as metricoolReal from "./metricool";
import * as sample from "./sample";
import type { DateRange } from "./types";

/**
 * Conexiones externas. Métricas lee Cloudbeds, Metricool y Google Analytics de verdad en cuanto sus llaves están puestas; mientras, da datos de ejemplo.
 * Cuartos, Disponibilidad y Promociones siguen con ejemplos. Nadie elige la marca de Metricool: sale de YAK_METRICOOL_BRAND_ID.
 */
export async function isSample(provider: Provider): Promise<boolean> {
  return provider === "cloudbeds" ? !(await real.isConnected()) : provider === "metricool" ? !(await metricoolReal.isConnected()) : provider === "ga4" ? !(await ga4Real.isConnected()) : provider === "google_calendar";
}
export const ga4 = { report: async (range: DateRange) => (await ga4Real.report(range)) ?? sample.webReport(range) };
export const metricool = { ads: async (range: DateRange) => (await metricoolReal.ads(range)) ?? sample.adsReport(range), organic: async (range: DateRange, how?: { light?: boolean }) => (await metricoolReal.organic(range, how)) ?? sample.organicReport(range) };
export const cloudbeds = {
  stays: async (range: DateRange) => (await real.stays(range)) ?? sample.stayReport(range),
  rooms: async () => sample.rooms,
  promotions: async () => sample.promotions,
  availability: async (days: string[]) => sample.rooms.map((r) => ({ id: r.id, name: r.name, units: r.units, free: days.map((d) => sample.freeOn(r, d)) })),
};

/** Reuniones de la persona. Google Calendar se conecta en la fase 8. */
export const calendar = { events: async (_userId: string) => sample.calendarEvents(houseToday()) };

/** Nombres en .env.local. `secret`: solo se muestran sus últimos 4 caracteres. */
export const providers: { id: Provider; vars: { name: string; secret: boolean }[] }[] = [
  { id: "cloudbeds", vars: [{ name: "YAK_CLOUDBEDS_API_KEY", secret: true }, { name: "YAK_CLOUDBEDS_PROPERTY_ID", secret: false }] },
  { id: "metricool", vars: [{ name: "YAK_METRICOOL_TOKEN", secret: true }, { name: "YAK_METRICOOL_USER_ID", secret: false }, { name: "YAK_METRICOOL_BRAND_ID", secret: false }] },
  { id: "ga4", vars: [{ name: "YAK_GA4_PROPERTY_ID", secret: false }, { name: "YAK_GA4_CLIENT_EMAIL", secret: false }, { name: "YAK_GA4_PRIVATE_KEY", secret: true }] },
  { id: "google_drive", vars: [{ name: "YAK_DRIVE_API_KEY", secret: true }, { name: "YAK_DRIVE_FOLDER_ID", secret: false }] },
  { id: "google_flyers", vars: [{ name: "YAK_FLYERS_FOLDER_ID", secret: false }, { name: "YAK_FLYERS_CLIENT_EMAIL", secret: false }, { name: "YAK_FLYERS_PRIVATE_KEY", secret: true }] },
  { id: "pagespeed", vars: [{ name: "YAK_PAGESPEED_API_KEY", secret: true }] },
];
/** Una prueba de cada conexión, para Monitoreo. `null`: falta poner sus llaves. */
const yesterday = () => { const d = addDays(houseToday(), -1); return { from: d, to: d }; };
export const checks: Partial<Record<Provider, () => Promise<unknown>>> = {
  cloudbeds: () => real.stays(yesterday()),
  metricool: () => metricoolReal.organic(yesterday(), { light: true }),
  ga4: () => ga4Real.report(yesterday()),
  google_drive: brandFiles,
  google_flyers: checkFolder,
};
