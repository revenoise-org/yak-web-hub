import type { Localized, WebLang } from "@/lib/data/types";

/** Actividades, eventos, promos y catálogos llevan un solo texto: se ve igual en todos los idiomas. */
export const oneText = (text?: Localized): string => [text?.values.es, text?.values.en, ...Object.values(text?.values ?? {})].find((v) => v?.trim()) ?? "";
export const asOneText = (text: string): Localized => ({ values: text.trim() ? { es: text } : {} });

export function pickText(text: Localized | undefined, lang: WebLang): string {
  if (!text) return "";
  const { values } = text;
  return [values[lang], values.en, ...Object.values(values)].find((v) => v?.trim()) ?? "";
}
