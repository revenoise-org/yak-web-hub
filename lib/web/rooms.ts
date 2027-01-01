import type { WebItem, WebPage } from "@/lib/data/types";
import { pickText } from "./localized";

/** Cada habitación tiene su página dentro de esta. */
export const ROOMS_PAGE = "rooms";
/** Texto para una dirección: sin acentos, signos ni espacios. */
export const slugify = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

const named = (item: WebItem) => slugify(pickText(item.texts.name, "en")) || slugify(item.id);
/** Dirección de una habitación, igual en los 7 idiomas: su nombre en inglés. Si otra anterior se llama igual, agrega su id. */
export const roomSlug = (item: WebItem, rooms: WebItem[]) => (rooms.find((r) => named(r) === named(item))?.id === item.id ? named(item) : `${named(item)}-${slugify(item.id).slice(0, 8)}`);
export const roomPath = (item: WebItem, rooms: WebItem[]) => `${ROOMS_PAGE}/${roomSlug(item, rooms)}`;
export function roomsOf(content: { lists: { rooms: WebPage["blocks"] } }): WebItem[] {
  return content.lists.rooms.flatMap((b) => (b.type === "rooms_list" ? (b.items ?? []) : []));
}
/** "rooms/lagoon-suite" → su ficha. */
export function findRoom(content: Parameters<typeof roomsOf>[0], path: string): WebItem | undefined {
  const [page, slug, more] = path.split("/");
  if (page !== ROOMS_PAGE || !slug || more) return undefined;
  const rooms = roomsOf(content);
  return rooms.find((r) => roomSlug(r, rooms) === slug);
}
