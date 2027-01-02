import type { Localized, WebPage } from "@/lib/data/types";
import { arranged, refreshed } from "./retired";

/** Orden de las páginas en el editor y el sitemap. "site" guarda los enlaces generales y no es una página. */
export const PAGE_SLUGS = ["home", "activities", "rooms", "experiences", "gallery", "restaurant", "groups", "contact", "faq", "blog", "book", "rules", "privacy", "cookies"] as const;
export type PageSlug = (typeof PAGE_SLUGS)[number];

/** Páginas que pueden salir en el menú y en el pie. Reservar tiene su propio botón y las legales van aparte. */
export const NAV_PAGES = ["home", "rooms", "activities", "experiences", "restaurant", "gallery", "groups", "contact", "faq", "blog"] as const satisfies readonly PageSlug[];
export type NavPage = (typeof NAV_PAGES)[number];
export const NAV_PLACES = ["menu", "footer"] as const;

export const isPageSlug = (slug: string): slug is PageSlug => (PAGE_SLUGS as readonly string[]).includes(slug);
export const pagePath = (slug: string) => (slug === "home" ? "" : `/${slug}`);

/** Los textos de un bloque o de una ficha, con los iniciales retirados ya al día. Sin cambios, regresa los mismos. */
function renewed(saved: Record<string, Localized>, first?: Record<string, Localized>) {
  const now = Object.fromEntries(Object.entries(saved).map(([k, v]) => [k, refreshed(v, first?.[k])]));
  return Object.keys(now).some((k) => now[k] !== saved[k]) ? now : saved;
}

/** Agrega a una página guardada los bloques y los campos que el proyecto sumó después, en su lugar original. Si nadie movió ni cambió lo inicial, llega también el orden y los textos nuevos. */
export function withNewBlocks(page: WebPage, initial: WebPage): WebPage {
  const blocks = page.blocks.map((saved) => {
    const first = initial.blocks.find((x) => x.id === saved.id && x.type === saved.type);
    // El menú siempre trae todas las páginas, también las que se sumaron después.
    const newPages = saved.type === "site_frame" ? (first?.items ?? []).filter((i) => !saved.items?.some((x) => x.id === i.id)) : [];
    // Un servicio que se sumó después llega una vez; si luego se quita, no regresa.
    const newServices = saved.type === "site_services" && !saved.features ? (first?.items ?? []).filter((i) => first?.features?.includes(i.id) && !saved.items?.some((x) => x.id === i.id || x.plain.icon === i.plain.icon)) : [];
    const more = [...newPages, ...newServices];
    const texts = renewed(saved.texts, first?.texts);
    const items = saved.items?.map((i) => { const now = renewed(i.texts, first?.items?.find((x) => x.id === i.id)?.texts); return now === i.texts ? i : { ...i, texts: now }; });
    const fresh = texts === saved.texts && !items?.some((i, n) => i !== saved.items![n]) ? saved : { ...saved, texts, ...(items && { items }) };
    const b = more.length ? { ...fresh, items: [...(fresh.items ?? []), ...more] } : fresh;
    const lacks = (k: "texts" | "facts") => Object.keys(first?.[k] ?? {}).some((key) => !(key in (b[k] ?? {})));
    if (!first || (!lacks("texts") && !lacks("facts") && !(first.features && !b.features))) return b;
    return { ...b, texts: { ...first.texts, ...b.texts }, ...(first.facts && { facts: { ...first.facts, ...b.facts } }), ...(first.features && { features: b.features ?? first.features }) };
  });
  initial.blocks.forEach((b, i) => {
    if (blocks.some((x) => x.id === b.id)) return;
    const before = blocks.findIndex((x) => x.id === initial.blocks[i - 1]?.id);
    // Los servicios eran una lista fija: se respeta lo que estaba quitado.
    const old = b.type === "site_services" ? page.blocks.find((x) => x.type === "site")?.features : undefined;
    blocks.splice(before + 1, 0, old ? { ...b, items: b.items?.map((i) => ({ ...i, visible: old.includes(i.id) || !!b.features?.includes(i.id) })) } : b);
  });
  const sorted = arranged(page, initial, blocks), seoTitle = refreshed(page.seoTitle, initial.seoTitle), seoDescription = refreshed(page.seoDescription, initial.seoDescription);
  const same = sorted.length === page.blocks.length && sorted.every((b, i) => b === page.blocks[i]) && seoTitle === page.seoTitle && seoDescription === page.seoDescription;
  return same ? page : { ...page, seoTitle, seoDescription, blocks: sorted };
}

/** Lo que puede salir al público: sin bloques ni fichas ocultas, y nunca reseñas de ejemplo. */
export function publicPage(page: WebPage): WebPage {
  const blocks = page.blocks.filter((b) => b.visible).map((b) => (b.items ? { ...b, items: b.items.filter((i) => i.visible && !i.example) } : b));
  return { ...page, blocks: blocks.filter((b) => b.type !== "reviews" || b.items?.length) };
}
