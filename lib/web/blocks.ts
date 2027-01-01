import type { Area } from "@/client/areas";
import { SOCIALS } from "./social";
import type { BlockBadge, BlockType, WebBlock } from "@/lib/data/types";

/** Qué campos tiene cada bloque. De aquí salen el editor, la validación y las pruebas. */
export interface BlockDef {
  texts: readonly string[];
  media?: readonly ("image" | "video")[];
  links?: readonly string[];
  /** Datos sin traducir. Los que terminan en "Time", "In" u "Out" son horas. */
  facts?: readonly string[];
  /** Se puede apagar y elegir qué días funciona. */
  schedule?: boolean;
  /** Submarca que lleva la sección. "": puede llevar una, pero de entrada no. */
  badge?: Area | "";
  item?: { texts: readonly string[]; plain?: readonly string[]; media?: boolean; price?: boolean; schedule?: boolean; /** Galería, tipo y qué incluye. */ room?: boolean; /** Título y descripción propios para buscadores. */ seo?: boolean; /** Páginas del menú: no se agregan ni se quitan, solo cambian de lugar, nombre y dónde salen. */ nav?: boolean; /** Con dibujo. */ icon?: boolean; /** Una ficha por foto de la biblioteca. */ photos?: boolean; /** Puntos del mapa. */ map?: boolean; /** Entradas del blog: fecha, autor y página propia. */ post?: boolean };
  /** Apariencia de toda la web: se enciende o se apaga. */
  look?: boolean;
}

export const WORD_GROUPS = {
  booking: ["payText", "roomTitle", "roomNote", "roomButton", "totalNote", "noPriceText", "noRoomsText", "cancelText", "safetyText"],
  cookies: ["cookieText", "cookieAccept", "cookieReject", "cookieSettings"],
} as const;

export const blockDefs: Record<BlockType, BlockDef> = {
  hero: { texts: ["title", "text"], media: ["image", "video"] },
  page_title: { texts: ["title", "text"] },
  // Va dentro de la barra de fechas, no como franja aparte.
  direct: { texts: ["title", "text"] },
  activities_preview: { texts: ["title", "text", "button"], badge: "days" },
  tours_preview: { texts: ["title", "text", "button"], badge: "tours" },
  rooms_preview: { texts: ["title", "text", "button"], badge: "rooms" },
  // La lista sale de Configuración de la web.
  amenities: { texts: ["title", "text"], badge: "" },
  lagoon: { texts: ["title", "text"], media: ["image"], badge: "dock" },
  location: { texts: ["title", "text", "button"] },
  reviews: { texts: ["title"], item: { texts: [], plain: ["quote", "author", "source", "url"] } },
  faq: { texts: ["title"], item: { texts: ["question", "answer"] } },
  // Página de preguntas: primero salen las de Inicio y luego estas.
  faq_list: { texts: [], item: { texts: ["question", "answer"] } },
  // Por qué quedarse aquí: una foto y una promesa por ficha.
  reasons: { texts: ["title"], item: { texts: ["name", "text"], media: true } },
  activities_list: { texts: [], item: { texts: ["name", "text"], media: true, price: true, schedule: true } },
  rooms_list: { texts: [], item: { texts: ["name", "text"], plain: ["people", "cloudbedsId", "code"], media: true, room: true, seo: true } },
  tours_list: { texts: [], item: { texts: ["name", "text", "priceNote", "button"], plain: ["link"], media: true, price: true } },
  // Blog. Cada entrada tiene su página: `lib/web/posts.ts`.
  posts_list: { texts: [], item: { texts: ["name", "text", "body"], plain: ["date", "author"], media: true, post: true, seo: true } },
  posts_preview: { texts: ["title", "button"] },
  gallery: { texts: [], item: { texts: ["caption"], media: true } },
  // Las promos y la agenda salen del Hub, en Agenda.
  promos: { texts: ["title"], badge: "bar" },
  agenda: { texts: ["title", "text"], badge: "" },
  agenda_preview: { texts: ["title", "button"] },
  menu: { texts: ["title", "text", "button"], media: ["image"], links: ["menu"], facts: ["openTime", "closeTime"], badge: "kitchen", item: { texts: ["name", "text"], price: true } },
  table_form: { texts: ["title", "text"], facts: ["fromTime", "untilTime", "maxPeople"], schedule: true },
  groups: { texts: ["title", "text", "button"], media: ["image"], links: ["button"] },
  contact: { texts: ["title", "text"] },
  engine: { texts: ["cardTitle", "cardText", "button"] },
  legal: { texts: [], item: { texts: ["title", "text"] } },
  site: { texts: [], links: ["whatsapp", ...SOCIALS.map((s) => s.id), "map", "booking"], facts: ["checkIn", "checkOut", "street", "postalCode", "city", "region", "phone", "email", "businessName", "businessType", "priceRange", "geo"] },
  // Menú y pie de página, en todas las páginas.
  site_services: { texts: [], item: { texts: ["name"], icon: true } },
  // Frases de la reserva y del aviso de cookies: `lib/web/words.ts`.
  site_words: { texts: Object.values(WORD_GROUPS).flat() },
  // Descripción de cada foto, para Google y para quien no la ve.
  site_photos: { texts: [], item: { texts: ["alt"], photos: true } },
  site_map: { texts: ["mapAlt"], facts: ["homeX", "homeY"], item: { texts: ["name"], map: true } },
  // Brillo suave en los fondos: encendido o apagado (`off`).
  site_look: { texts: [], look: true },
  site_frame: { texts: ["title", "text"], item: { texts: ["name"], nav: true } },
};

