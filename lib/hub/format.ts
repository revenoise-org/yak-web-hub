import type { HubLang } from "@/lib/data/types";

const locale = (lang: HubLang) => (lang === "es" ? "es-MX" : "en-US");
/** Momento exacto, en hora de Cancún. */
export const formatDateTime = (iso: string, lang: HubLang) =>
  new Intl.DateTimeFormat(locale(lang), { dateStyle: "medium", timeStyle: "short", timeZone: "America/Cancun" }).format(new Date(iso));
/** Día sin hora ("YYYY-MM-DD"). */
export const formatDay = (date: string, lang: HubLang) =>
  new Intl.DateTimeFormat(locale(lang), { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
export const weekdayShort = (day: number, lang: HubLang) =>
  new Intl.DateTimeFormat(locale(lang), { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, day)));
