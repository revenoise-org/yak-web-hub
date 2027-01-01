import "server-only";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { seed } from "@/data/seed";
import { publicAgenda, publicPromos, type PublicAgenda, type PublicPromo } from "@/lib/agenda/public";
import { houseNow } from "@/lib/agenda/week";
import { publicPage, withNewBlocks } from "@/lib/web/content";
import { BLOG_PAGE, postsOf } from "@/lib/web/posts";
import { publicRibbon, type PublicRibbon } from "@/lib/hub/ribbon";
import type { TrackingIds } from "@/lib/web/tracking";
import { tableRules, type TableData, type TableRules } from "@/lib/web/table-form";
import { notifyWho } from "./notifications";
import { systemStore } from "./store";
import { publicTracking } from "./tracking";
import type { MediaFile, WebBlock, WebItem, WebPage, WebRecord } from "./types";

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
  /** Enlaces generales, horarios y dirección de la casa. */
  site: Record<string, string>;
  /** Textos del pie y páginas del menú, en orden. */
  frame?: WebBlock;
  /** Foto al compartir, para las páginas sin una propia. */
  shareImage?: string;
  /** Fichas que Inicio toma de otras páginas. */
  lists: { activities: WebPage["blocks"]; rooms: WebPage["blocks"]; experiences: WebPage["blocks"]; posts: WebPage["blocks"]; faq: WebPage["blocks"] };
  /** Brillo suave en los fondos. */
  glow: boolean;
  media: Record<string, MediaFile>;
  /** Servicios de la casa. */
  services: WebItem[];
  /** Frases cambiadas en el Hub, y descripción de las fotos. Se aplican con `webTexts` y `withAlts`. */
  words?: WebBlock; photos?: WebBlock;
  /** Mapa: dónde está la casa y los puntos. */
  map?: WebBlock;
  /** Los buscadores pueden guardar la web. */
  listed: boolean;
  /** Si el formulario de mesa puede guardar solicitudes. */
  tables: boolean;
  /** Identificadores de medición. Son públicos: los tokens nunca salen del servidor. */
  tracking: TrackingIds;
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
  const today = houseNow().date;
  return { agenda: publicAgenda({ weeks, slots, activities, events, catalog, talents, settings: settings[0] }, today), promos: publicPromos(promos, settings[0], today), ribbon: publicRibbon(promotions, settings[0], today) };
}

export async function composeContent(slug: string, pick: (record: WebRecord) => WebPage): Promise<SiteContent> {
  const [records, media, agenda, tracking] = await Promise.all([readRecords(), listMedia(), readPublicAgenda(), publicTracking()]);
  const get = (s: string) => {
    const record = records.find((r) => r.slug === s);
    return record && publicPage(pick(record));
  };
  const posts = get(BLOG_PAGE)?.blocks ?? [], hasPosts = postsOf({ lists: { posts } }, houseNow().date).length > 0;
  const general = get("site"), house = general?.blocks.find((b) => b.type === "site");
  return {
    page: get(slug),
    site: { ...house?.facts, ...house?.links },
    // El blog entra al menú con su primera entrada.
    frame: general?.blocks.filter((b) => b.type === "site_frame").map((b) => (hasPosts ? b : { ...b, items: b.items?.filter((i) => i.id !== BLOG_PAGE) }))[0],
    shareImage: general?.seoImage,
    lists: { activities: get("activities")?.blocks ?? [], rooms: get("rooms")?.blocks ?? [], experiences: get("experiences")?.blocks ?? [], posts, faq: get("home")?.blocks.filter((b) => b.type === "faq") ?? [] },
    glow: general?.blocks.some((b) => b.type === "site_look" && !b.off) ?? false,
    media: Object.fromEntries(media.map((m) => [m.id, m])),
    services: general?.blocks.find((b) => b.type === "site_services")?.items ?? [],
    words: general?.blocks.find((b) => b.type === "site_words"),
    photos: general?.blocks.find((b) => b.type === "site_photos"),
    map: general?.blocks.find((b) => b.type === "site_map"),
    listed: !!general?.listed,
    tables: tablesOpen(),
    tracking,
    ...agenda,
  };
}

export const getPublicContent = (slug: string) => composeContent(slug, (r) => r.published);

/** Ícono de la pestaña del navegador, si se eligió uno en el Hub. */
export async function getSiteIcon(): Promise<MediaFile | undefined> {
  const [records, media] = await Promise.all([readRecords(), listMedia()]);
  const id = records.find((r) => r.slug === "site")?.published.icon;
  return id ? media.find((m) => m.id === id) : undefined;
}

/** Código de Search Console y si la web puede salir en buscadores. */
export async function getSiteSearch(): Promise<{ google?: string; listed: boolean }> {
  const site = (await readRecords()).find((r) => r.slug === "site")?.published;
  return { google: site?.google, listed: !!site?.listed };
}

/** En internet no se guardan datos de visitantes hasta abrirlo: faltan respaldos y cerrar las pruebas de acceso. */
export const tablesOpen = () => !process.env.VERCEL || process.env.YAK_TABLES_OPEN === "true";
/** Reglas del formulario publicado. `null`: está cerrado, apagado u oculto. */
export async function getTableRules(): Promise<TableRules | null> {
  const block = (await readRecords()).find((r) => r.slug === "restaurant")?.published.blocks.find((b) => b.type === "table_form");
  return block?.visible && !block.off && tablesOpen() ? tableRules(block) : null;
}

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
export const refreshWeb = () => { revalidatePath("/web/[lang]", "layout"); revalidatePath("/web/sitemap.xml"); revalidatePath("/web/icon.png"); revalidatePath("/web/robots.txt"); revalidatePath("/web/llms.txt"); };
