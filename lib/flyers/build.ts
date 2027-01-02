import type { HubLang, Slot } from "@/lib/data/types";
import { addDays } from "@/lib/web/booking";
import { slugify } from "@/lib/web/rooms";
import { fileName } from "./settings";
import type { Flyer, FlyerDay, FlyerItem } from "./draw";

/** Lo que un flyer necesita de una ficha de la agenda. Nada interno pasa por aquí. */
export interface FlyerSlot { date: string; kind: Slot["kind"]; catalogId: string; name: string; startTime: string; endTime: string; guestPrice: number; externalPrice: number; /** Talento, género, temática. */ who: string[]; photo?: string }
/** Un flyer listo para dibujarse: las fotos todavía son direcciones. */
export interface FlyerPlan { id: string; /** El mismo flyer, semana a semana: "week", "day-1", "promos", o su actividad o promo. */ key: string; /** Nombre del archivo, sin terminación. */ file: string; /** El nombre si no se elige otro. */ usual: string; title: string; /** De una sola actividad. */ catalogId?: string; /** Con qué se guarda su canción, y de qué ambiente va. */ music: { key: string; kind: "day" | "night" | "calm" }; flyer: Flyer<string> }

export const flyerWords = {
  en: { call: "Save your spot", callPromo: "See you there", week: "This week", free: "Free entry", freeGuests: "Free for guests", guests: "guests", visitors: "visitors", with: "with", more: (n: number) => `+${n} more` },
  es: { call: "Aparta tu lugar", callPromo: "Te esperamos", week: "Esta semana", free: "Entrada libre", freeGuests: "Gratis para huéspedes", guests: "huéspedes", visitors: "visitantes", with: "con", more: (n: number) => `+${n} más` },
};
const say = (lang: HubLang, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang === "es" ? "es-MX" : "en-US", { ...options, timeZone: "UTC" });
const utc = (date: string) => new Date(`${date}T00:00:00Z`), upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function priceText(guest: number, external: number, lang: HubLang): string {
  const w = flyerWords[lang], money = (n: number) => `$${n.toLocaleString("en-US")}`;
  if (guest === external) return guest ? money(guest) : w.free;
  return `${guest ? `${money(guest)} ${w.guests}` : w.freeGuests}, ${external ? money(external) : w.free.toLowerCase()} ${w.visitors}`;
}

/** Los flyers de una semana: el de la semana, uno por día con algo, y uno por actividad. Si una actividad se repite igual, sus días van en el mismo flyer. */
export function planFlyers(startsOn: string, slots: FlyerSlot[], { lang, prices, cover, covers = {}, names = {} }: { lang: HubLang; prices: boolean; cover?: string; /** Foto fija por día: "day-0" es domingo. */ covers?: Record<string, string | undefined>; names?: Record<string, string> }): FlyerPlan[] {
  if (!slots.length) return [];
  const w = flyerWords[lang], sorted = slots.toSorted((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
  const long = say(lang, { month: "long", day: "numeric" }), weekday = (date: string) => upper(say(lang, { weekday: "long" }).format(utc(date))), short = (date: string) => upper(say(lang, { weekday: "short" }).format(utc(date)).replace(".", ""));
  const range = long.formatRange(utc(startsOn), utc(addDays(startsOn, 6))).replace(/\s/g, " ");
  const itemOf = (s: FlyerSlot): FlyerItem<string> => ({
    time: `${s.startTime} – ${s.endTime}`, name: s.name, night: s.kind === "night", ...(s.photo && { photo: s.photo }),
    ...(s.who.length && { who: s.kind === "night" ? s.who.join(", ") : `${w.with} ${s.who.join(", ")}` }), ...(prices && { price: priceText(s.guestPrice, s.externalPrice, lang) }),
  });
  const days: FlyerDay<string>[] = [], dates = [...new Set(sorted.map((s) => s.date))];
  for (const date of dates) days.push({ weekday: weekday(date), short: short(date), date: long.format(utc(date)), items: sorted.filter((s) => s.date === date).map(itemOf) });

  const groups = new Map<string, FlyerSlot[]>();
  for (const s of sorted) { const key = JSON.stringify([s.kind, s.catalogId, s.startTime, s.endTime, s.guestPrice, s.externalPrice, s.who]); groups.set(key, [...(groups.get(key) ?? []), s]); }
  const used = new Map<string, number>();
  const once = (name: string, sign = "-") => { const k = sign + name.toLowerCase(), n = (used.get(k) ?? 0) + 1; used.set(k, n); return n > 1 ? `${name}${sign}${n}` : name; };
  const named = (base: string, date: string, slug: string) => { const key = once(base, "~"), usual = `${date}-${slug}`; return { key, usual, file: once(fileName(names[key] ?? "", date) || usual) }; };
  return [
    { id: "week", ...named("week", startsOn, lang === "es" ? "semana" : "week"), title: range, music: { key: "week", kind: "day" }, flyer: { kind: "week", title: w.week, range, days, ...(cover && { cover }) } },
    ...days.map((day, i): FlyerPlan => ({ id: `day-${dates[i]}`, ...named(`day-${utc(dates[i]).getUTCDay()}`, dates[i], slugify(day.weekday)), title: `${day.weekday}, ${day.date}`, music: { key: `day-${utc(dates[i]).getUTCDay()}`, kind: day.items.some((x) => x.night) ? "night" : "day" }, flyer: { kind: "day", day, ...(covers[`day-${utc(dates[i]).getUTCDay()}`] && { cover: covers[`day-${utc(dates[i]).getUTCDay()}`] }) } })),
    ...[...groups.values()].map((same, i): FlyerPlan => {
      const on = [...new Set(same.map((s) => s.date))], when = on.length === 1 ? `${weekday(on[0])}, ${long.format(utc(on[0]))}` : on.length === 7 ? range : `${on.map(short).join(", ")} · ${range}`;
      return { id: `item-${i}-${same[0].catalogId}`, ...named(same[0].catalogId, on[0], slugify(same[0].name)), title: same[0].name, catalogId: same[0].catalogId, music: { key: same[0].catalogId, kind: same[0].kind === "night" ? "night" : same[0].startTime < "12:00" ? "calm" : "day" }, flyer: { kind: "activity", item: itemOf(same[0]), when } };
    }),
  ];
}
