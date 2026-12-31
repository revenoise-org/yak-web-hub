import type { Cover, HubAppearance, HubBrand, HubLang, Theme } from "@/lib/data/types";
import { contrast } from "./contrast";
import { FONT_USES, isFont, YAK_FONTS } from "./fonts";
import type { GroupId } from "./pages";

/** Lo que Super admin puede cambiar del Hub. Lo que no se toca se queda como lo definió la marca. */
export type CoverId = "home" | "login" | GroupId;
export const COVERS: readonly CoverId[] = ["home", "docs", "metrics", "agenda", "operations", "web", "settings", "login"];
export const FOCUS = ["top", "center", "bottom"] as const;
export const COLORS = ["primary", "accent", "background"] as const;
export type ColorId = (typeof COLORS)[number];
export const THEMES: readonly Theme[] = ["light", "dark"];
export const WELCOME_MAX = 90, NAME_MAX = 30;
export const HUB_NAME = "Yak Hub";
export type BrandImage = "logo" | "logoDark" | "icon";
export const BRAND_IMAGES: readonly BrandImage[] = ["logo", "logoDark", "icon"];
export const BRAND_MAX_UPLOAD = 4 * 1024 * 1024;
/** Los logos se guardan con un código; no son fotos de la biblioteca. */
export const BRAND_FILE = /^\/media\/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.webp$/;
export const appIcon = (brand?: HubBrand) => brand?.icon?.replace("/media/", "/app-icon/").replace(".webp", ".png");

/** Fotos con las que empieza el Hub. La entrada empieza sin foto. */
const PHOTOS: Record<Exclude<CoverId, "login">, [string, string]> = {
  home: ["fiesta", "50% 35%"], docs: ["casa", "50% 75%"], metrics: ["bar", "50% 25%"], agenda: ["baile", "50% 40%"],
  operations: ["cuarto-privado", "50% 50%"], web: ["lounge", "50% 20%"], settings: ["neon", "50% 48%"],
};
const POSITION = { top: "50% 10%", center: "50% 50%", bottom: "50% 90%" };
export interface Photo { src: string; position: string }

export function coverPhoto(look: Pick<HubAppearance, "images">, id: CoverId): Photo | null {
  const own = look.images[id];
  if (own) return { src: own.url, position: POSITION[own.focus] };
  return id === "login" ? null : { src: `/photos/${PHOTOS[id][0]}.webp`, position: PHOTOS[id][1] };
}
export const welcomeText = (look: Pick<HubAppearance, "welcome">, lang: HubLang, initial: string) => look.welcome?.[lang] || initial;

/** Los mismos valores de app/globals.css. */
export const ORIGINAL: Record<Theme, Record<ColorId, string>> = {
  light: { primary: "#3d2c5e", accent: "#d5e8e9", background: "#ffffff" },
  dark: { primary: "#74b4b6", accent: "#46366b", background: "#231938" },
};
const SURFACE: Record<Theme, { card: string; text: string[] }> = {
  light: { card: "#ffffff", text: ["#3d2c5e", "#6a5d84"] }, dark: { card: "#2d2147", text: ["#f4f1f9", "#c3b9d6"] },
};
/** Propuestas de la paleta; también se puede escribir otro color. */
export const SUGGESTED: Record<Theme, Record<ColorId, string[]>> = {
  light: { primary: ["#3d2c5e", "#74b4b6", "#f07d5e", "#feddaa"], accent: ["#d5e8e9", "#feddaa", "#74b4b6", "#f07d5e"], background: ["#ffffff", "#eef6f7"] },
  dark: { primary: ["#74b4b6", "#f07d5e", "#feddaa", "#ffffff"], accent: ["#46366b", "#74b4b6", "#f07d5e", "#feddaa"], background: ["#231938", "#2d2147", "#3d2c5e"] },
};
const isColor = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-f]{6}$/.test(v);
const LETTERS = ["#ffffff", "#3d2c5e", "#231938"];
const lettersOn = (color: string) => LETTERS.find((c) => contrast(c, color) >= 4.5);

/** `read`: las letras no se leerían. `hidden`: se confundiría con el fondo. */
export function colorProblem(theme: Theme, id: ColorId, color: string): "read" | "hidden" | null {
  const { card, text } = SURFACE[theme];
  if (id === "background") return text.every((c) => contrast(c, color) >= 4.5) ? null : "read";
  if (!lettersOn(color)) return "read";
  return contrast(color, card) < 1.15 ? "hidden" : null;
}

/** Variables de color de una apariencia, para `style`. Solo lleva lo que cambió. */
export function appearanceStyle(look: Pick<HubAppearance, "colors">, theme: Theme): React.CSSProperties {
  const { primary, accent, background } = look.colors[theme] ?? {};
  return {
    ...(primary && { "--primary": primary, "--primary-foreground": lettersOn(primary) }),
    ...(accent && { "--accent": accent, "--accent-foreground": lettersOn(accent) }),
    ...(background && { "--background": background }),
  } as React.CSSProperties;
}

type Look = Omit<HubAppearance, "id" | "modulesOff" | "updatedAt">;
const object = (v: unknown) => (typeof v === "object" && v !== null ? v : {}) as Record<string, unknown>;
/** Deja solo lo válido y distinto del original. `null`: hay un color que no se puede usar o una foto que no es de la biblioteca. */
export function cleanAppearance(input: unknown, photos: string[]): Look | null {
  const raw = object(input), images: Look["images"] = {}, colors: Look["colors"] = {};
  for (const id of COVERS) {
    const own = object(raw.images)[id];
    if (!own) continue;
    const { url, focus } = object(own), at = FOCUS.find((f) => f === focus) ?? "center";
    if (typeof url !== "string" || !photos.includes(url)) return null;
    images[id] = { url, focus: at } satisfies Cover;
  }
  for (const theme of THEMES) for (const id of COLORS) {
    const color = object(object(raw.colors)[theme])[id];
    if (color === undefined || color === ORIGINAL[theme][id]) continue;
    if (!isColor(color) || colorProblem(theme, id, color)) return null;
    colors[theme] = { ...colors[theme], [id]: color };
  }
  const say = (lang: HubLang) => String(object(raw.welcome)[lang] ?? "").trim().slice(0, WELCOME_MAX);
  const welcome = { es: say("es"), en: say("en") };
  const own = object(raw.brand), brand: HubBrand = {}, name = String(own.name ?? "").trim().slice(0, NAME_MAX);
  if (name && name !== HUB_NAME) brand.name = name;
  for (const k of BRAND_IMAGES) {
    const url = own[k];
    if (!url) continue;
    if (typeof url !== "string" || !BRAND_FILE.test(url)) return null;
    brand[k] = url;
  }
  for (const use of FONT_USES) if (isFont(own[use]) && own[use] !== YAK_FONTS[use]) brand[use] = own[use];
  if (own.hideName === true && brand.logo) brand.hideName = true;
  return { images, colors, ...(Object.keys(brand).length && { brand }), ...((welcome.es || welcome.en) && { welcome }) };
}
