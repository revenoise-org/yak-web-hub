/** Una tarifa tal como la pinta el motor de Cloudbeds. */
export interface EngineRate { id: string; name: string; /** Con su signo y sus comas. */ price: string }

/** "$1,332.64" o "1.332,64 $" a número. Solo el último signo con dos cifras detrás es decimal. */
export function readPrice(text: string): number {
  const raw = text.replace(/[^\d.,]/g, ""), cents = /[.,](\d{2})$/.exec(raw);
  return raw ? Number(`${(cents ? raw.slice(0, -3) : raw).replace(/\D/g, "")}.${cents?.[1] ?? "0"}`) : NaN;
}

/** La tarifa del motor que corresponde a la elegida: por nombre, o por su precio por noche, porque el motor traduce los nombres. Con duda, ninguna. */
export function findRate(list: EngineRate[], rate: { name: string; night: number }): EngineRate | undefined {
  const same = list.filter((r) => r.name.trim() === rate.name);
  if (same.length === 1) return same[0];
  const near = list.filter((r) => Math.abs(readPrice(r.price) - rate.night) <= 0.5);
  return near.length === 1 ? near[0] : undefined;
}

/** Una visita vencida al motor de Cloudbeds. Si se deja, el motor ignora la habitación elegida y abre su portada. */
export function isStale(saved: string | null, now: number): boolean {
  try { const v = JSON.parse(saved ?? "null"); return typeof v?.routerPathname === "string" && Number(v._expiration) > 0 && Number(v._expiration) <= now; } catch { return false; }
}
