import { client } from "@/client";
import type { HubBrand } from "@/lib/data/types";

/** Letras para elegir: las dos de la marca y diez comunes. Los archivos se cargan en `app/hub/fonts.ts`. */
export const FONTS = [
  { id: "outfit", name: "Outfit", css: "--font-outfit-full" }, { id: "dm-sans", name: "DM Sans", css: "--font-dm-sans" },
  { id: "inter", name: "Inter", css: "--font-inter" }, { id: "roboto", name: "Roboto", css: "--font-roboto" },
  { id: "open-sans", name: "Open Sans", css: "--font-open-sans" }, { id: "lato", name: "Lato", css: "--font-lato" },
  { id: "montserrat", name: "Montserrat", css: "--font-montserrat" }, { id: "poppins", name: "Poppins", css: "--font-poppins" },
  { id: "nunito", name: "Nunito", css: "--font-nunito" }, { id: "raleway", name: "Raleway", css: "--font-raleway" },
  { id: "playfair", name: "Playfair Display", css: "--font-playfair" }, { id: "merriweather", name: "Merriweather", css: "--font-merriweather" },
] as const;
export type FontId = (typeof FONTS)[number]["id"];
export const FONT_USES = ["heading", "body"] as const;
export type FontUse = (typeof FONT_USES)[number];
export const BRAND_FONTS: Record<FontUse, FontId> = client.fonts;

export const isFont = (id: unknown): id is FontId => FONTS.some((f) => f.id === id);
export const fontOf = (brand: HubBrand | undefined, use: FontUse): FontId => { const id = brand?.[use]; return isFont(id) ? id : BRAND_FONTS[use]; };
export const fontCss = (id: FontId) => `var(${FONTS.find((f) => f.id === id)!.css})`;
/** Variables de `app/globals.css`, para `style`. */
export const fontStyle = (brand?: HubBrand) => ({ "--hub-heading": fontCss(fontOf(brand, "heading")), "--hub-body": fontCss(fontOf(brand, "body")) }) as React.CSSProperties;
