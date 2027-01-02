import type { HubLang } from "@/lib/data/types";

/** Respuestas a "¿Cómo nos conociste?", para sumarlas. Reconoce la lista de la web y lo que antes se escribía a mano. */
const both = (es: string, en = es): Record<HubLang, string> => ({ es, en });
const GROUPS: [string, Record<HubLang, string>, RegExp][] = [
  ["instagram", both("Instagram"), /insta|^ig$/], ["facebook", both("Facebook"), /face ?book|^fb$/], ["tiktok", both("TikTok"), /tik ?tok/],
  ["tripadvisor", both("Tripadvisor"), /trip ?advisor/], ["ota", both("Agencia de viajes en línea", "Online travel agency"), /online travel|en l[ií]nea|booking|hostel ?world|expedia|airbnb/],
  ["agency", both("Agencia de viajes tradicional", "Traditional travel agency"), /travel agen|agencia/], ["ai", both("IA (ChatGPT, Claude, Gemini…)", "AI (ChatGPT, Claude, Gemini…)"), /^(ai|ia)\b|chat ?gpt|claude|gemini|perplexity/],
  ["google", both("Google"), /google|search|busca/], ["friend", both("Recomendación", "Recommendation"), /recom|friend|amig|family|famili|word of mouth|boca/],
];
/** Lo escrito a mano puede traer datos personales: lo que no se reconoce queda solo como "other". */
export function heardKey(text: string): string | undefined {
  const clean = text.trim().toLowerCase();
  return clean ? (GROUPS.find(([, , is]) => is.test(clean))?.[0] ?? "other") : undefined;
}
export const heardName = (key: string): Record<HubLang, string> => GROUPS.find(([k]) => k === key)?.[1] ?? both("Otra respuesta", "Other answer");
/** "cf_Hear" en la dirección de la reserva es el campo "Hear" en Cloudbeds. */
export const sameField = (a: string, b: string) => { const plain = (s: string) => s.trim().toLowerCase().replace(/^cf_/, ""); return !!plain(a) && plain(a) === plain(b); };
