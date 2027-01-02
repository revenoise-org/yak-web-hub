"use client";

import { Download, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { FlyerPreview } from "@/components/hub/flyers/preview";
import { FlyerSettingsForm } from "@/components/hub/flyers/settings";
import { SongLibrary } from "@/components/hub/flyers/songs";
import { MediaPicker } from "@/components/hub/editor/media-picker";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { Card, EmptyState, SectionHead } from "@/components/ui/surface";
import { toast } from "@/components/ui/toast";
import type { FlyersView } from "@/lib/data/flyers";
import { flyerStyle, withPhotos } from "@/lib/flyers/assets";
import { planFlyers, type FlyerPlan } from "@/lib/flyers/build";
import { drawFlyer, durationOf, HEIGHT, WIDTH, type Flyer, type FlyerStyle } from "@/lib/flyers/draw";
import { songFor } from "@/lib/flyers/songs";
import { audioContext, soundtrack } from "@/lib/flyers/sound";
import type { HubStrings } from "@/lib/i18n/hub";

/** El cuadro que mejor cuenta cada flyer, ya con todo a la vista. */
const stillAt = (f: Flyer) => (f.kind === "week" ? 2 : 2.6);

function Still({ plan, style, label }: { plan: FlyerPlan; style: FlyerStyle; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    void withPhotos(plan.flyer).then((f) => {
      const c = live && ref.current?.getContext("2d");
      if (c) { c.setTransform(0.5, 0, 0, 0.5, 0, 0); drawFlyer(c, f, style, stillAt(f)); }
    });
    return () => { live = false; };
  }, [plan, style]);
  return <canvas ref={ref} width={WIDTH / 2} height={HEIGHT / 2} role="img" aria-label={label} className="aspect-[9/16] w-full rounded-lg bg-muted" />;
}

