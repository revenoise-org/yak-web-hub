import type { WebLang } from "@/lib/data/types";

export const WEB_LANGS = ["en", "es", "fr", "de", "nl", "pt", "it"] as const satisfies readonly WebLang[];
export const LANG_NAMES: Record<WebLang, string> = { en: "English", es: "Español", fr: "Français", de: "Deutsch", nl: "Nederlands", pt: "Português", it: "Italiano" };
/** Formato de fechas y precios. */
export const LOCALES: Record<WebLang, string> = { en: "en-US", es: "es-MX", fr: "fr-FR", de: "de-DE", nl: "nl-NL", pt: "pt-BR", it: "it-IT" };
export const WEB_LANG_COOKIE = "yak_lang";

export const isWebLang = (value: unknown): value is WebLang => (WEB_LANGS as readonly unknown[]).includes(value);

/** Lo que la persona eligió antes; si no, el idioma de su dispositivo; si no, inglés. */
export function detectLang(acceptLanguage: string | null | undefined, chosen?: string): WebLang {
  if (isWebLang(chosen)) return chosen;
  const wanted = (acceptLanguage ?? "").split(",").map((part) => {
    const [tag, ...params] = part.trim().toLowerCase().split(";");
    const q = params.map((p) => /^\s*q=([\d.]+)/.exec(p)?.[1]).find(Boolean);
    return { lang: tag.split("-")[0], q: q === undefined ? 1 : Number(q) };
  });
  return wanted.filter((w) => w.q > 0 && isWebLang(w.lang)).sort((a, b) => b.q - a.q)[0]?.lang as WebLang ?? "en";
}

export function isBot(userAgent: string | null | undefined): boolean {
  return /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|embedly|preview|lighthouse|chatgpt|claude|perplexity|mistralai|duckassist/i.test(userAgent ?? "");
}
