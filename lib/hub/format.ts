import { client } from "@/client";
import type { HubLang } from "@/lib/data/types";

const locale = (lang: HubLang) => (lang === "es" ? "es-MX" : "en-US");
/** Momento exacto, en la hora de la casa y en 24 horas. */
export const formatDateTime = (iso: string, lang: HubLang) =>
  new Intl.DateTimeFormat(locale(lang), { dateStyle: "medium", timeStyle: "short", hourCycle: "h23", timeZone: client.timeZone }).format(new Date(iso));
/** Día sin hora ("YYYY-MM-DD"). */
export const formatDay = (date: string, lang: HubLang) =>
  new Intl.DateTimeFormat(locale(lang), { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
export const weekdayShort = (day: number, lang: HubLang) =>
  new Intl.DateTimeFormat(locale(lang), { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, day)));
export const formatMoney = (n: number, lang: HubLang) =>
  new Intl.NumberFormat(locale(lang), { style: "currency", currency: "MXN", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }).format(n);
export const formatNumber = (n: number, lang: HubLang, digits = 0) => new Intl.NumberFormat(locale(lang), { maximumFractionDigits: digits }).format(n);
export const formatShortDay = (date: string, lang: HubLang) =>
  new Intl.DateTimeFormat(locale(lang), { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
/** "Dic 2026", de cualquier día del mes. */
export const formatMonth = (date: string, lang: HubLang) => {
  const name = new Intl.DateTimeFormat(locale(lang), { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
  return name.charAt(0).toUpperCase() + name.slice(1);
};
