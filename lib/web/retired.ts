import { retiredOrder, retiredTexts } from "@/client/content/retired";
import type { Localized, WebBlock, WebPage } from "@/lib/data/types";

/** Si una página guardada aún trae un texto inicial anterior tal cual, sale el nuevo; los que alguien escribió se respetan. */
const RETIRED = new Set(retiredTexts.map((s) => s.trim()));

export function refreshed(saved: Localized, first?: Localized): Localized {
  if (!first || !Object.values(saved.values).some((v) => v && RETIRED.has(v.trim()))) return saved;
  const values = Object.fromEntries(Object.entries(saved.values).map(([l, v]) => [l, v && RETIRED.has(v.trim()) ? (first.values[l as keyof typeof first.values] ?? v) : v]));
  return Object.entries(values).some(([l, v]) => v !== saved.values[l as keyof typeof saved.values]) ? { ...saved, values } : saved;
}

/** Igual con el orden: si la página guardada conserva el orden inicial anterior, toma el nuevo; si alguien la acomodó, se respeta. */
export function arranged(page: WebPage, initial: WebPage, blocks: WebBlock[]): WebBlock[] {
  const was = retiredOrder[page.slug], at = page.blocks.map((b) => was?.indexOf(b.id) ?? -1);
  if (!was || at.some((n, i) => n < 0 || (i > 0 && n < at[i - 1]))) return blocks;
  const now = initial.blocks.map((b) => b.id);
  return blocks.toSorted((a, b) => now.indexOf(a.id) - now.indexOf(b.id));
}
