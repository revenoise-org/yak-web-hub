import { safeUrl } from "@/lib/web/edit";
import type { HubLang } from "@/lib/data/types";
import { isArt } from "./art";
import type { PromoLook } from "./promos";
import { BRAND_FILE } from "@/lib/hub/appearance";

/** Lo que Super admin elige para todos los flyers. Lo que falta queda como al inicio. */
export interface FlyerSettings {
  /** A dónde lleva el QR. */ link?: string; /** Cómo se lee el enlace en el pie. */ linkText?: string; /** Dirección o aviso corto. */ note?: string; /** La invitación. */ call?: string; /** La de las promociones. */ callPromo?: string;
  lang: HubLang; prices: boolean; qr: "auto" | "own" | "off"; qrImage?: string;
  /** Foto de portada de la semana, y de lo que no tenga una. */ cover?: string;
  /** Foto por actividad o evento del catálogo, y la fija de cada día ("day-0" es domingo). */ photos: Record<string, string>;
  /** Canción por flyer: su id, o "none". Lo que falta se elige solo. */ music?: Record<string, string>;
  /** Nombre del video por flyer, sin ".mp4". `{fecha}` se cambia por la fecha. */ names?: Record<string, string>; /** Dibujo, color y textos del flyer de cada promo. */ promos?: Record<string, PromoLook>; /** Flyers que no se suben a Drive. */ skip?: string[]; /** En Drive van directo en la carpeta, sin una subcarpeta por semana. */ flat?: true;
}
export const FLYER_LIMITS = { link: 200, linkText: 40, note: 90, call: 24, callPromo: 24 } as const;
/** El QR que se sube: cuadrado, para que no se deforme, y grande, para que se pueda leer. */
export const QR_RULES = { maxUpload: 2 * 1024 * 1024, minSide: 500, tolerance: 0.03 } as const;
export const FLYER_START: FlyerSettings = { lang: "en", prices: true, qr: "auto", photos: {} };

/** Textos propios de una promo: el sello y el detalle. */
export const PROMO_LIMITS = { badge: 10, text: 90 } as const;
export const PROMO_BACKS = ["main", "warm", "accent", "night"] as const;

export const MAX_NAME = 80;
/** Un nombre que aceptan Drive, Windows y los celulares. Vacío: no sirve. */
export const fileName = (raw: string, date: string) => raw.replace(/\{(fecha|date)\}/gi, date).replace(/\.mp4$/i, "").replace(/[\\/:*?"<>|{}\p{C}]/gu, " ").replace(/\s+/g, " ").trim().replace(/^\.+|\.+$/g, "").slice(0, MAX_NAME + 20).trim();

/** El enlace como se lee, sin "https://" ni lo que sobra. Si es largo, solo el sitio. */
export function shortLink(link: string): string {
  const text = link.replace(/^https?:\/\/(www\.)?/i, "").replace(/[?#].*$/, "").replace(/\/+$/, "");
  return text.length <= FLYER_LIMITS.linkText ? text : text.split("/")[0].slice(0, FLYER_LIMITS.linkText);
}
/** `null`: hay algo que no se puede usar. */
export function cleanFlyers(input: unknown, mediaIds: readonly string[], catalogIds: readonly string[], songIds: readonly string[] = [], promoIds: readonly string[] = []): FlyerSettings | null {
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const text = (k: keyof typeof FLYER_LIMITS) => String(raw[k] ?? "").replace(/\s+/g, " ").trim();
  const link = text("link"), linkText = text("linkText"), note = text("note"), call = text("call"), callPromo = text("callPromo"), qr = (["auto", "own", "off"] as const).find((x) => x === raw.qr) ?? "auto";
  if ((Object.keys(FLYER_LIMITS) as (keyof typeof FLYER_LIMITS)[]).some((k) => text(k).length > FLYER_LIMITS[k])) return null;
  if (link && !(/^https?:\/\//i.test(link) && safeUrl(link))) return null;
  const qrImage = raw.qrImage ? String(raw.qrImage) : undefined;
  if (qrImage && !BRAND_FILE.test(qrImage)) return null;
  const keys = ["week", ...[0, 1, 2, 3, 4, 5, 6].map((n) => `day-${n}`), ...catalogIds, "promos", ...promoIds];
  const photos = Object.fromEntries(Object.entries((raw.photos ?? {}) as Record<string, unknown>).filter((x): x is [string, string] => x[0] !== "week" && keys.includes(x[0]) && mediaIds.includes(x[1] as string)));
  const music = Object.fromEntries(Object.entries((raw.music ?? {}) as Record<string, unknown>).filter((x): x is [string, string] => keys.includes(x[0]) && (x[1] === "none" || songIds.includes(x[1] as string))));
  // Una actividad con dos horarios lleva "~2" en el segundo.
  const known = (k: string) => keys.includes(k.replace(/~\d{1,2}$/, ""));
  const names = Object.fromEntries(Object.entries((raw.names ?? {}) as Record<string, unknown>).flatMap(([k, v]) => { const name = String(v ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_NAME); return known(k) && fileName(name, "x") ? [[k, name]] : []; }));
  const skip = [...new Set(Array.isArray(raw.skip) ? raw.skip.map(String).filter(known) : [])];
  const promos = Object.fromEntries(Object.entries((raw.promos ?? {}) as Record<string, PromoLook | null>).flatMap(([id, v]) => {
    const art = [...new Set(Array.isArray(v?.art) ? v.art.filter(isArt) : [])].slice(0, 2), back = PROMO_BACKS.find((b) => b === v?.back), own = (k: keyof typeof PROMO_LIMITS) => String(v?.[k] ?? "").replace(/\s+/g, " ").trim().slice(0, PROMO_LIMITS[k]), badge = own("badge"), detail = own("text");
    const look: PromoLook = { ...(art.length && { art }), ...(back && { back }), ...(badge && { badge }), ...(detail && { text: detail }) };
    return promoIds.includes(id) && Object.keys(look).length ? [[id, look]] : [];
  }));
  const cover = mediaIds.find((id) => id === raw.cover);
  return { lang: raw.lang === "es" ? "es" : "en", prices: raw.prices !== false, qr, photos, ...(link && { link }), ...(linkText && { linkText }), ...(note && { note }), ...(call && { call }), ...(callPromo && { callPromo }), ...(Object.keys(promos).length && { promos }), ...(qrImage && { qrImage }), ...(cover && { cover }), ...(Object.keys(music).length && { music }), ...(Object.keys(names).length && { names }), ...(skip.length && { skip }), ...(raw.flat === true && { flat: true as const }) };
}
