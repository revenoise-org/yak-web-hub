import "server-only";
import { randomUUID } from "node:crypto";
import { seed } from "@/data/seed";
import { publicPage } from "@/lib/web/content";
import type { TableData } from "@/lib/web/table-form";
import { notifyWho } from "./notifications";
import { store } from "./store";
import type { MediaFile, WebPage, WebRecord } from "./types";

/** Contenido público: no usa sesión, así las páginas se pueden preparar una sola vez. */

/** Páginas guardadas, más las que el proyecto haya agregado después. */
export async function readRecords(): Promise<WebRecord[]> {
  const saved = await store.read("web");
  return seed.web.map((initial) => saved.find((r) => r.slug === initial.slug) ?? initial);
}

export interface SiteContent {
  page?: WebPage;
  site: Record<string, string>;
  /** Fichas que Inicio toma de otras páginas. */
  lists: { activities: WebPage["blocks"]; rooms: WebPage["blocks"]; experiences: WebPage["blocks"] };
  media: Record<string, MediaFile>;
}

export async function composeContent(slug: string, pick: (record: WebRecord) => WebPage): Promise<SiteContent> {
  const [records, media] = await Promise.all([readRecords(), store.read("media")]);
  const get = (s: string) => {
    const record = records.find((r) => r.slug === s);
    return record && publicPage(pick(record));
  };
  return {
    page: get(slug),
    site: get("site")?.blocks[0]?.links ?? {},
    lists: { activities: get("activities")?.blocks ?? [], rooms: get("rooms")?.blocks ?? [], experiences: get("experiences")?.blocks ?? [] },
    media: Object.fromEntries(media.map((m) => [m.id, m])),
  };
}

export const getPublicContent = (slug: string) => composeContent(slug, (r) => r.published);

export async function createTableReservation(data: TableData): Promise<void> {
  const now = new Date().toISOString();
  await store.update("tables", (rows) => [...rows, { id: randomUUID(), ...data, status: "pending" as const, createdAt: now, updatedAt: now }]);
  const { name, people, date, time } = data;
  await notifyWho("table_reservations", "edit", { path: "/operations/tables", text: {
    es: `Nueva reservación de mesa: ${name}, ${people} personas, ${date} ${time}`,
    en: `New table reservation: ${name}, ${people} people, ${date} ${time}`,
  } });
}
