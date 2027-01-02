"use client";

import { Palette } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { client } from "@/client";
import { Still } from "@/components/hub/flyers/still";
import { Button } from "@/components/ui/button";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { fieldClass } from "@/components/ui/field";
import { ART, ART_IDS, type ArtId } from "@/lib/flyers/art";
import type { FlyerPlan } from "@/lib/flyers/build";
import type { FlyerStyle, PromoItem } from "@/lib/flyers/draw";
import type { PromoLook } from "@/lib/flyers/promos";
import { PROMO_BACKS, PROMO_LIMITS } from "@/lib/flyers/settings";
import type { HubStrings } from "@/lib/i18n/hub";

function Icon({ id, font }: { id: ArtId; font: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 128, 128); c.setTransform(0.165, 0, 0, 0.165, 64, 122); ART[id](c, 1.3, font);
  }, [id, font]);
  return <canvas ref={ref} width={128} height={128} aria-hidden className="size-14 rounded-md" style={{ background: `${client.flyers.colors.main}40` }} />;
}

/** Dibujo, color, sello y detalle del flyer de una promo. Se ve al momento; queda al guardar los ajustes. */
export function PromoLookEditor({ plan, item, look = {}, style, onChange, t, close }: { plan: FlyerPlan; item: PromoItem<string>; look?: PromoLook; style: FlyerStyle; onChange: (look: PromoLook) => void; t: HubStrings["flyers"]; close: string }) {
  const p = t.promo, [open, setOpen] = useState(false), full = item.art.length > 1;
  const set = (change: Partial<PromoLook>) => onChange(Object.fromEntries(Object.entries({ ...look, ...change }).filter(([, v]) => v !== undefined && v !== "")));
  const toggle = (id: ArtId) => {
    const own = look.art ?? [], next = own.includes(id) ? own.filter((x) => x !== id) : [...own, id].slice(-2);
    set({ art: next.length ? next : undefined });
  };
  const { colors } = client.flyers, swatch = { main: colors.main, warm: colors.warm, accent: colors.accent, night: colors.ink };
  return (<>
    <Button type="button" variant="outline" onClick={() => setOpen(true)} aria-label={`${p.look}: ${plan.title}`}><Palette aria-hidden />{p.look}</Button>
    <Dialog open={open} onOpenChange={setOpen} title={plan.title} closeLabel={close} wide>
      <div className="grid gap-6 sm:grid-cols-[13rem_minmax(0,1fr)]">
        <div className="mx-auto w-40 sm:sticky sm:top-0 sm:w-full sm:self-start"><Still plan={plan} style={style} label={plan.title} /></div>
        <div className="flex min-w-0 flex-col gap-5">
          <fieldset>
            <legend className="text-sm font-medium">{p.art}</legend>
            <p className="text-sm text-muted-foreground">{item.photo ? p.hasPhoto : p.artNote}</p>
            <div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] gap-2">
              {ART_IDS.map((id) => <button key={id} type="button" aria-pressed={item.art.includes(id)} onClick={() => toggle(id)} className="flex min-h-11 flex-col items-center gap-1 rounded-lg p-1.5 text-center text-xs ring-1 ring-foreground/10 hover:bg-muted aria-pressed:bg-muted aria-pressed:ring-2 aria-pressed:ring-primary"><Icon id={id} font={style.heading} />{p.arts[id]}</button>)}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">{look.art ? <Button type="button" variant="ghost" size="sm" onClick={() => set({ art: undefined })}>{p.auto}</Button> : <p>{p.isAuto}</p>}{full && look.art && <p>{p.two}</p>}</div>
          </fieldset>
          <fieldset>
            <legend className="text-sm font-medium">{p.back}</legend>
            <div className="mt-1 flex flex-wrap gap-2">{PROMO_BACKS.map((b) => <button key={b} type="button" aria-pressed={item.back === b} onClick={() => set({ back: b })} className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm ring-1 ring-foreground/10 hover:bg-muted aria-pressed:bg-muted aria-pressed:ring-2 aria-pressed:ring-primary"><span aria-hidden className="size-5 rounded-full ring-1 ring-foreground/15" style={{ background: swatch[b] }} />{p.backs[b]}</button>)}</div>
          </fieldset>
          <label className="text-sm font-medium">{p.badge}<input value={look.badge ?? ""} placeholder={look.badge ? "" : item.badge} maxLength={PROMO_LIMITS.badge} onChange={(e) => set({ badge: e.target.value })} className={`mt-1 ${fieldClass}`} /><span className="mt-1 block font-normal text-muted-foreground">{p.badgeNote}</span></label>
          <label className="text-sm font-medium">{p.text}<textarea rows={2} value={look.text ?? ""} placeholder={look.text ? "" : item.text} maxLength={PROMO_LIMITS.text} onChange={(e) => set({ text: e.target.value })} className={`mt-1 h-auto py-2 ${fieldClass}`} /><span className="mt-1 flex justify-between gap-3 font-normal text-muted-foreground"><span>{p.textNote}</span><span className="tabular-nums">{(look.text ?? "").length}/{PROMO_LIMITS.text}</span></span></label>
        </div>
      </div>
      <DialogFooter><p className="mr-auto text-sm text-muted-foreground">{p.saveNote}</p><Button type="button" onClick={() => setOpen(false)}>{p.ok}</Button></DialogFooter>
    </Dialog>
  </>);
}
