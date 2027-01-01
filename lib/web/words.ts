import type { Localized, MediaFile, WebBlock, WebLang } from "@/lib/data/types";
import { webStrings, type WebStrings } from "@/lib/i18n/web";

/** Frases de la reserva y del aviso de cookies que se cambian en Configuración de la web. Vacía una, sale la original. */
type Put = (t: WebStrings, v: string) => WebStrings;
const booking = (k: keyof WebStrings["booking"]): Put => (t, v) => ({ ...t, booking: { ...t.booking, [k]: v } });
const flow = (k: keyof WebStrings["flow"]): Put => (t, v) => ({ ...t, flow: { ...t.flow, [k]: v } });
const rooms = (k: "pick" | "note" | "book"): Put => (t, v) => ({ ...t, rooms: { ...t.rooms, [k]: v } });
const consent = (k: keyof WebStrings["consent"]): Put => (t, v) => ({ ...t, consent: { ...t.consent, [k]: v } });
const WORDS = {
  payText: { first: (t) => t.booking.payOnArrival, put: booking("payOnArrival") },
  roomTitle: { first: (t) => t.rooms.pick, put: rooms("pick") },
  roomNote: { first: (t) => t.rooms.note, put: rooms("note") },
  roomButton: { first: (t) => t.rooms.book, put: rooms("book") },
  totalNote: { first: (t) => t.flow.note, put: flow("note") },
  noPriceText: { first: (t) => t.flow.noPrice, put: flow("noPrice") },
  noRoomsText: { first: (t) => t.flow.noRooms, put: flow("noRooms") },
  cancelText: { first: (t) => t.flow.cancelText, put: flow("cancelText") },
  safetyText: { first: (t) => t.safety.text, put: (t, v) => ({ ...t, safety: { ...t.safety, text: v } }) },
  cookieText: { first: (t) => t.consent.text, put: consent("text") },
  cookieAccept: { first: (t) => t.consent.accept, put: consent("accept") },
  cookieReject: { first: (t) => t.consent.reject, put: consent("reject") },
  cookieSettings: { first: (t) => t.consent.settings, put: consent("settings") },
} satisfies Record<string, { first: (t: WebStrings) => string; put: Put }>;
type Word = keyof typeof WORDS;

/** El texto original de cada frase, para el contenido inicial. */
export const firstWords = (each: (get: (lang: WebLang) => string) => Localized) => Object.fromEntries((Object.keys(WORDS) as Word[]).map((k) => [k, each((l) => WORDS[k].first(webStrings[l]))]));

/** Los textos fijos de la web con las frases que se hayan cambiado en el Hub. */
export function webTexts(lang: WebLang, words?: WebBlock): WebStrings {
  return (Object.keys(WORDS) as Word[]).reduce<WebStrings>((t, k) => { const v = words?.texts[k]?.values[lang]?.trim(); return v ? WORDS[k].put(t, v) : t; }, webStrings[lang]);
}

/** El nombre con que se subió una foto sirve de descripción, salvo que sea el nombre del archivo. */
export const altFromName = (name: string) => (/\.\w{2,5}$|_/.test(name) ? "" : name.trim());

/** Cada foto con su descripción en el idioma de la página. Los nombres del Hub están en español. */
export function withAlts(media: Record<string, MediaFile>, photos: WebBlock | undefined, lang: WebLang): Record<string, MediaFile> {
  const alts = new Map(photos?.items?.map((i) => [i.id, i.texts.alt?.values[lang]?.trim()]));
  return Object.fromEntries(Object.entries(media).map(([id, m]) => [id, { ...m, alt: alts.get(id) || (lang === "es" ? altFromName(m.name) : "") }]));
}

/** Para el Hub: una ficha por foto. Las que nadie ha descrito empiezan con su nombre y piden traducción. */
export function withPhotoItems(block: WebBlock, media: MediaFile[], langs: readonly WebLang[]): WebBlock {
  return { ...block, items: media.filter((m) => m.kind === "image").map((m) => {
    const name = altFromName(m.name);
    return block.items?.find((i) => i.id === m.id) ?? { id: m.id, visible: true, plain: {}, texts: { alt: name ? { values: { es: name }, pending: langs.filter((l) => l !== "es") } : { values: {} } } };
  }) };
}
