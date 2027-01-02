"use client";

import { CloudUpload, Download, ExternalLink, Play } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { connectDriveAction, disconnectDriveAction, flyersInDriveAction, openFlyerUploadAction } from "@/app/hub/hub-actions";
import { DriveLight, DriveList, type DriveState } from "@/components/hub/flyers/drive-list";
import { FlyerPreview } from "@/components/hub/flyers/preview";
import { FlyerSection } from "@/components/hub/flyers/section";
import { FlyerSettingsForm } from "@/components/hub/flyers/settings";
import { SongLibrary } from "@/components/hub/flyers/songs";
import { MediaPicker } from "@/components/hub/editor/media-picker";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { fieldClass } from "@/components/ui/field";
import { Card, EmptyState } from "@/components/ui/surface";
import { toast } from "@/components/ui/toast";
import type { DriveProblem } from "@/lib/data/flyer-drive";
import type { FlyersView } from "@/lib/data/flyers";
import { flyerStyle, withPhotos } from "@/lib/flyers/assets";
import { planFlyers, type FlyerPlan } from "@/lib/flyers/build";
import { drawFlyer, durationOf, HEIGHT, WIDTH, type Flyer, type FlyerStyle } from "@/lib/flyers/draw";
import { flyerPrint } from "@/lib/flyers/print";
import { songFor } from "@/lib/flyers/songs";
import { audioContext, soundtrack } from "@/lib/flyers/sound";
import type { HubStrings } from "@/lib/i18n/hub";

