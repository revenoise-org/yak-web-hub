"use client";

import { useTransition } from "react";
import { ribbonToneAction } from "@/app/hub/hub-actions";
import { PublicSwitch } from "@/components/hub/agenda/week-tools";
import { ribbonTones } from "@/components/web/promo-ribbon";
import { RIBBON_TONES, type RibbonTone } from "@/lib/hub/ribbon";
import type { HubStrings } from "@/lib/i18n/hub";
import { cn } from "@/lib/utils";

/** Enciende el listón de la web y elige su color. Qué promociones salen se marca en cada una. */
export function RibbonSettings({ value, canEdit, count, t }: { value: { on: boolean; tone: RibbonTone }; canEdit: boolean; count: number; t: HubStrings["ops"] }) {
  const [pending, start] = useTransition();
  return (
    <section className="mb-5 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
      <h2 className="text-lg">{t.ribbonTitle}</h2>
      <p className="mt-1 max-w-prose text-sm text-muted-foreground">{t.ribbonText}</p>
      {canEdit && <div className="mt-2 flex flex-wrap items-center gap-x-8 gap-y-2">
        <PublicSwitch name="showRibbon" value={value.on} label={t.ribbonOn} />
        <fieldset disabled={pending} className="flex flex-wrap items-center gap-2"><legend className="float-left mr-2 text-sm font-medium">{t.ribbonColor}</legend>
          {RIBBON_TONES.map((tone) => <button key={tone} type="button" aria-pressed={tone === value.tone} onClick={() => start(() => ribbonToneAction(tone))}
            className={cn("min-h-11 rounded-full px-4 text-sm font-bold ring-1 ring-foreground/20 aria-pressed:outline-3 aria-pressed:outline-offset-2 aria-pressed:outline-ring lg:min-h-9", ribbonTones[tone])}>{t.ribbonTones[tone]}</button>)}</fieldset>
      </div>}
      <p role="status" className="mt-3 text-sm font-medium">{!value.on ? t.ribbonOff : count ? `${t.ribbonCount}: ${count}` : t.ribbonEmpty}</p>
    </section>
  );
}
