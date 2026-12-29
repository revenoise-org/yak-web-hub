import type { Localized, WebLang } from "@/lib/data/types";

export function pickText(text: Localized | undefined, lang: WebLang): string {
  if (!text) return "";
  const { values } = text;
  return [values[lang], values.en, ...Object.values(values)].find((v) => v?.trim()) ?? "";
}