/** El cuadro que mejor cuenta cada flyer, ya con todo a la vista. */
const stillAt = (f: Flyer) => (f.kind === "week" ? 1.2 : 2.6);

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
export function FlyerBoard({ startsOn, view, keys, failed: came, t: all }: { startsOn: string; view: FlyersView; /** Puede abrir Settings → Llaves. */ keys: boolean; /** Con qué regresó de Google. */ failed?: DriveProblem; t: HubStrings }) {
  const t = all.flyers;
  const [settings, setSettings] = useState(view.settings), [media, setMedia] = useState(view.media);
  const [style, setStyle] = useState<FlyerStyle>(), [failed, setFailed] = useState(false), [open, setOpen] = useState<FlyerPlan>();
  const [job, setJob] = useState<{ n: number; of: number; done: number; sending?: boolean }>(), stop = useRef(false);

  const plans = useMemo(() => {
    const url = (id?: string) => (id ? (media.find((m) => m.id === id)?.url ?? view.photos[id]) : undefined);
    const slots = view.slots.map((s) => { const photo = url(settings.photos[s.catalogId]) ?? s.photo; return { ...s, photo }; });
    return planFlyers(startsOn, slots, { lang: settings.lang, prices: settings.prices, cover: url(settings.cover) ?? slots.find((s) => s.photo)?.photo, covers: Object.fromEntries(Object.entries(settings.photos).map(([k, id]) => [k, url(id)])), names: settings.names });
  }, [startsOn, view, media, settings.photos, settings.lang, settings.prices, settings.cover, settings.names]);

  useEffect(() => {
    let live = true;
    const wait = setTimeout(() => flyerStyle(settings).then((s) => live && setStyle(s), () => live && setFailed(true)), 200);
    return () => { live = false; clearTimeout(wait); };
  }, [settings]);

  const songOf = (plan: FlyerPlan) => songFor(view.songs, plan.music.key, plan.music.kind, settings.music?.[plan.music.key]);
  const printOf = (plan: FlyerPlan) => flyerPrint(plan, settings, songOf(plan));
  const [drive, setDrive] = useState<Awaited<ReturnType<typeof flyersInDriveAction>> | undefined>(came && { problem: came }), [prints, setPrints] = useState<Record<string, string>>({});
  const flat = !!settings.flat, turn = useRef(0);
  // Si se cambia de opción mientras revisa, cuenta solo la última.
  const look = useCallback(() => { const mine = ++turn.current, put = (d: Awaited<ReturnType<typeof flyersInDriveAction>>) => { if (mine === turn.current) setDrive(d); }; return flyersInDriveAction(startsOn, flat).then(put, () => put({ problem: "down" })); }, [startsOn, flat]);
  // Al volver de Google con un problema, se dice cuál; si no, se revisa la carpeta.
  useEffect(() => { if (view.upload && !came) void look(); }, [look, view.upload, came]);
  const [leaving, setLeaving] = useState(false);
  const connect = async () => { try { const r = await connectDriveAction(); if ("url" in r) location.assign(r.url); else setDrive(r); } catch { toast(t.drive.problems.down, true); } };
  useEffect(() => {
    let live = true;
    void Promise.all(plans.map(async (p) => [p.key, await flyerPrint(p, settings, songFor(view.songs, p.music.key, p.music.kind, settings.music?.[p.music.key]))])).then((list) => live && setPrints(Object.fromEntries(list)));
    return () => { live = false; };
  }, [plans, settings, view.songs]);
  const files = drive && "files" in drive ? drive.files : undefined;
  const savedOf = (plan: FlyerPlan) => files?.find((f) => f.key === plan.key) ?? files?.find((f) => !f.key && f.name === plan.file);
  const stateOf = (plan: FlyerPlan): DriveState => { const at = savedOf(plan); return !at ? "none" : at.print === prints[plan.key] && at.name === plan.file ? "saved" : "old"; };
  const chosen = plans.filter((p) => !settings.skip?.includes(p.key)), waiting = files ? chosen.filter((p) => stateOf(p) !== "saved") : [], mine = plans.map(savedOf), extra = (files ?? []).filter((f) => !mine.includes(f)).map((f) => f.name);

  /** De uno en uno: así no se satura la computadora. `deliver` dice si se sigue con el siguiente. */
  async function make(list: FlyerPlan[], deliver: (plan: FlyerPlan, file: Blob, print: string) => Promise<boolean> | boolean, done: string) {
    if (!style || job) return;
    stop.current = false;
    setJob({ n: 1, of: list.length, done: 0 });
    // En qué iba: si algo falla, el aviso dice qué fue.
    let why = t.stale;
    try {
      const { flyerVideo, canMakeVideo, canAddMusic } = await import("@/lib/flyers/video");
      why = t.failed;
      if (!(await canMakeVideo())) return toast(t.noVideo, true);
      if (list.some(songOf) && !(await canAddMusic())) return toast(t.noMusic, true);
      for (const [i, plan] of list.entries()) {
        let shown = 0;
        const song = songOf(plan), print = await printOf(plan);
        if (song) why = t.badSong.replace("{name}", () => song.name);
        const sound = song && (await soundtrack(song, durationOf(plan.flyer)));
        why = t.failed;
        const file = await flyerVideo(await withPhotos(plan.flyer), style, (done) => { if (done - shown >= 0.05 || done === 1) { shown = done; setJob({ n: i + 1, of: list.length, done }); } }, () => stop.current, sound);
        if (!file || !(await deliver(plan, file, print))) return;
      }
      toast(done);
    } catch (e) { console.error(e); toast(why, true); } finally { setJob(undefined); }
  }
  const download = (list: FlyerPlan[]) => make(list, (plan, file) => {
    const link = document.createElement("a"), url = URL.createObjectURL(file);
    link.href = url; link.download = `${plan.file}.mp4`; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return true;
  }, t.ready);
  const upload = (list: FlyerPlan[]) => make(list, async (plan, file, print) => {
    setJob((j) => j && { ...j, sending: true });
    const at = await openFlyerUploadAction(startsOn, plan.key, plan.file, print, file.size, flat);
    if ("problem" in at) { setDrive(at); toast(t.drive.problems[at.problem], true); return false; }
    // Directo a Google: el archivo pesa más de lo que acepta nuestro servidor.
    const sent = await fetch(at.to, { method: "PUT", headers: { "content-type": "video/mp4" }, body: file }).catch(() => null);
    if (!sent?.ok) { toast(t.drive.problems.down, true); return false; }
    setDrive((d) => (d && "files" in d ? { ...d, url: at.url, files: [...d.files.filter((f) => f.key !== plan.key && (f.key || f.name !== plan.file)), { key: plan.key, name: plan.file, print }] } : d));
    return true;
  }, t.drive.done);

  const groups = [["week", t.week], ["day", t.days], ["activity", t.activities]] as const;
  const pickPhoto = (plan: FlyerPlan) => {
    if (!view.edit) return null;
    const day = plan.flyer.kind === "day", id = day ? plan.music.key : plan.catalogId, set = (photo?: string) => setSettings((s) => { if (!id) return { ...s, cover: photo }; const { [id]: _, ...rest } = s.photos; return { ...s, photos: photo ? { ...rest, [id]: photo } : rest }; });
    const picker = <MediaPicker kind="image" label={t.photo} hint={false} preview={false} value={id ? settings.photos[id] : settings.cover} media={media} onAdd={(m) => setMedia((list) => [m, ...list])} onChange={set} t={all.editor} />;
    return day ? <div>{picker}<p className="mt-1 text-xs text-pretty text-muted-foreground">{id && settings.photos[id] ? t.photoFixed : t.photoTurns}</p></div> : picker;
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
            {job ? <><p role="status" className="text-sm tabular-nums">{job.sending ? t.drive.sending : t.making} {job.n} {t.of} {job.of} {!job.sending && `· ${Math.round(job.done * 100)}%`}</p><Button type="button" variant="ghost" onClick={() => { stop.current = true; }}>{t.cancel}</Button></> : <p className="max-w-prose text-sm text-muted-foreground">{t.allNote}</p>}
          </div>
          {view.upload && <Card className="flex flex-col gap-2 p-4">
            <h2 className="font-medium">{t.drive.title}</h2>
            {!drive ? <p role="status" className="text-sm text-muted-foreground">{t.drive.checking}</p> : "problem" in drive ? (
              <div className="flex flex-wrap items-center gap-3">
                <p role="status" className="max-w-prose min-w-0 flex-1 basis-60 text-sm">{t.drive.problems[drive.problem]} {drive.problem === "connect" && t.drive.scope}</p>
                {drive.problem === "unset" ? keys && <Button asChild variant="outline"><Link href="/settings/keys">{t.drive.goKeys}</Link></Button> : view.connect && drive.problem !== "down" && <Button type="button" onClick={connect}>{t.drive.connect}</Button>}
                {drive.problem === "down" && <Button type="button" variant="outline" onClick={() => { setDrive(undefined); void look(); }}>{t.drive.retry}</Button>}
              </div>
            ) : (<>
              <p className="text-sm break-words text-muted-foreground">{t.drive.folder}: {drive.name}</p>
              <div className="flex flex-wrap items-center gap-3">
                <p role="status" className="text-sm">{waiting.length ? `${waiting.length} ${t.drive.pending}` : chosen.length ? t.drive.upToDate : t.drive.noneChosen}</p>
                {!!waiting.length && <Button type="button" disabled={!style || !!job} onClick={() => upload(waiting)}><CloudUpload aria-hidden />{t.drive.uploadAll} ({waiting.length})</Button>}
                <Button asChild variant="outline"><a href={drive.url} target="_blank" rel="noreferrer"><ExternalLink aria-hidden />{t.drive.open}</a></Button>
                {view.connect && <><Button type="button" variant="ghost" disabled={!!job} onClick={connect}>{t.drive.change}</Button><Button type="button" variant="ghost" disabled={!!job} onClick={() => setLeaving(true)}>{t.drive.disconnect}</Button></>}
              </div>
              {view.edit && <div><label className="block text-sm font-medium md:w-80">{t.drive.where}<select value={flat ? "flat" : "week"} disabled={!!job} onChange={(e) => { const on = e.target.value === "flat"; setSettings(({ flat: _, ...s }) => (on ? { ...s, flat: true } : s)); }} className={`mt-1 ${fieldClass}`}><option value="week">{t.drive.byWeek}</option><option value="flat">{t.drive.direct}</option></select></label>
                <p className="mt-1 max-w-prose text-sm text-muted-foreground">{t.drive.moveNote} {flat && chosen.some((p) => settings.names?.[p.key] && !/\{(fecha|date)\}/i.test(settings.names[p.key])) && t.drive.noDate}</p></div>}
              <DriveList plans={plans} settings={settings} stateOf={stateOf} canName={view.edit} open={!view.settings.names && !view.settings.skip} onChange={setSettings} t={t} />
              {!!extra.length && <p className="text-sm break-words text-muted-foreground">{t.drive.extra} {extra.map((x) => `${x}.mp4`).join(", ")}</p>}
            </>)}
            <Confirm open={leaving} onClose={() => setLeaving(false)} busy={false} title={t.drive.sure} text={t.drive.sureText} action={t.drive.disconnect} cancel={all.keys.cancel} onConfirm={async () => { setLeaving(false); try { await disconnectDriveAction(); setDrive({ problem: "connect" }); } catch { toast(t.drive.problems.down, true); } }} />
          </Card>}
          {groups.map(([kind, title]) => (
            <FlyerSection key={kind} id={kind} title={title} count={plans.filter((p) => p.flyer.kind === kind).length}>
              <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
                {plans.filter((p) => p.flyer.kind === kind).map((plan) => (
                  <li key={plan.id}><Card className="flex h-full flex-col gap-2 p-2.5">
                    {style ? <button type="button" onClick={() => { if (songOf(plan)) audioContext(); setOpen(plan); }} aria-label={`${t.preview}: ${plan.title}`} className="group relative rounded-lg"><Still plan={plan} style={style} label={plan.title} /><span className="absolute top-2 right-2 flex size-9 items-center justify-center rounded-full bg-noche/70 text-white group-hover:bg-noche"><Play aria-hidden className="size-4" /></span></button> : <div className="aspect-[9/16] w-full rounded-lg bg-muted" />}
                    <p className="text-sm font-medium text-pretty">{plan.title}</p>
                    <div className="mt-auto flex flex-col gap-2"><Button type="button" variant="outline" disabled={!style || !!job} onClick={() => download([plan])} aria-label={`${t.download}: ${plan.title}`}><Download aria-hidden />{t.download}</Button>{files && <><DriveLight state={stateOf(plan)} t={t} />{stateOf(plan) !== "saved" && <Button type="button" variant="outline" disabled={!style || !!job} onClick={() => upload([plan])} aria-label={`${t.drive.upload}: ${plan.title}`}><CloudUpload aria-hidden />{t.drive.upload}</Button>}</>}{pickSong(plan)}{pickPhoto(plan)}</div>
                  </Card></li>
                ))}
              </ul></FlyerSection>
          ))}
        </>
      )}
      {open && style && <FlyerPreview plan={open} song={songOf(open)} style={style} busy={!!job} onClose={() => setOpen(undefined)} onDownload={() => download([open])} t={t} close={all.close} />}
    </div>
  );
}
