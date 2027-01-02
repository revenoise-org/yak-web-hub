import type { Localized, MediaFile, WebBlock, WebItem, WebLang, WebPage } from "@/lib/data/types";
import { areaDrawings } from "@/client/areas";
import { BADGE_SIDES, BADGE_SIZES, blockDefs, isTimeFact } from "./blocks";
import { NAV_PAGES, NAV_PLACES } from "./content";
import { businessFactOk, googleCode, googleCodeOk } from "./business";
import { mapCoord, pointKind } from "./map";
import { ROOM_FEATURES, serviceIcon } from "./house";
import { WEB_LANGS } from "./langs";
import { MAX_PEOPLE, WEEK } from "./table-form";
import { cleanPhone, isPhone } from "@/lib/phone";
import { cleanTime, isTime } from "@/lib/time";
import { isEmail } from "./social";
import { slugify } from "./rooms";
import { isDate } from "./booking";

const withPending = (values: Localized["values"], pending: readonly WebLang[]): Localized => ({ values, ...(pending.length && { pending: [...pending] }) });

/** Qué queda por traducir al pasar de `base` a `values`. */
function pendingAfter(base: Localized, values: Localized["values"]): WebLang[] {
  const before = base.pending ?? [];
  const changed = WEB_LANGS.filter((l) => (values[l] ?? "") !== (base.values[l] ?? ""));
  // Solo se completaron traducciones que ya faltaban: el texto original no cambió.
  if (changed.every((l) => before.includes(l))) return before.filter((l) => !changed.includes(l));
  return WEB_LANGS.filter((l) => !changed.includes(l));
}

/** `base` es lo guardado; `current`, lo que hay en pantalla. */
export function editText(base: Localized, current: Localized, lang: WebLang, value: string): Localized {
  const confirmed = pendingAfter(base, current.values).filter((l) => !current.pending?.includes(l));
  const values = { ...current.values, [lang]: value };
  return withPending(values, pendingAfter(base, values).filter((l) => !confirmed.includes(l)));
}

/** La traducción actual sigue siendo buena aunque el original haya cambiado. */
export const confirmText = (text: Localized, lang: WebLang): Localized => withPending(text.values, (text.pending ?? []).filter((l) => l !== lang));

export function pendingByLang(page: WebPage): Partial<Record<WebLang, number>> {
  const count: Partial<Record<WebLang, number>> = {};
  const add = (texts: Localized[]) => texts.forEach((t) => t.pending?.forEach((l) => { count[l] = (count[l] ?? 0) + 1; }));
  add([page.seoTitle, page.seoDescription]);
  for (const b of page.blocks) { add(Object.values(b.texts)); b.items?.forEach((i) => add(Object.values(i.texts))); }
  return count;
}

export const countToConfirm = (page: WebPage) =>
  page.blocks.reduce((n, b) => n + (b.toConfirm ? 1 : 0) + (b.items?.filter((i) => i.toConfirm).length ?? 0), 0);

export const safeUrl = (url: string) => url === "" || /^(https?:\/\/[^\s/]|mailto:|tel:)/i.test(url) || /^\/(?![/\\])/.test(url);

export const isFixed = (block: WebBlock) => block.type === "hero" || block.type === "page_title";

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const obj = (v: unknown) => (isObject(v) ? v : {});

/** El texto completo de una entrada del blog cabe en una sola traducción: `TRANSLATE_LIMITS`. */
export function cleanText(input: unknown, max = 5000): Localized {
  const { values, pending } = obj(input);
  const out: Localized["values"] = {};
  for (const l of WEB_LANGS) {
    const v = obj(values)[l];
    if (typeof v === "string" && v.trim()) out[l] = v.slice(0, max);
  }
  return withPending(out, Array.isArray(pending) ? WEB_LANGS.filter((l) => pending.includes(l)) : []);
}

const isPlaceholderReview = ({ quote, author, source }: Record<string, string>) =>
  !quote || !author || !source || quote.startsWith("Reseña de ejemplo") || author === "Nombre";

/**
 * Arma la página solo con lo que cada bloque permite. Los bloques son fijos: cambian de contenido, orden y visibilidad.
 * `errors` trae la ruta de cada campo por corregir, por ejemplo "list.talent.price".
 */
