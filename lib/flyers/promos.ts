import type { BarPromo, Hours, HubLang } from "@/lib/data/types";
import { hoursOf, hoursRange, hoursText } from "@/lib/time";
import { addDays } from "@/lib/web/booking";
import { oneText } from "@/lib/web/localized";
import { slugify } from "@/lib/web/rooms";
import { artFor, type ArtId } from "./art";
import { flyerWords, type FlyerPlan } from "./build";
import type { PromoBack, PromoItem } from "./draw";
import { fileName } from "./settings";

/** Lo que Super admin elige para el flyer de una promo. Lo que falta se decide solo. */
export interface PromoLook { /** Uno o dos dibujos, para cuando no hay foto. */ art?: ArtId[]; back?: PromoBack; /** Texto del sello. */ badge?: string; /** Detalle bajo la hora. */ text?: string }
/** Lo que un flyer necesita de una promo. Las condiciones internas nunca pasan por aquí. */
export interface FlyerPromo { id: string; name: string; text: string; price: number; deal?: string; startTime: string; endTime: string; moreTimes?: Hours[]; /** 1 es lunes. */ days: number[]; validFrom?: string; validTo?: string }

const isoDay = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay() || 7;
/** Las promos encendidas que valen por lo menos un día de esa semana, por hora. */
export function promosOfWeek(promos: readonly BarPromo[], startsOn: string): FlyerPromo[] {
  const dates = [0, 1, 2, 3, 4, 5, 6].map((n) => addDays(startsOn, n));
  return promos.filter((p) => p.active && dates.some((d) => p.days.includes(isoDay(d)) && (!p.validFrom || p.validFrom <= d) && (!p.validTo || p.validTo >= d)))
    .map(({ id, name, description, price, deal, startTime, endTime, moreTimes, days, validFrom, validTo }) => ({ id, name: oneText(name), text: oneText(description), price, ...(deal && { deal }), startTime, endTime, ...(moreTimes?.length && { moreTimes }), days, ...(validFrom && { validFrom }), ...(validTo && { validTo }) }))
    .sort((a, b) => hoursOf(a)[0].startTime.localeCompare(hoursOf(b)[0].startTime) || a.name.localeCompare(b.name));
}

const words = {
  en: { all: "Promos", every: "Every day", to: "to", and: "and", until: "Until", file: "promo" },
  es: { all: "Promociones", every: "Todos los días", to: "a", and: "y", until: "Hasta el", file: "promo" },
};
const say = (lang: HubLang, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang === "es" ? "es-MX" : "en-US", { ...options, timeZone: "UTC" });
const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** "Todos los días", "Lunes a viernes", "Jueves y viernes" o "Lun, mié, vie". */
export function daysText(days: readonly number[], lang: HubLang): string {
  const w = words[lang], list = [...new Set(days)].sort(), name = (d: number, weekday: "long" | "short") => say(lang, { weekday }).format(new Date(Date.UTC(2024, 0, d))).replace(".", "");
  if (list.length === 7) return w.every;
  if (list.length > 2 && list.at(-1)! - list[0] === list.length - 1) return upper(`${name(list[0], "long")} ${w.to} ${name(list.at(-1)!, "long")}`);
  return upper(list.length > 2 ? list.map((d) => name(d, "short")).join(", ") : list.map((d) => name(d, "long")).join(` ${w.and} `));
}
/** El sello: su oferta ("2x1"); si no tiene, su precio o lo que diga su nombre. */
export const badgeOf = (p: Pick<FlyerPromo, "name" | "price" | "deal">, prices: boolean): string | undefined =>
  p.deal ? p.deal : prices && p.price > 0 ? `$${p.price.toLocaleString("en-US")}` : /\b\d ?x ?\d\b|\b\d{1,2} ?%/i.exec(p.name)?.[0].replace(/\s/g, "").toLowerCase();
/** Recorta en una palabra completa. */
const short = (text: string, max = 90) => { const t = text.replace(/\s+/g, " ").trim(); return t.length <= max ? t : `${t.slice(0, max).replace(/[\s,.;:]+\S*$/, "")}…`; };
const BACKS = ["main", "warm", "accent"] as const;
/** Cuántas caben en el flyer de todas juntas. */
export const PER_PROMOS = 6;

/** Los flyers de las promos de una semana: uno con todas, si hay más de una, y uno por promo. */
export function planPromos(startsOn: string, promos: FlyerPromo[], { lang, prices, looks = {}, photos = {}, names = {} }: { lang: HubLang; prices: boolean; looks?: Record<string, PromoLook>; /** Direcciones, por promo. "promos" es la portada de la de todas. */ photos?: Record<string, string | undefined>; names?: Record<string, string> }): FlyerPlan[] {
  const w = words[lang], long = say(lang, { month: "long", day: "numeric" }), utc = (d: string) => new Date(`${d}T00:00:00Z`), range = long.formatRange(utc(startsOn), utc(addDays(startsOn, 6))).replace(/\s/g, " ");
  const items = promos.map((p, i): PromoItem<string> => {
    const look = looks[p.id] ?? {}, hours = hoursOf(p), night = hours.every((h) => h.startTime >= "20:00" || h.startTime < "05:00"), badge = look.badge || badgeOf(p, prices), text = look.text || short(p.text), photo = photos[p.id];
    return { name: p.name, when: daysText(p.days, lang), time: hoursText(p, lang === "es" ? "es-MX" : "en-US"), times: hours.map(hoursRange), art: look.art?.length ? look.art : artFor(p.name, p.text, p.deal ?? ""), back: look.back ?? (night ? "night" : BACKS[i % 3]), ...(badge && { badge }), ...(text && { text }), ...(p.validTo && { until: `${w.until} ${long.format(utc(p.validTo))}` }), ...(photo && { photo }) };
  });
  const used = new Map<string, number>(), once = (name: string) => { const k = name.toLowerCase(), n = (used.get(k) ?? 0) + 1; used.set(k, n); return n > 1 ? `${name}-${n}` : name; };
  const named = (key: string, slug: string) => { const usual = `${startsOn}-${slug}`; return { key, usual, file: once(fileName(names[key] ?? "", startsOn) || usual) }; };
  // Se reparten parejo: 7 son 4 y 3, no 6 y 1.
  const sheets = items.length > 1 ? Math.ceil(items.length / PER_PROMOS) : 0, size = Math.ceil(items.length / (sheets || 1));
  return [
    ...Array.from({ length: sheets }, (_, i): FlyerPlan => ({ id: `promos-${i}`, ...named(i ? `promos~${i + 1}` : "promos", `promos${i ? `-${i + 1}` : ""}`), title: sheets > 1 ? `${w.all} ${i + 1}` : w.all, music: { key: "promos", kind: "day" }, flyer: { kind: "promos", title: w.all, range, items: items.slice(i * size, (i + 1) * size), ...(photos.promos && { cover: photos.promos }) } })),
    ...items.map((item, i): FlyerPlan => ({ id: `promo-${promos[i].id}`, ...named(promos[i].id, `${w.file}-${slugify(item.name)}`), title: item.name, catalogId: promos[i].id, music: { key: promos[i].id, kind: item.back === "night" ? "night" : hoursOf(promos[i])[0].startTime < "12:00" ? "calm" : "day" }, flyer: { kind: "promo", item } })),
  ];
}
/** En las promos no se aparta lugar: llevan su propia invitación. */
export const promoCall = <T extends { call?: string; callPromo?: string; lang: HubLang }>(s: T): T => ({ ...s, call: s.callPromo || flyerWords[s.lang].callPromo });
