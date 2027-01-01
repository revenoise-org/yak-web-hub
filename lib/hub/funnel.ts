export interface FunnelStage { key: string; label: string; count: number; /** Del total que llegó, en %. */ share: number; /** De la etapa anterior, en %. La primera no lleva. */ rate?: number; /** Personas que no siguieron desde la etapa anterior. */ lost?: number; /** Cambio contra el periodo anterior, en %. */ change?: number; /** Puntos que subió o bajó el paso contra el periodo anterior. */ rateChange?: number }
export interface Funnel { stages: FunnelStage[]; /** Etapa donde menos gente sigue. */ worst?: string }

const part = (n: number, of: number) => (of > 0 ? (100 * n) / of : 0);
/** Las etapas en orden, con lo que pasa y lo que se pierde en cada una. */
export function funnelOf(now: { key: string; label: string; count: number }[], before: { key: string; count: number }[]): Funnel {
  const old = new Map(before.map((b) => [b.key, b.count]));
  const stages = now.map((s, i): FunnelStage => {
    const prev = now[i - 1], was = old.get(s.key), wasPrev = prev && old.get(prev.key);
    const rate = prev && prev.count > 0 ? part(s.count, prev.count) : undefined;
    return { ...s, share: part(s.count, now[0].count), ...(prev && { lost: Math.max(0, prev.count - s.count) }), ...(rate !== undefined && { rate }), ...(was && { change: part(s.count - was, was) }), ...(rate !== undefined && was !== undefined && wasPrev && { rateChange: rate - part(was, wasPrev) }) };
  });
  const worst = stages.filter((s) => s.rate !== undefined).sort((a, b) => a.rate! - b.rate!)[0];
  return { stages, ...(worst && { worst: worst.key }) };
}