export function sanitizePage(base: WebPage, input: unknown, media: MediaFile[]): { page?: WebPage; errors: string[] } {
  if (!isObject(input) || !Array.isArray(input.blocks)) return { errors: ["page"] };
  const errors: string[] = [];
  const has = (id: unknown, kind: string): id is string => typeof id === "string" && media.some((m) => m.id === id && m.kind === kind);
  const url = (value: unknown, path: string) => {
    const v = typeof value === "string" ? value.trim().slice(0, 2000) : "";
    if (!safeUrl(v)) errors.push(path);
    return v;
  };

  const cleanItem = (raw: Record<string, unknown>, block: WebBlock, id: string): WebItem => {
    const def = blockDefs[block.type].item!;
    const old = block.items?.find((i) => i.id === id);
    const path = `${block.id}.${id}`;
    const plain: Record<string, string> = {};
    for (const key of def.plain ?? []) plain[key] = key === "url" || key === "link" ? url(obj(raw.plain)[key], `${path}.${key}`) : String(obj(raw.plain)[key] ?? "").trim().slice(0, 2000);
    const item: WebItem = { id, visible: raw.visible !== false, texts: Object.fromEntries(def.texts.map((k) => [k, cleanText(obj(raw.texts)[k], k === "body" ? 12_000 : undefined)])), plain };
    if (def.seo) for (const k of ["seoTitle", "seoDescription"]) { const t = cleanText(obj(raw.texts)[k]); if (Object.keys(t.values).length) item.texts[k] = t; }
    if (def.post) {
      if (plain.date && !isDate(plain.date)) errors.push(`${path}.date`);
      // La dirección se queda fija aunque cambie el título: los enlaces compartidos siguen abriendo.
      const names = item.texts.name.values;
      plain.slug = slugify(String(obj(raw.plain).slug ?? "")) || slugify(names.es ?? names.en ?? Object.values(names)[0] ?? "");
    }
    if (def.icon) plain.icon = serviceIcon(obj(raw.plain).icon);
    if (def.map) {
      const { kind, x, y, side } = obj(raw.plain), at = [mapCoord(x), mapCoord(y)];
      if (at.includes(null)) errors.push(`${path}.x`);
      Object.assign(plain, { kind: pointKind(kind), x: String(at[0]), y: String(at[1]), ...(side === "left" && { side }) });
    }
    if (def.nav) return { ...item, visible: true, features: NAV_PLACES.filter((p) => Array.isArray(raw.features) && raw.features.includes(p)) };
    if (old?.toConfirm && raw.toConfirm) item.toConfirm = true;
    if (block.type === "reviews" && isPlaceholderReview(plain)) item.example = true;
    if (old?.scene) item.scene = old.scene;
    if (def.media && has(raw.mediaId, "image")) item.mediaId = raw.mediaId;
    if (def.room) {
      if (plain.people && !/^([1-9]|[1-4]\d|50)$/.test(plain.people)) errors.push(`${path}.people`);
      item.roomKind = raw.roomKind === "shared" ? "shared" : "private";
      item.features = ROOM_FEATURES.filter((f) => Array.isArray(raw.features) && raw.features.includes(f));
    }
    if (def.room || def.post) {
      const more = Array.isArray(raw.mediaIds) ? [...new Set(raw.mediaIds)].filter((id): id is string => has(id, "image") && id !== item.mediaId).slice(0, 8) : [];
      if (more.length) item.mediaIds = more;
    }
    if (def.price && raw.price !== undefined && raw.price !== null) {
      if (typeof raw.price === "number" && raw.price >= 0 && raw.price <= 1_000_000) item.price = raw.price; else errors.push(`${path}.price`);
    }
    if (def.schedule) {
      const days = Array.isArray(raw.days) ? [1, 2, 3, 4, 5, 6, 7].filter((d) => (raw.days as unknown[]).includes(d)) : [];
      if (days.length) item.days = days;
      if (raw.time) { const time = cleanTime(String(raw.time)); if (isTime(time)) item.time = time; else errors.push(`${path}.time`); }
    }
    return item;
  };

  const cleanBlock = (block: WebBlock, raw: Record<string, unknown>): WebBlock => {
    const def = blockDefs[block.type];
    const out: WebBlock = { id: block.id, type: block.type, visible: raw.visible !== false, texts: Object.fromEntries(def.texts.map((k) => [k, cleanText(obj(raw.texts)[k])])), media: {}, links: {} };
    if (block.toConfirm && raw.toConfirm) out.toConfirm = true;
    if (block.scene) out.scene = block.scene;
    for (const kind of def.media ?? []) { const id = obj(raw.media)[kind]; if (has(id, kind)) out.media[kind] = id; }
    for (const key of def.links ?? []) out.links[key] = url(obj(raw.links)[key], `${block.id}.${key}`);
    if (def.badge !== undefined && isObject(raw.badge)) {
      const { area, side, size } = raw.badge;
      if (area === "" || (typeof area === "string" && Object.hasOwn(areaDrawings, area))) out.badge = { area, side: BADGE_SIDES.find((x) => x === side) ?? "left", size: BADGE_SIZES.find((x) => x === size) ?? "m" };
    }
    if (def.facts) out.facts = Object.fromEntries(def.facts.map((key) => {
      const typed = String(obj(raw.facts)[key] ?? "").trim().slice(0, 200), v = key === "phone" ? cleanPhone(typed) : isTimeFact(key) ? cleanTime(typed) : typed;
      if (v && ((isTimeFact(key) && !isTime(v)) || (key === "phone" && !isPhone(v)) || (key === "email" && !isEmail(v)) || !businessFactOk(key, v) || (/^home[XY]$/.test(key) && mapCoord(v) === null) || (key === "maxPeople" && !(/^\d{1,2}$/.test(v) && Number(v) >= 1 && Number(v) <= MAX_PEOPLE)))) errors.push(`${block.id}.${key}`);
      return [key, v];
    }));
    if (def.schedule) { out.features = WEEK.map(String).filter((d) => Array.isArray(raw.features) && raw.features.includes(d)); if (raw.off === true) out.off = true; }
    if (block.type === "site_services" && block.features) out.features = block.features;
    if (def.look && raw.off === true) out.off = true;
    if (def.item) {
      const seen = new Set<string>();
      out.items = (Array.isArray(raw.items) ? raw.items : []).filter(isObject).slice(0, def.item.photos ? 2000 : def.item.map || def.item.post ? 300 : 100).flatMap((i) => {
        const id = String(i.id ?? "");
        if (!/^[\w-]{1,60}$/.test(id) || seen.has(id) || (def.item!.photos && !has(id, "image"))) return [];
        seen.add(id);
        return [cleanItem(i, block, id)];
      });
      if (def.item.post) { const used = new Set<string>(); for (const i of out.items) { const { slug } = i.plain; if (slug && used.has(slug)) i.plain.slug = `${slug}-${slugify(i.id).slice(0, 8)}`; used.add(i.plain.slug); } }
      if (def.item.photos) out.items = out.items.filter((i) => Object.keys(i.texts.alt.values).length);
      // El menú siempre tiene las mismas páginas.
      if (def.item.nav) out.items = [...out.items, ...(block.items ?? []).filter((i) => !seen.has(i.id))].filter((i) => (NAV_PAGES as readonly string[]).includes(i.id));
    }
    return out;
  };

  const raws = new Map(input.blocks.filter(isObject).map((b) => [b.id, b] as const));
  const known = [...raws.keys()].flatMap((id) => base.blocks.find((b) => b.id === id) ?? []);
  const ordered = [...known, ...base.blocks.filter((b) => !raws.has(b.id))];
  const blocks = [...ordered.filter(isFixed), ...ordered.filter((b) => !isFixed(b))].map((b) => cleanBlock(b, raws.get(b.id) ?? (b as unknown as Record<string, unknown>)));
  const page: WebPage = { slug: base.slug, seoTitle: cleanText(input.seoTitle), seoDescription: cleanText(input.seoDescription), blocks };
  if (has(input.seoImage, "image")) page.seoImage = input.seoImage;
  if (base.slug === "site" && has(input.icon, "image")) page.icon = input.icon;
  if (base.slug === "site") {
    const code = googleCode(input.google);
    if (code && !googleCodeOk(code)) errors.push("google"); else if (code) page.google = code;
    if (input.listed === true) page.listed = true;
  }
  return errors.length ? { errors } : { page, errors };
}
