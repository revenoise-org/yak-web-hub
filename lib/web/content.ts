import type { WebPage } from "@/lib/data/types";

/** Orden de las páginas en el editor y el sitemap. "site" guarda los enlaces generales y no es una página. */
export const PAGE_SLUGS = ["home", "activities", "rooms", "experiences", "gallery", "restaurant", "groups", "contact", "book", "privacy", "cookies"] as const;
export type PageSlug = (typeof PAGE_SLUGS)[number];

export const isPageSlug = (slug: string): slug is PageSlug => (PAGE_SLUGS as readonly string[]).includes(slug);
export const pagePath = (slug: string) => (slug === "home" ? "" : `/${slug}`);

/** Agrega a una página guardada los bloques que el proyecto sumó después, en su lugar original. */
export function withNewBlocks(page: WebPage, initial: WebPage): WebPage {
  const blocks = [...page.blocks];
  initial.blocks.forEach((b, i) => {
    if (blocks.some((x) => x.id === b.id)) return;
    const before = blocks.findIndex((x) => x.id === initial.blocks[i - 1]?.id);
    blocks.splice(before + 1, 0, b);
  });
  return blocks.length === page.blocks.length ? page : { ...page, blocks };
}

/** Lo que puede salir al público: sin bloques ni fichas ocultas, y nunca reseñas de ejemplo. */
export function publicPage(page: WebPage): WebPage {
  const blocks = page.blocks.filter((b) => b.visible).map((b) => (b.items ? { ...b, items: b.items.filter((i) => i.visible && !i.example) } : b));
  return { ...page, blocks: blocks.filter((b) => b.type !== "reviews" || b.items?.length) };
}
