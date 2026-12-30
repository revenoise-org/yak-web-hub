import type { BlockType } from "@/lib/data/types";

/** Qué campos tiene cada bloque. De aquí salen el editor, la validación y las pruebas. */
export interface BlockDef {
  texts: readonly string[];
  media?: readonly ("image" | "video")[];
  links?: readonly string[];
  item?: { texts: readonly string[]; plain?: readonly string[]; media?: boolean; price?: boolean; schedule?: boolean; /** Galería, tipo y qué incluye. */ room?: boolean };
}

export const blockDefs: Record<BlockType, BlockDef> = {
  hero: { texts: ["title", "text"], media: ["image", "video"] },
  page_title: { texts: ["title", "text"] },
  direct: { texts: ["title", "text", "button"] },
  activities_preview: { texts: ["title", "text", "button"] },
  tours_preview: { texts: ["title", "text", "button"] },
  rooms_preview: { texts: ["title", "text", "button"] },
  // La lista sale de Cloudbeds.
  amenities: { texts: ["title", "text"] },
  lagoon: { texts: ["title", "text"], media: ["image"] },
  location: { texts: ["title", "text", "button"] },
  reviews: { texts: ["title"], item: { texts: [], plain: ["quote", "author", "source", "url"] } },
  faq: { texts: ["title"], item: { texts: ["question", "answer"] } },
  activities_list: { texts: [], item: { texts: ["name", "text"], media: true, price: true, schedule: true } },
  rooms_list: { texts: [], item: { texts: ["name", "text"], media: true, room: true } },
  tours_list: { texts: [], item: { texts: ["name", "text", "priceNote", "button"], plain: ["link"], media: true, price: true } },
  gallery: { texts: [], item: { texts: ["caption"], media: true } },
  // Las promos y la agenda salen del Hub, en Agenda.
  promos: { texts: ["title"] },
  agenda: { texts: ["title", "text"] },
  menu: { texts: ["title", "text", "button"], media: ["image"], links: ["menu"], item: { texts: ["name", "text"], price: true } },
  table_form: { texts: ["title", "text"] },
  groups: { texts: ["title", "text", "button"], media: ["image"], links: ["button"] },
  contact: { texts: ["title", "text"] },
  engine: { texts: ["title", "text", "button"] },
  legal: { texts: [], item: { texts: ["title", "text"] } },
  site: { texts: [], links: ["whatsapp", "instagram", "facebook", "tiktok", "map", "booking"] },
};
