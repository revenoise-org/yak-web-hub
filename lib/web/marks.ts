import type { MediaFile, WebLang, WebPage } from "@/lib/data/types";

/** Lo que se elige con un clic en el editor. La página lo lleva escrito como "bloque|ficha|campo". */
export interface Mark { block: string; item?: string; field?: string }

export function parseMark(value: unknown): Mark | null {
  if (typeof value !== "string") return null;
  const [block, item, field] = value.split("|");
  return block && field ? { block, item: item || undefined, field } : null;
}
export const markOf = (m: Mark) => `${m.block}|${m.item ?? ""}|${m.field ?? ""}`;

/** Mensajes entre el editor y la página que muestra. Solo se aceptan de la misma dirección. */
export interface ToCanvas { type: "edit-page"; page: WebPage; media: MediaFile[]; lang: WebLang; selected: Mark | null; /** Baja hasta lo elegido. */ scroll: boolean }
export type FromCanvas = { type: "edit-ready" } | { type: "edit-select"; mark: Mark };
