/** Datos del negocio que leen los buscadores. Tipos de hospedaje según schema.org. */
export const BUSINESS_TYPES = ["Hostel", "Hotel", "BedAndBreakfast", "Resort", "Motel", "VacationRental", "Campground", "LodgingBusiness"] as const;
export const PRICE_RANGES = ["$", "$$", "$$$", "$$$$"] as const;

/** "18.5, -88.3", como lo copia Google Maps. */
export function readGeo(value = ""): { latitude: number; longitude: number } | null {
  const m = /^(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/.exec(value.trim());
  const [latitude, longitude] = [Number(m?.[1]), Number(m?.[2])];
  return m && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180 ? { latitude, longitude } : null;
}
const RULES: Record<string, (v: string) => boolean> = {
  businessType: (v) => (BUSINESS_TYPES as readonly string[]).includes(v), priceRange: (v) => (PRICE_RANGES as readonly string[]).includes(v), geo: (v) => !!readGeo(v),
};
export const businessFactOk = (key: string, value: string) => RULES[key]?.(value) ?? true;

/** El código de Search Console, aunque peguen la etiqueta completa. */
export const googleCode = (value: unknown) => { const v = typeof value === "string" ? value.trim() : ""; return /content\s*=\s*["']([^"']+)["']/i.exec(v)?.[1].trim() ?? v; };
export const googleCodeOk = (code: string) => /^[\w-]{20,100}$/.test(code);
