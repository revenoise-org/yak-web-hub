"use client";

import { Download, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { withPhotos } from "@/lib/flyers/assets";
import type { FlyerPlan } from "@/lib/flyers/build";
import { drawFlyer, durationOf, HEIGHT, WIDTH, type Flyer, type FlyerStyle } from "@/lib/flyers/draw";
import type { HubStrings } from "@/lib/i18n/hub";

/** El flyer en movimiento, igual al archivo que se descarga. */
export function FlyerPreview({ plan, style, busy, onClose, onDownload, t, close }: { plan: FlyerPlan; style: FlyerStyle; busy: boolean; onClose: () => void; onDownload: () => void; t: HubStrings["flyers"]; close: string }) {
  const ref = useRef<HTMLCanvasElement>(null), second = useRef(0), [flyer, setFlyer] = useState<Flyer>(), [playing, setPlaying] = useState(true);
  useEffect(() => { let live = true; void withPhotos(plan.flyer).then((f) => live && setFlyer(f)); return () => { live = false; }; }, [plan]);
  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!flyer || !c || !playing) return;
    let id = 0, last = performance.now();
    c.setTransform(0.5, 0, 0, 0.5, 0, 0);
    const step = (now: number) => { second.current = (second.current + Math.max(0, now - last) / 1000) % durationOf(flyer); last = now; drawFlyer(c, flyer, style, second.current); id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [flyer, style, playing]);
  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }} title={plan.title} closeLabel={close}>
      <canvas ref={ref} width={WIDTH / 2} height={HEIGHT / 2} role="img" aria-label={plan.title} className="mx-auto aspect-[9/16] max-h-[62dvh] rounded-lg bg-muted" />
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Button type="button" variant="outline" onClick={() => setPlaying(!playing)}>{playing ? <Pause aria-hidden /> : <Play aria-hidden />}{playing ? t.pause : t.play}</Button>
        <Button type="button" disabled={busy} onClick={onDownload}><Download aria-hidden />{busy ? t.making : t.download}</Button>
      </div>
    </Dialog>
  );
}
