import type { Localized, WebLang } from "@/lib/data/types";
import { confirmText } from "./edit";
import { WEB_LANGS } from "./langs";

/** Traducir con IA lo que quedó marcado "Falta traducir". Aquí solo se buscan y acomodan textos: no guarda ni publica. */
export interface ToTranslate { id: string; /** Qué campo es: título, botón, descripción… */ field: string; from: WebLang; text: string; to: WebLang[]; /** Cómo estaba antes, para conservar el tono. */ before: Localized["values"] }
export interface Translated { id: string; lang: WebLang; text: string }

export const TRANSLATE_LIMITS = { texts: 40, chars: 6000, text: 12_000, /** Letras por escribir de una sola vez: un texto largo se pide de pocos idiomas a la vez. */ output: 30_000 };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isText = (v: unknown): v is Localized => isObject(v) && isObject(v.values);

/** El original: español si está al día; si no, inglés; si no, el primero que lo esté. */
function sourceOf({ values, pending = [] }: Localized): WebLang | undefined {
  const ready = WEB_LANGS.filter((l) => values[l]?.trim() && !pending.includes(l));
  return (["es", "en"] as const).find((l) => ready.includes(l)) ?? ready[0];
}

/** Recorre una página, un bloque o una lista y cambia cada texto traducible. La ruta es su identificador. */
function mapTexts<T>(tree: T, fn: (text: Localized, id: string, field: string) => Localized, path: string[] = []): T {
  if (Array.isArray(tree)) return tree.map((v, i) => mapTexts(v, fn, [...path, isObject(v) && typeof v.id === "string" ? v.id : isObject(v) && typeof v.slug === "string" ? v.slug : String(i)])) as T;
  if (isText(tree)) return fn(tree, path.join("."), path.at(-1) ?? "") as T;
  if (isObject(tree)) return Object.fromEntries(Object.entries(tree).map(([k, v]) => [k, mapTexts(v, fn, [...path, k])])) as T;
  return tree;
}

/** `fields`: solo esos campos, cuando la pantalla no guarda los demás. */
export function findPending(tree: unknown, fields?: readonly string[]): ToTranslate[] {
  const found: ToTranslate[] = [];
  mapTexts(tree, (text, id, field) => {
    const from = text.pending?.length ? sourceOf(text) : undefined;
    if (from && text.values[from]!.length <= TRANSLATE_LIMITS.text && (!fields || fields.includes(field))) {
      const to = text.pending!, before = Object.fromEntries(to.flatMap((l) => (text.values[l]?.trim() ? [[l, text.values[l]]] : [])));
      found.push({ id, field, from, text: text.values[from]!, to, before });
    }
    return text;
  });
  return found;
}

/** Grupos chicos: cada uno tarda poco y, si uno falla, lo anterior ya quedó. */
export function inGroups(texts: ToTranslate[]): ToTranslate[][] {
  const groups: ToTranslate[][] = [];
  let size = 0;
  const parts = texts.flatMap((t) => {
    const many = Math.max(1, Math.floor(TRANSLATE_LIMITS.output / Math.max(1, t.text.length)));
    return Array.from({ length: Math.ceil(t.to.length / many) }, (_, i) => ({ ...t, to: t.to.slice(i * many, (i + 1) * many) }));
  });
  for (const t of parts) {
    if (!groups.length || groups.at(-1)!.length >= TRANSLATE_LIMITS.texts || size + t.text.length > TRANSLATE_LIMITS.chars || groups.at(-1)!.some((x) => x.id === t.id)) { groups.push([]); size = 0; }
    groups.at(-1)!.push(t); size += t.text.length;
  }
  return groups;
}

/** Pone las traducciones y quita el aviso, solo donde sigue faltando y el original no cambió mientras tanto. */
export function applyTranslations<T>(tree: T, asked: ToTranslate[], done: Translated[]): T {
  return mapTexts(tree, (text, id) => {
    const ask = asked.find((a) => a.id === id);
    if (!ask || text.values[ask.from] !== ask.text) return text;
    return done.filter((d) => d.id === id && text.pending?.includes(d.lang)).reduce<Localized>((t, d) => confirmText({ ...t, values: { ...t.values, [d.lang]: d.text } }, d.lang), text);
  });
}

/** Lo que llega del navegador. Nada si no tiene la forma esperada o se pasa del límite. */
export function cleanRequest(input: unknown): ToTranslate[] | null {
  if (!Array.isArray(input) || !input.length || input.length > TRANSLATE_LIMITS.texts) return null;
  const lang = (v: unknown) => WEB_LANGS.find((l) => l === v);
  const out: ToTranslate[] = [];
  for (const raw of input) {
    if (!isObject(raw) || typeof raw.id !== "string" || typeof raw.field !== "string" || typeof raw.text !== "string" || !raw.text.trim() || raw.text.length > TRANSLATE_LIMITS.text) return null;
    const from = lang(raw.from), to = WEB_LANGS.filter((l) => l !== from && Array.isArray(raw.to) && raw.to.includes(l)), old = isObject(raw.before) ? raw.before : {};
    if (!from || !to.length || raw.id.length > 300 || out.some((o) => o.id === raw.id)) return null;
    out.push({ id: raw.id, field: raw.field.slice(0, 40), from, text: raw.text, to, before: Object.fromEntries(to.flatMap((l) => (typeof old[l] === "string" ? [[l, (old[l] as string).slice(0, TRANSLATE_LIMITS.text)]] : []))) });
  }
  // Un solo texto largo sí cabe, aunque llene el grupo.
  return out.length === 1 || out.reduce((n, t) => n + t.text.length, 0) <= TRANSLATE_LIMITS.chars ? out : null;
}

/** Lo que escribe la IA se revisa: solo textos e idiomas que se pidieron, una vez cada uno. */
export function cleanTranslations(raw: unknown, asked: ToTranslate[]): Translated[] {
  const seen = new Set<string>();
  return (Array.isArray(raw) ? raw : []).flatMap((r) => {
    if (!isObject(r) || typeof r.text !== "string") return [];
    const text = r.text.trim().slice(0, TRANSLATE_LIMITS.text), ask = asked.find((a) => a.id === r.id), lang = ask?.to.find((l) => l === r.lang), key = `${r.id} ${r.lang}`;
    if (!ask || !lang || !text || seen.has(key)) return [];
    seen.add(key);
    return [{ id: ask.id, lang, text }];
  });
}
