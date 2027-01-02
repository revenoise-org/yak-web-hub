"use client";

import { Pause, Play, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { addSongAction, deleteSongAction, saveSongAction } from "@/app/hub/hub-actions";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { fieldClass } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import { cleanDuration, MOODS, SONG_RULES, type FlyerSong, type Mood, type SongFields } from "@/lib/flyers/songs";
import { audioContext, readAudio, songAudio } from "@/lib/flyers/sound";
import { withUploads } from "@/lib/hub/upload";
import type { HubStrings } from "@/lib/i18n/hub";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const SAMPLE = 12;

/** Escucha unos segundos desde el punto elegido. */
function Listen({ audio, startAt, name, t }: { audio: () => Promise<AudioBuffer>; startAt: number; name: string; t: HubStrings["flyers"]["music"] }) {
  const [on, setOn] = useState(false), playing = useRef<AudioBufferSourceNode>(null);
  const stop = () => { playing.current?.stop(); playing.current = null; setOn(false); };
  useEffect(() => () => { playing.current?.stop(); playing.current = null; }, [startAt]);
  const play = async () => {
    const c = audioContext();
    setOn(true);
    try {
      const source = c.createBufferSource();
      source.buffer = await audio(); source.connect(c.destination); source.onended = () => { if (playing.current === source || !playing.current) setOn(false); };
      playing.current = source; source.start(0, startAt, SAMPLE);
    } catch { setOn(false); toast(t.cantPlay, true); }
  };
  return <Button type="button" variant="outline" onClick={on ? stop : play} aria-label={`${on ? t.stop : t.listen}: ${name}`}>{on ? <Pause aria-hidden /> : <Play aria-hidden />}{on ? t.stop : t.listen}</Button>;
}

function Fields({ value, duration, set, t }: { value: SongFields; duration: number; set: (v: Partial<SongFields>) => void; t: HubStrings["flyers"]["music"] }) {
  return <>
    <label className="text-sm font-medium">{t.name}<input required value={value.name} maxLength={SONG_RULES.name} onChange={(e) => set({ name: e.target.value })} className={`mt-1 ${fieldClass}`} /></label>
    <label className="text-sm font-medium">{t.mood}<select value={value.mood} onChange={(e) => set({ mood: e.target.value as Mood })} className={`mt-1 ${fieldClass}`}>{MOODS.map((m) => <option key={m} value={m}>{t.moods[m]}</option>)}</select></label>
    <label className="text-sm font-medium md:col-span-2">{t.start}: <span className="tabular-nums">{clock(value.startAt)}</span> / <span className="tabular-nums">{clock(duration)}</span><input type="range" min={0} max={Math.max(0, duration - SONG_RULES.minSeconds)} step={0.5} value={value.startAt} onChange={(e) => set({ startAt: Number(e.target.value) })} className="mt-1 h-11 w-full accent-primary lg:h-9" /></label>
  </>;
}

function Row({ song, t, all }: { song: FlyerSong; t: HubStrings["flyers"]["music"]; all: HubStrings }) {
  const start = { name: song.name, mood: song.mood, startAt: song.startAt }, [value, setValue] = useState<SongFields>(start), [busy, run] = useTransition(), [asking, setAsking] = useState(false);
  const changed = JSON.stringify(value) !== JSON.stringify(start);
  return (
    <li className="py-4 first:pt-0">
      <form className="grid items-end gap-3 md:grid-cols-2" onSubmit={(e) => { e.preventDefault(); run(async () => { try { const ok = await saveSongAction(song.id, value); toast(ok ? all.records.saved : t.errors.fields, !ok); } catch { toast(all.records.failed, true); } }); }}>
        <Fields value={value} duration={song.duration} set={(v) => setValue({ ...value, ...v })} t={t} />
        <div className="flex flex-wrap items-center gap-2 md:col-span-2">
          <Listen audio={() => songAudio(song.id)} startAt={value.startAt} name={song.name} t={t} />
          <Button type="button" variant="ghost" size="icon" aria-label={`${t.remove}: ${song.name}`} onClick={() => setAsking(true)}><Trash2 aria-hidden /></Button>
          {changed && <Button disabled={busy} className="ml-auto">{all.flyers.save}</Button>}
        </div>
      </form>
      <Confirm open={asking} busy={busy} onClose={() => setAsking(false)} onConfirm={() => run(async () => { try { await deleteSongAction(song.id); toast(all.records.removed); } catch { toast(all.records.failed, true); } setAsking(false); })} title={`${t.remove}: ${song.name}`} text={t.sure} action={t.remove} cancel={t.cancel} />
    </li>
  );
}

interface Draft { id: number; file: File; duration: number; value: SongFields; error?: string }
/** Una o varias canciones a la vez. Se suben de una en una; la que falla se queda en la lista con su motivo. */
function NewSongs({ room, t, all }: { room: number; t: HubStrings["flyers"]["music"]; all: HubStrings }) {
  const [list, setList] = useState<Draft[]>([]), [bad, setBad] = useState<string[]>([]), [step, setStep] = useState<{ n: number; of: number; reading: boolean }>(), input = useRef<HTMLInputElement>(null), last = useRef(0);
  const change = (id: number, more: Partial<Draft>) => setList((old) => old.map((d) => (d.id === id ? { ...d, ...more } : d)));
  const choose = async (files: File[]) => {
    const problems: string[] = [], free = Math.max(0, room - list.length);
    setBad([]);
    for (const [i, file] of files.entries()) {
      const no = (why: string) => problems.push(`${file.name}: ${why}`);
      if (i >= free) { no(t.errors.full); continue; }
      if (file.size > SONG_RULES.maxUpload) { no(t.errors.size); continue; }
      setStep({ n: i + 1, of: files.length, reading: true });
      try {
        // Abierta ocupa mucha memoria: aquí solo se guarda cuánto dura.
        const { duration } = await readAudio(await file.arrayBuffer());
        if (!cleanDuration(duration)) { no(t.errors.length); continue; }
        const id = ++last.current, name = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim().slice(0, SONG_RULES.name);
        setList((old) => [...old, { id, file, duration, value: { name, mood: "happy", startAt: 0 } }]);
      } catch { no(t.errors.type); }
    }
    setStep(undefined); setBad(problems);
  };
  const send = async () => {
    let done = 0;
    setBad([]);
    for (const [i, d] of list.entries()) {
      setStep({ n: i + 1, of: list.length, reading: false });
      try {
        const form = new FormData();
        form.set("song", d.file);
        const r = await addSongAction(await withUploads(form, "song", "flyers"), d.value, d.duration);
        if ("error" in r) { change(d.id, { error: t.errors[r.error] }); continue; }
        done++; setList((old) => old.filter((x) => x.id !== d.id));
      } catch { change(d.id, { error: t.errors.failed }); }
    }
    setStep(undefined);
    if (done) toast(done === 1 ? t.added : `${t.addedMany}: ${done}`);
  };
  if (!room && !list.length) return <p className="mt-4 text-sm text-muted-foreground">{t.errors.full}</p>;
  return (
    <form className="mt-4 rounded-lg bg-muted/50 p-4" onSubmit={(e) => { e.preventDefault(); void send(); }}>
      <p className="font-medium">{t.add}</p>
      <input ref={input} type="file" multiple accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,.mp3,.m4a,.wav" className="sr-only" tabIndex={-1} aria-label={t.file} onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) void choose(files); }} />
      <div className="mt-2 flex flex-wrap items-center gap-3"><Button type="button" variant="outline" disabled={!!step || room <= list.length} onClick={() => input.current?.click()}>{t.choose}</Button><p className="min-w-0 flex-1 basis-60 text-sm text-muted-foreground">{t.rules}</p></div>
      {list.length > 1 && <label className="mt-4 block text-sm font-medium md:w-1/2">{t.moodAll}<select value="" disabled={!!step} onChange={(e) => { const mood = e.target.value as Mood; setList((old) => old.map((d) => ({ ...d, value: { ...d.value, mood } }))); }} className={`mt-1 ${fieldClass}`}><option value="" disabled>{t.pickMood}</option>{MOODS.map((m) => <option key={m} value={m}>{t.moods[m]}</option>)}</select></label>}
      {list.length > 0 && <ul className="mt-4 divide-y border-y">{list.map((d) => (
        <li key={d.id} className="py-4"><fieldset disabled={!!step} className="grid items-start gap-3 md:grid-cols-2">
          <legend className="mb-2 text-sm wrap-anywhere text-muted-foreground">{d.file.name}</legend>
          <Fields value={d.value} duration={d.duration} set={(v) => change(d.id, { value: { ...d.value, ...v }, error: undefined })} t={t} />
          <div className="flex flex-wrap items-center gap-2 md:col-span-2"><Listen audio={async () => readAudio(await d.file.arrayBuffer())} startAt={d.value.startAt} name={d.value.name} t={t} /><Button type="button" variant="ghost" size="icon" aria-label={`${t.remove}: ${d.value.name}`} onClick={() => setList((old) => old.filter((x) => x.id !== d.id))}><Trash2 aria-hidden /></Button></div>
          {d.error && <p role="alert" className="text-sm font-medium text-destructive md:col-span-2">{d.error}</p>}
        </fieldset></li>
      ))}</ul>}
      {bad.length > 0 && <ul role="alert" className="mt-3 text-sm font-medium text-destructive">{bad.map((b, i) => <li key={i} className="wrap-anywhere">{b}</li>)}</ul>}
      {step ? <p role="status" className="mt-4 text-sm tabular-nums">{step.reading ? t.reading : all.look.uploading} {step.n} {all.flyers.of} {step.of}</p> : list.length > 0 && <Button className="mt-4">{list.length === 1 ? t.save : `${t.saveMany} (${list.length})`}</Button>}
    </form>
  );
}

/** Canciones de los flyers. Solo la recibe Super admin. */
export function SongLibrary({ songs, t: all }: { songs: FlyerSong[]; t: HubStrings }) {
  const t = all.flyers.music;
  return (
    <details className="rounded-xl bg-card ring-1 ring-foreground/10">
      <summary className="flex min-h-11 cursor-pointer items-center px-4 font-medium">{t.title} ({songs.length})</summary>
      <div className="border-t p-4"><p className="mb-4 max-w-prose text-sm text-pretty text-muted-foreground">{t.intro}</p>
        {songs.length > 0 && <ul className="divide-y">{songs.map((s) => <Row key={`${s.id}-${s.name}-${s.mood}-${s.startAt}`} song={s} t={t} all={all} />)}</ul>}
        <NewSongs room={Math.max(0, SONG_RULES.max - songs.length)} t={t} all={all} />
      </div>
    </details>
  );
}
