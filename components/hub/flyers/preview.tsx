"use client";

import { Download, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { withPhotos } from "@/lib/flyers/assets";
import type { FlyerPlan } from "@/lib/flyers/build";
import { drawFlyer, durationOf, HEIGHT, WIDTH, type Flyer, type FlyerStyle } from "@/lib/flyers/draw";
import type { SongChoice } from "@/lib/flyers/songs";
import { audioContext, soundtrack } from "@/lib/flyers/sound";
import type { HubStrings } from "@/lib/i18n/hub";

/** El flyer en movimiento, igual al archivo que se descarga. */
export function FlyerPreview({ plan, song, style, busy, onClose, onDownload, t, close }: { plan: FlyerPlan; song?: SongChoice; style: FlyerStyle; busy: boolean; onClose: () => void; onDownload: () => void; t: HubStrings["flyers"]; close: string }) {
  const ref = useRef<HTMLCanvasElement>(null), second = useRef(0), [flyer, setFlyer] = useState<Flyer>(), [playing, setPlaying] = useState(true), [sound, setSound] = useState<AudioBuffer>(), [silent, setSilent] = useState(false), songId = song?.id, startAt = song?.startAt ?? 0;
  useEffect(() => { let live = true; if (songId) soundtrack({ id: songId, startAt }, durationOf(plan.flyer)).then((b) => live && setSound(b), () => live && setSilent(true)); return () => { live = false; }; }, [songId, startAt, plan]);
  useEffect(() => { let live = true; void withPhotos(plan.flyer).then((f) => live && setFlyer(f)); return () => { live = false; }; }, [plan]);
  useEffect(() => {
    const c = ref.current?.getContext("2d");
    // Con música, espera a que esté lista para empezar juntas.
    if (!flyer || !c || !playing || (songId && !sound && !silent)) return;
    const music = sound && audioContext().createBufferSource();
    if (music) { music.buffer = sound; music.loop = true; music.connect(audioContext().destination); music.start(0, second.current); }
    let id = 0, last = performance.now();
    c.setTransform(0.5, 0, 0, 0.5, 0, 0);
    const step = (now: number) => { second.current = (second.current + Math.max(0, now - last) / 1000) % durationOf(flyer); last = now; drawFlyer(c, flyer, style, second.current); id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(id); music?.stop(); };
  }, [flyer, style, playing, sound, songId, silent]);
  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }} title={plan.title} closeLabel={close}>
      <canvas ref={ref} width={WIDTH / 2} height={HEIGHT / 2} role="img" aria-label={plan.title} className="mx-auto aspect-[9/16] max-h-[62dvh] rounded-lg bg-muted" />
      {song && <p className="mt-3 text-center text-sm text-muted-foreground">{silent ? t.music.cantPlay : `${t.music.label}: ${song.name}`}</p>}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Button type="button" variant="outline" onClick={() => setPlaying(!playing)}>{playing ? <Pause aria-hidden /> : <Play aria-hidden />}{playing ? t.pause : t.play}</Button>
        <Button type="button" disabled={busy} onClick={onDownload}><Download aria-hidden />{busy ? t.making : t.download}</Button>
      </div>
    </Dialog>
  );
}
