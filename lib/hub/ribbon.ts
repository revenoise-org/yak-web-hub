import type { AgendaSettings, Localized, ManualPromotion } from "@/lib/data/types";

export const RIBBON_TONES = ["atardecer", "arena", "laguna", "noche"] as const;
export type RibbonTone = (typeof RIBBON_TONES)[number];
export const isRibbonTone = (v: unknown): v is RibbonTone => (RIBBON_TONES as readonly unknown[]).includes(v);

export interface PublicRibbon { tone: RibbonTone; promos: { id: string; text: Localized; discount: number; code?: string; link?: string; validTo: string; showUntil: boolean }[] }

/** El listón encendido, si no se ha tocado, y su color. */
export const ribbonSettings = (s: AgendaSettings) => ({ on: s.showRibbon ?? true, tone: s.ribbonTone ?? ("atardecer" as RibbonTone) });

/** Lo que sale en el listón: solo promociones marcadas, activas y vigentes. Se arma campo por campo; las notas internas nunca salen. */
export function publicRibbon(promotions: ManualPromotion[], settings: AgendaSettings, today: string): PublicRibbon | null {
  const { on, tone } = ribbonSettings(settings);
  const promos = promotions.filter((p) => p.ribbon && p.active && p.validFrom <= today && p.validTo >= today)
    .sort((a, b) => a.validTo.localeCompare(b.validTo))
    .map((p) => ({ id: p.id, text: p.webText && Object.values(p.webText.values).some((v) => v?.trim()) ? p.webText : { values: { es: p.name } }, discount: p.discount, ...(p.code && { code: p.code }), ...(p.webLink && { link: p.webLink }), validTo: p.validTo, showUntil: p.showUntil === true }));
  return on && promos.length ? { tone, promos } : null;
}
