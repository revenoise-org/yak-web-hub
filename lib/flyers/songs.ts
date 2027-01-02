import type { Attachment, Id } from "@/lib/data/types";

/** Ambiente de una canción. Con eso se elige sola la de cada flyer. */
export const MOODS = ["calm", "happy", "party"] as const;
export type Mood = (typeof MOODS)[number];
/** Una canción con permiso de uso comercial. `proof` es el comprobante: sin él no se guarda. */
export interface FlyerSong { id: Id; name: string; mood: Mood; /** Segundo donde empieza a sonar. */ startAt: number; /** Segundos. */ duration: number; /** De dónde salió la licencia. */ source: string; file: Attachment; proof: Attachment; createdAt: string }
/** Lo que necesita quien solo descarga flyers. */
export type SongChoice = Pick<FlyerSong, "id" | "name" | "mood" | "startAt" | "duration">;

export const SONG_RULES = { maxUpload: 12 * 1024 * 1024, minSeconds: 10, maxSeconds: 600, max: 30, name: 80, source: 120 } as const;

export interface SongFields { name: string; mood: Mood; startAt: number; source: string }
/** `null`: falta algo. El inicio siempre deja por lo menos unos segundos de canción. */
export function cleanSong(input: unknown, duration: number): SongFields | null {
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>, text = (k: string) => String(raw[k] ?? "").replace(/\s+/g, " ").trim();
  const name = text("name"), source = text("source"), mood = MOODS.find((m) => m === raw.mood), start = Number(raw.startAt);
  if (!name || name.length > SONG_RULES.name || !source || source.length > SONG_RULES.source || !mood || !Number.isFinite(start)) return null;
  return { name, source, mood, startAt: Math.round(Math.min(Math.max(0, start), Math.max(0, duration - SONG_RULES.minSeconds)) * 10) / 10 };
}
export const cleanDuration = (v: unknown) => { const n = Number(v); return n >= SONG_RULES.minSeconds && n <= SONG_RULES.maxSeconds ? Math.round(n * 10) / 10 : null; };

/** Qué ambientes prueba cada tipo de flyer, en orden. */
const TASTE = { night: ["party", "happy", "calm"], day: ["happy", "calm", "party"], calm: ["calm", "happy", "party"] } as const;
/** La canción de un flyer: la elegida, o una que vaya con él. `key` reparte entre varias del mismo ambiente, siempre igual. */
export function songFor<T extends Pick<FlyerSong, "id" | "mood">>(songs: readonly T[], key: string, kind: keyof typeof TASTE, chosen?: string): T | undefined {
  if (chosen === "none") return undefined;
  const own = songs.find((s) => s.id === chosen);
  if (own) return own;
  const mood = TASTE[kind].find((m) => songs.some((s) => s.mood === m)), fit = songs.filter((s) => s.mood === mood);
  return fit.length ? fit[[...key].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % fit.length] : undefined;
}
