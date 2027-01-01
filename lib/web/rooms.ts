import type { WebItem, WebLang, WebPage } from "@/lib/data/types";
import { pickText } from "./localized";

/** Cada habitación tiene su página dentro de esta. */
export const ROOMS_PAGE = "rooms";
/** Texto para una dirección: sin acentos, signos ni espacios. */
export const slugify = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

type Named = Pick<WebItem, "id" | "texts">;
const named = (item: Named, lang: WebLang) => slugify(pickText(item.texts.name, lang)) || slugify(item.id);
/** Dirección de una habitación: su nombre en ese idioma. Si otra anterior se llama igual, agrega su id. */
export function roomSlug(item: Named, rooms: Named[], lang: WebLang = "en"): string {
  const own = named(item, lang);
  return rooms.find((r) => named(r, lang) === own)?.id === item.id ? own : `${own}-${slugify(item.id).slice(0, 8)}`;
}
export const roomPath = (item: Named, rooms: Named[], lang: WebLang = "en") => `${ROOMS_PAGE}/${roomSlug(item, rooms, lang)}`;
export function roomsOf(content: { lists: { rooms: WebPage["blocks"] } }): WebItem[] {
  return content.lists.rooms.flatMap((b) => (b.type === "rooms_list" ? (b.items ?? []) : []));
}
/** "rooms/suite-laguna" → su ficha. También abre con su nombre en inglés, que es el de los enlaces de antes. */
export function findRoom(content: Parameters<typeof roomsOf>[0], path: string, lang: WebLang = "en"): WebItem | undefined {
  const [page, slug, more] = path.split("/");
  if (page !== ROOMS_PAGE || !slug || more) return undefined;
  const rooms = roomsOf(content);
  return rooms.find((r) => roomSlug(r, rooms, lang) === slug) ?? rooms.find((r) => roomSlug(r, rooms) === slug);
}
