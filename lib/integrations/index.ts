import "server-only";
import type { Provider } from "@/lib/data/types";
import { houseToday } from "@/lib/web/booking";
import { brandFiles } from "./drive";
import * as sample from "./sample";
import type { DateRange } from "./types";

/**
 * Conexiones externas. Google Drive ya es real (./drive), y Cloudbeds lo es para la web (./cloudbeds). Lo de aquí, para Operación y Métricas, da datos de ejemplo; en la fase 7 cada función llama al servicio real.
 * Ninguna recibe la marca de Metricool: se toma de YAK_METRICOOL_BRAND_ID, aquí en el servidor.
 */
export const isSample = (provider: Provider) => provider !== "google_drive" && provider !== "pagespeed";
export const ga4 = { report: async (range: DateRange) => sample.webReport(range) };
export const metricool = { ads: async (range: DateRange) => sample.adsReport(range), organic: async (range: DateRange) => sample.organicReport(range) };
export const cloudbeds = {
  stays: async (range: DateRange) => sample.stayReport(range),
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
  { id: "pagespeed", vars: [{ name: "YAK_PAGESPEED_API_KEY", secret: true }] },
];
/** Una prueba ligera de cada conexión, para Monitoreo. */
export const checks: Partial<Record<Provider, () => Promise<unknown>>> = {
  cloudbeds: () => cloudbeds.rooms(),
  metricool: () => metricool.organic({ from: "2026-12-01", to: "2026-12-01" }),
  ga4: () => ga4.report({ from: "2026-12-01", to: "2026-12-01" }),
  /** `null`: falta poner sus llaves. */
  google_drive: brandFiles,
};
