import "server-only";
import { unstable_cache } from "next/cache";

/** Una conexión no dejó leer. `access`: no aceptó la llave o le falta permiso. `down`: no respondió. El mensaje nunca lleva datos ni llaves. */
export class ConnectionError extends Error {
  name = "ConnectionError";
  constructor(readonly provider: "cloudbeds" | "metricool" | "ga4" | "google_flyers", readonly kind: "access" | "down", readonly detail = "") { super(`${provider}: ${kind}${detail && ` (${detail})`}`); }
}

const going = new Map<string, Promise<unknown>>();
/** Guarda un resultado ya resumido. Dos lecturas iguales al mismo tiempo cuentan como una, y un error no se guarda. */
export function remember<T>(parts: string[], seconds: number, read: () => Promise<T>): Promise<T> {
  const key = JSON.stringify(parts), now = going.get(key);
  if (now) return now as Promise<T>;
  const made = unstable_cache(read, parts, { revalidate: seconds })().finally(() => going.delete(key));
  going.set(key, made);
  return made;
}

/** Como mucho `max` consultas a la vez, para respetar los límites de cada servicio. */
export function lane(max: number) {
  let busy = 0;
  const waiting: (() => void)[] = [];
  return async <T>(work: () => Promise<T>): Promise<T> => {
    if (busy >= max) await new Promise<void>((go) => waiting.push(go)); else busy++;
    try { return await work(); } finally { const next = waiting.shift(); if (next) next(); else busy--; }
  };
}
/** Lo que ya pasó hace una semana casi no cambia: se guarda un día. Lo reciente, media hora. */
export const freshness = (to: string, today: string) => (Date.parse(today) - Date.parse(to) > 7 * 864e5 ? 86_400 : 1800);
