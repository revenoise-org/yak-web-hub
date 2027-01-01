"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Tag } from "lucide-react";
import type { WebLang } from "@/lib/data/types";
import type { PublicRibbon } from "@/lib/hub/ribbon";
import type { WebStrings } from "@/lib/i18n/web";
import { LOCALES } from "@/lib/web/langs";
import { pickText } from "@/lib/web/localized";
import { cn } from "@/lib/utils";
import { linkTo } from "@/lib/web/paths";

export const ribbonTones = { atardecer: "bg-atardecer text-noche", arena: "bg-arena text-noche", laguna: "bg-laguna text-noche", noche: "bg-noche text-espuma" };

/** Listón de promociones arriba de la web. Con varias, se pasan con flechas; no avanza solo. */
export function PromoRibbon({ ribbon: { tone, promos }, lang, root, t }: { ribbon: PublicRibbon; lang: WebLang; root: string; t: WebStrings }) {
  const [at, setAt] = useState(0);
  const promo = promos[at % promos.length];
  if (!promo) return null;
  const move = (by: number) => setAt((i) => (i + by + promos.length) % promos.length);
  const arrow = "grid size-11 shrink-0 place-items-center rounded-full opacity-80 transition hover:scale-110 hover:opacity-100";
  const until = new Intl.DateTimeFormat(LOCALES[lang], { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${promo.validTo}T00:00:00Z`));
  return (
    <aside aria-label={t.ribbon.label} className={cn("relative z-40 flex min-h-11 items-center justify-center gap-1 px-2", ribbonTones[tone])}>
      {promos.length > 1 && <button type="button" aria-label={t.rooms.previous} onClick={() => move(-1)} className={arrow}><ChevronLeft aria-hidden className="size-5" /></button>}
      <a aria-live="polite" href={promo.link ?? linkTo(root, "book")} {...(promo.link && { target: "_blank", rel: "noopener" })} className="flex min-h-11 flex-wrap items-center justify-center gap-x-3 gap-y-0.5 px-2 py-1.5 text-center font-medium underline-offset-4 hover:underline">
        <span className="text-balance"><Tag aria-hidden className="mr-2 inline size-4 align-[-2px]" /><strong>{pickText(promo.text, lang)}</strong>{promo.discount > 0 && <> · {promo.discount}% {t.ribbon.off}</>}</span>
        {promo.code && <span className="rounded-md border border-dashed border-current px-2 text-sm">{t.ribbon.code}: <strong translate="no">{promo.code}</strong></span>}
        {promo.showUntil && <span className="text-sm">{t.agenda.until} {until}</span>}
      </a>
      {promos.length > 1 && <button type="button" aria-label={t.rooms.next} onClick={() => move(1)} className={arrow}><ChevronRight aria-hidden className="size-5" /></button>}
    </aside>
  );
}
