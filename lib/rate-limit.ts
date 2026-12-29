/** Máximo de intentos por persona en una ventana de tiempo. Vive en memoria: basta para un solo servidor. */
export function createLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return (key: string, now = Date.now()): boolean => {
    for (const [k, times] of hits) if (times.every((t) => now - t >= windowMs)) hits.delete(k);
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) return false;
    hits.set(key, [...recent, now]);
    return true;
  };
}
