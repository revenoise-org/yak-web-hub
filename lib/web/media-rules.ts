import { client } from "@/client";

const PHOTOS = client.photos;
/** Límites de lo que se sube a la web, para que cargue rápido. El navegador avisa antes de subir y el servidor lo vuelve a revisar. */
export const MEDIA_RULES = {
  image: { maxUpload: 15 * 1024 * 1024, /** Lado mayor mínimo: menos se ve borrosa. */ minSide: 600, /** Peso final, según el brandbook. */ target: 200 * 1024 },
  video: { maxUpload: 12 * 1024 * 1024, maxSeconds: 30, maxSide: 1920 },
} as const;
export type MediaError = "type" | "size" | "video_size" | "small" | "long" | "large";

/** Intentos para llegar al peso final: primero baja la calidad y luego el tamaño. */
export const IMAGE_STEPS = [[2000, 80], [2000, 70], [1800, 66], [1600, 64], [1400, 60], [1200, 56], [1000, 50]] as const;

/** Nombres que pone la cámara o WhatsApp: no dicen nada a los buscadores. */
const NOISE = /^(img|dsc[nf]?|pxl|mvi|vid|video|image|imagen|foto|photo|whatsapp|screenshot|captura|untitled|sin titulo|copia|copy|final|de|at|am|pm|[a-z]{0,4}\d+|[0-9a-f]{8,})$/;

/** De "Yoga en el muelle.JPG" a "yoga-en-el-muelle". Vacío si no dice nada. */
export function mediaTopic(text: string): string {
  const words = text.replace(/\.[a-z0-9]{2,5}$/i, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  if (!words.some((w) => /[a-z]{3}/.test(w) && !NOISE.test(w))) return "";
  const kept = words.filter((w) => !PHOTOS.skip.includes(w) && !/^\d{5,}$/.test(w));
  let out = "";
  for (const w of kept) { if (`${out}-${w}`.length > 50) break; out = out ? `${out}-${w}` : w; }
  return out;
}
export const mediaFileName = (topic: string, n: number, ext: string) => `${PHOTOS.prefix}-${topic || PHOTOS.fallback}-${String(n).padStart(3, "0")}.${ext}`;
const MEDIA_FILE = new RegExp(`^([0-9a-f-]{36}|${PHOTOS.prefix}-[a-z0-9]+(-[a-z0-9]+)*-\\d{3,6})\\.(webp|mp4|webm)$`);
/** También acepta los nombres anteriores, que eran un código. */
export const isMediaFile = (file: string) => MEDIA_FILE.test(file);
