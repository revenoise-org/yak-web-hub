import type { Theme } from "@/lib/data/types";
import type { ColorId, CoverId } from "@/lib/hub/appearance";

/** Fotos con las que empieza el Hub. La entrada empieza sin foto. */
export const hubPhotos: Record<Exclude<CoverId, "login">, [string, string]> = {
  home: ["fiesta", "50% 35%"], docs: ["casa", "50% 75%"], metrics: ["bar", "50% 25%"], agenda: ["baile", "50% 40%"],
  operations: ["cuarto-privado", "50% 50%"], web: ["lounge", "50% 20%"], settings: ["neon", "50% 48%"],
};

/** Los mismos valores de `client/theme.css`. */
export const ORIGINAL: Record<Theme, Record<ColorId, string>> = {
  light: { primary: "#3d2c5e", accent: "#d5e8e9", background: "#ffffff" },
  dark: { primary: "#74b4b6", accent: "#46366b", background: "#231938" },
};
export const SURFACE: Record<Theme, { card: string; text: string[] }> = {
  light: { card: "#ffffff", text: ["#3d2c5e", "#6a5d84"] }, dark: { card: "#2d2147", text: ["#f4f1f9", "#c3b9d6"] },
};
/** Propuestas de la paleta; también se puede escribir otro color. */
export const SUGGESTED: Record<Theme, Record<ColorId, string[]>> = {
  light: { primary: ["#3d2c5e", "#74b4b6", "#f07d5e", "#feddaa"], accent: ["#d5e8e9", "#feddaa", "#74b4b6", "#f07d5e"], background: ["#ffffff", "#eef6f7"] },
  dark: { primary: ["#74b4b6", "#f07d5e", "#feddaa", "#ffffff"], accent: ["#46366b", "#74b4b6", "#f07d5e", "#feddaa"], background: ["#231938", "#2d2147", "#3d2c5e"] },
};
/** Colores de letra que se prueban sobre un color elegido. */
export const LETTERS = ["#ffffff", "#3d2c5e", "#231938"];
