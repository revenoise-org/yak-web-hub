import "server-only";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { seed } from "@/data/seed";
import { publicAgenda, publicPromos, type PublicAgenda, type PublicPromo } from "@/lib/agenda/public";
import { cancunNow } from "@/lib/agenda/week";
import { publicPage, withNewBlocks } from "@/lib/web/content";
import { publicRibbon, type PublicRibbon } from "@/lib/hub/ribbon";
import { cloudbeds } from "@/lib/integrations";
import type { Amenity } from "@/lib/web/house";
import type { TableData } from "@/lib/web/table-form";
import { notifyWho } from "./notifications";
import { systemStore } from "./store";
import type { MediaFile, WebPage, WebRecord } from "./types";

/** Contenido público: no usa sesión, así las páginas se pueden preparar una sola vez. */

/** Una página guardada, con los bloques que el proyecto haya agregado después. */
export function currentRecord(initial: WebRecord, saved: WebRecord[]): WebRecord {
  const r = saved.find((s) => s.slug === initial.slug);
  return r ? { ...r, published: withNewBlocks(r.published, initial.published), ...(r.draft && { draft: withNewBlocks(r.draft, initial.published) }) } : initial;
}

export async function readRecords(): Promise<WebRecord[]> {
  const saved = await systemStore.read("web");
  return seed.web.map((initial) => currentRecord(initial, saved));
}

/** Las fotos iniciales siempre están, aunque ya se hayan subido otras. */
export async function listMedia(): Promise<MediaFile[]> {
  const saved = await systemStore.read("media");
  return [...seed.media.filter((m) => !saved.some((s) => s.id === m.id)), ...saved];
}

export interface SiteContent {
  page?: WebPage;
  site: Record<string, string>;
  /** Fichas que Inicio toma de otras páginas. */
  lists: { activities: WebPage["blocks"]; rooms: WebPage["blocks"]; experiences: WebPage["blocks"] };
  media: Record<string, MediaFile>;
  amenities: Amenity[];
  /** Semana activa, sin nada interno. `null`: no hay o ya terminó. */
  agenda: PublicAgenda | null;
  promos: PublicPromo[];
  /** Listón de promociones. `null`: apagado o sin promociones vigentes. */
  ribbon: PublicRibbon | null;
}

/** Agenda y promos con solo lo público. */
export async function readPublicAgenda() {
  const [weeks, slots, activities, events, catalog, talents, promos, settings, promotions] = await Promise.all([
    systemStore.read("weeks"), systemStore.read("slots"), systemStore.read("activities"), systemStore.read("events"), systemStore.read("catalog"), systemStore.read("talents"), systemStore.read("promos"), systemStore.read("agendaSettings"), systemStore.read("promotions"),
  ]);
  const today = cancunNow().date;
  return { agenda: publicAgenda({ weeks, slots, activities, events, catalog, talents, settings: settings[0] }, today), promos: publicPromos(promos, settings[0], today), ribbon: publicRibbon(promotions, settings[0], today) };
}

export async function composeContent(slug: string, pick: (record: WebRecord) => WebPage): Promise<SiteContent> {
  const [records, media, agenda, amenities] = await Promise.all([readRecords(), listMedia(), readPublicAgenda(), cloudbeds.amenities()]);
  const get = (s: string) => {
    const record = records.find((r) => r.slug === s);
    return record && publicPage(pick(record));
  };
  return {
    page: get(slug),
    site: get("site")?.blocks[0]?.links ?? {},
    lists: { activities: get("activities")?.blocks ?? [], rooms: get("rooms")?.blocks ?? [], experiences: get("experiences")?.blocks ?? [] },
    media: Object.fromEntries(media.map((m) => [m.id, m])),
    amenities,
    ...agenda,
  };
}

export const getPublicContent = (slug: string) => composeContent(slug, (r) => r.published);

export async function createTableReservation(data: TableData): Promise<void> {
  const now = new Date().toISOString();
  await systemStore.add("tables", [{ id: randomUUID(), ...data, status: "pending" as const, createdAt: now, updatedAt: now }]);
  const { name, people, date, time } = data;
  await notifyWho("table_reservations", "edit", { path: "/operations/tables", text: {
    es: `Nueva reservación de mesa: ${name}, ${people} personas, ${date} ${time}`,
    en: `New table reservation: ${name}, ${people} people, ${date} ${time}`,
  } });
}

/** Vuelve a preparar las páginas públicas después de un cambio. */
export const refreshWeb = () => { revalidatePath("/web/[lang]", "layout"); revalidatePath("/web/sitemap.xml"); };