/** Flyers de la semana. Se dibujan y se vuelven video en este navegador. Lo que cambia en los ajustes se ve aquí antes de guardar. */
export function FlyerBoard({ startsOn, view, t: all }: { startsOn: string; view: FlyersView; t: HubStrings }) {
  const t = all.flyers;
  const [settings, setSettings] = useState(view.settings), [media, setMedia] = useState(view.media);
  const [style, setStyle] = useState<FlyerStyle>(), [failed, setFailed] = useState(false), [open, setOpen] = useState<FlyerPlan>();
  const [job, setJob] = useState<{ n: number; of: number; done: number }>(), stop = useRef(false);

  const plans = useMemo(() => {
    const url = (id?: string) => (id ? (media.find((m) => m.id === id)?.url ?? view.photos[id]) : undefined);
    const slots = view.slots.map((s) => { const photo = url(settings.photos[s.catalogId]) ?? s.photo; return { ...s, photo }; });
    return planFlyers(startsOn, slots, { lang: settings.lang, prices: settings.prices, cover: url(settings.cover) ?? slots.find((s) => s.photo)?.photo });
  }, [startsOn, view, media, settings.photos, settings.lang, settings.prices, settings.cover]);

  useEffect(() => {
    let live = true;
    const wait = setTimeout(() => flyerStyle(settings).then((s) => live && setStyle(s), () => live && setFailed(true)), 200);
    return () => { live = false; clearTimeout(wait); };
  }, [settings]);

  const songOf = (plan: FlyerPlan) => songFor(view.songs, plan.music.key, plan.music.kind, settings.music?.[plan.music.key]);
  /** De uno en uno: así no se satura la computadora. */
  async function download(list: FlyerPlan[]) {
    if (!style || job) return;
    stop.current = false;
    setJob({ n: 1, of: list.length, done: 0 });
    try {
      const { flyerVideo, canMakeVideo } = await import("@/lib/flyers/video");
      if (!(await canMakeVideo())) return toast(t.noVideo, true);
      for (const [i, plan] of list.entries()) {
        let shown = 0;
        const song = songOf(plan), sound = song && (await soundtrack(song, durationOf(plan.flyer)));
        const file = await flyerVideo(await withPhotos(plan.flyer), style, (done) => { if (done - shown >= 0.05 || done === 1) { shown = done; setJob({ n: i + 1, of: list.length, done }); } }, () => stop.current, sound);
        if (!file) return;
        const link = document.createElement("a"), url = URL.createObjectURL(file);
        link.href = url; link.download = `${plan.file}.mp4`; link.click();
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      }
      toast(t.ready);
    } catch (e) { console.error(e); toast(t.failed, true); } finally { setJob(undefined); }
  }

  const groups = [["week", t.week], ["day", t.days], ["activity", t.activities]] as const;
  const pickPhoto = (plan: FlyerPlan) => {
    if (!view.edit || plan.flyer.kind === "day") return null;
    const id = plan.catalogId, set = (photo?: string) => setSettings((s) => { if (!id) return { ...s, cover: photo }; const { [id]: _, ...rest } = s.photos; return { ...s, photos: photo ? { ...rest, [id]: photo } : rest }; });
    return <MediaPicker kind="image" label={t.photo} hint={false} preview={false} value={id ? settings.photos[id] : settings.cover} media={media} onAdd={(m) => setMedia((list) => [m, ...list])} onChange={set} t={all.editor} />;
  };
  const pickSong = (plan: FlyerPlan) => {
    const { key } = plan.music, chosen = settings.music?.[key], auto = songFor(view.songs, key, plan.music.kind);
    if (!view.songs.length) return null;
    if (!view.edit) return <p className="text-sm text-muted-foreground">{t.music.label}: {songOf(plan)?.name ?? t.music.none}</p>;
    const set = (id: string) => setSettings((s) => { const { [key]: _, ...rest } = s.music ?? {}, music = id ? { ...rest, [key]: id } : rest; const { music: __, ...others } = s; return Object.keys(music).length ? { ...others, music } : others; });
    return <label className="text-sm font-medium">{t.music.label}<select value={chosen === "none" || view.songs.some((s) => s.id === chosen) ? chosen : ""} onChange={(e) => set(e.target.value)} className={`mt-1 ${fieldClass}`}><option value="">{t.music.auto} ({auto?.name})</option>{view.songs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}<option value="none">{t.music.none}</option></select></label>;
  };
  return (
    <div className="mt-6 flex flex-col gap-8">
      {view.edit && <FlyerSettingsForm value={settings} saved={view.settings} onChange={setSettings} t={all} />}
      {view.edit && <SongLibrary songs={view.library} t={all} />}
      {failed && <p role="alert" className="text-destructive">{t.failed}</p>}
      {!plans.length ? <EmptyState title={t.empty} /> : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" disabled={!style || !!job} onClick={() => download(plans)}><Download aria-hidden />{t.downloadAll} ({plans.length})</Button>
            {job ? <><p role="status" className="text-sm tabular-nums">{t.making} {job.n} {t.of} {job.of} · {Math.round(job.done * 100)}%</p><Button type="button" variant="ghost" onClick={() => { stop.current = true; }}>{t.cancel}</Button></> : <p className="max-w-prose text-sm text-muted-foreground">{t.allNote}</p>}
          </div>
          {groups.map(([kind, title]) => (
            <section key={kind} aria-label={title}><SectionHead title={title} />
              <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
                {plans.filter((p) => p.flyer.kind === kind).map((plan) => (
                  <li key={plan.id}><Card className="flex h-full flex-col gap-2 p-2.5">
                    {style ? <button type="button" onClick={() => { if (songOf(plan)) audioContext(); setOpen(plan); }} aria-label={`${t.preview}: ${plan.title}`} className="group relative rounded-lg"><Still plan={plan} style={style} label={plan.title} /><span className="absolute top-2 right-2 flex size-9 items-center justify-center rounded-full bg-noche/70 text-white group-hover:bg-noche"><Play aria-hidden className="size-4" /></span></button> : <div className="aspect-[9/16] w-full rounded-lg bg-muted" />}
                    <p className="text-sm font-medium text-pretty">{plan.title}</p>
                    <div className="mt-auto flex flex-col gap-2"><Button type="button" variant="outline" disabled={!style || !!job} onClick={() => download([plan])} aria-label={`${t.download}: ${plan.title}`}><Download aria-hidden />{t.download}</Button>{pickSong(plan)}{pickPhoto(plan)}</div>
                  </Card></li>
                ))}
              </ul></section>
          ))}
        </>
      )}
      {open && style && <FlyerPreview plan={open} song={songOf(open)} style={style} busy={!!job} onClose={() => setOpen(undefined)} onDownload={() => download([open])} t={t} close={all.close} />}
    </div>
  );
}
