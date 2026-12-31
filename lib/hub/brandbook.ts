import type { BrandDemo } from "@/client/brandbook";
import type { HubLang } from "@/lib/data/types";

/** Forma del brandbook. El contenido de la marca está en `client/brandbook.ts`. Cada texto va como [español, inglés]. */
export type Text = readonly [es: string, en: string];
export interface BrandCard { title: Text; note?: Text; items?: readonly Text[]; /** Así sí o así no. */ tone?: "yes" | "no"; demo?: BrandDemo }
export interface BrandSection { title: Text; note?: Text; cards: readonly BrandCard[] }
export const BRAND_TABS = ["story", "hospitality", "logo", "areas", "color", "type", "photo", "borders", "digital", "social", "print", "apps", "checklist"] as const;
export type BrandTab = (typeof BRAND_TABS)[number];
/** Lo que ven los externos. Hospitalidad es interna y no sale del Hub. */
export const PUBLIC_BRAND_TABS = BRAND_TABS.filter((x) => x !== "hospitality");
export const say = (text: Text, lang: HubLang) => text[lang === "es" ? 0 : 1];
