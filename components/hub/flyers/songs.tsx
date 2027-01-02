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

const blank: SongFields = { name: "", mood: "happy", startAt: 0 };
function NewSong({ t, all }: { t: HubStrings["flyers"]["music"]; all: HubStrings }) {
  const [file, setFile] = useState<{ file: File; audio: AudioBuffer }>(), [value, setValue] = useState(blank), [error, setError] = useState(""), [busy, run] = useTransition(), song = useRef<HTMLInputElement>(null);
  const choose = (f: File) => run(async () => {
    setError(""); setFile(undefined);
    if (f.size > SONG_RULES.maxUpload) return setError(t.errors.size);
    try {
      const audio = await readAudio(await f.arrayBuffer());
      if (!cleanDuration(audio.duration)) return setError(t.errors.length);
      setFile({ file: f, audio }); setValue((v) => ({ ...v, startAt: 0, name: v.name || f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, SONG_RULES.name) }));
    } catch { setError(t.errors.type); }
  });
  const send = () => run(async () => {
    if (!file) return;
    setError("");
    try {
      const form = new FormData();
      form.set("song", file.file);
      const r = await addSongAction(await withUploads(form, "song", "flyers"), value, file.audio.duration);
      if ("error" in r) return setError(t.errors[r.error]);
      setFile(undefined); setValue(blank); toast(t.added);
    } catch { setError(t.errors.failed); }
  });
  return (
    <form className="mt-4 grid items-start gap-3 rounded-lg bg-muted/50 p-4 md:grid-cols-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
      <p className="font-medium md:col-span-2">{t.add}</p>
      <div className="min-w-0 md:col-span-2"><p className="text-sm font-medium">{t.file}</p><input ref={song} type="file" accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,.mp3,.m4a,.wav" className="sr-only" tabIndex={-1} aria-label={t.file} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) choose(f); }} /><Button type="button" variant="outline" disabled={busy} className="mt-1" onClick={() => song.current?.click()}>{t.choose}</Button><p className="mt-1 text-sm wrap-anywhere text-muted-foreground">{file?.file.name ?? t.rules}</p></div>
      {file && <><Fields value={value} duration={file.audio.duration} set={(v) => setValue({ ...value, ...v })} t={t} />
        <div className="flex flex-wrap gap-2 md:col-span-2"><Listen audio={async () => file.audio} startAt={value.startAt} name={value.name} t={t} /><Button disabled={busy}>{busy ? all.look.uploading : t.save}</Button></div></>}
      {error && <p role="alert" className="text-sm font-medium text-destructive md:col-span-2">{error}</p>}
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
        {songs.length < SONG_RULES.max ? <NewSong t={t} all={all} /> : <p className="mt-4 text-sm text-muted-foreground">{t.errors.full}</p>}
      </div>
    </details>
  );
}