export const BADGE_SIDES = ["left", "right"] as const, BADGE_SIZES = ["s", "m", "l"] as const;
/** El sticker que le toca a una sección; `null` si no lleva. */
export function badgeOf(block: WebBlock): (BlockBadge & { area: Area }) | null {
  const area = (block.badge?.area ?? blockDefs[block.type].badge ?? "") as Area | "";
  return area ? { area, side: block.badge?.side ?? "left", size: block.badge?.size ?? "m" } : null;
}
export const isTimeFact = (key: string) => /(Time|In|Out)$/.test(key);

/** Lo que se llena en Configuración de la web. Cada pestaña es un bloque de una página: no hay copias. `only`: qué campos enseña, si el bloque se reparte en varias. */
export const HOUSE_BLOCKS = [
  { id: "house", slug: "site", block: "links", type: "site", only: ["checkIn", "checkOut", "street", "postalCode", "city", "region", "map", "booking"] },
  { id: "business", slug: "site", block: "links", type: "site", only: ["businessName", "businessType", "priceRange", "geo"] },
  { id: "map", slug: "site", block: "map", type: "site_map" },
  { id: "services", slug: "site", block: "services", type: "site_services" },
  { id: "contact", slug: "site", block: "links", type: "site", only: ["whatsapp", "phone", "email", ...SOCIALS.map((s) => s.id)] },
  { id: "rooms", slug: "rooms", block: "list", type: "rooms_list" }, { id: "experiences", slug: "experiences", block: "list", type: "tours_list" },
  { id: "activities", slug: "activities", block: "list", type: "activities_list" }, { id: "restaurant", slug: "restaurant", block: "menu", type: "menu" }, { id: "tables", slug: "restaurant", block: "table", type: "table_form" },
  { id: "blog", slug: "blog", block: "list", type: "posts_list" }, { id: "rules", slug: "rules", block: "rules", type: "legal" },
  { id: "words", slug: "site", block: "words", type: "site_words" }, { id: "photos", slug: "site", block: "photos", type: "site_photos" }, { id: "look", slug: "site", block: "look", type: "site_look" },
  { id: "frame", slug: "site", block: "frame", type: "site_frame" },
] as const satisfies readonly { id: string; slug: string; block: string; type: BlockType; only?: readonly string[] }[];
export type HouseTab = (typeof HOUSE_BLOCKS)[number]["id"];
/** Pestañas de Configuración de la web. Buscadores junta todas las páginas. */
export const WEB_TABS = [...HOUSE_BLOCKS.map((h) => h.id), "seo"] as const;
export type WebTab = HouseTab | "seo";
