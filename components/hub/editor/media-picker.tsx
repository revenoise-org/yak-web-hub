"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { uploadMedia } from "@/app/hub/web-actions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { MediaFile } from "@/lib/data/types";
import { fieldClass } from "@/components/ui/field";
import type { HubStrings } from "@/lib/i18n/hub";
import { withUploads } from "@/lib/hub/upload";
import { MEDIA_RULES, type MediaError } from "@/lib/web/media-rules";

const ACCEPT = { image: "image/jpeg,image/png,image/webp,image/gif", video: "video/mp4,video/webm" };

/** Revisa el video en el navegador, antes de subirlo. Si no se puede leer, decide el servidor. */
function videoProblem(file: File): Promise<MediaError | null> {
  return new Promise((resolve) => {
    const video = document.createElement("video"), url = URL.createObjectURL(file);
    const end = (e: MediaError | null) => { URL.revokeObjectURL(url); resolve(e); };
    video.preload = "metadata";
    video.onloadedmetadata = () => end(video.duration > MEDIA_RULES.video.maxSeconds + 0.5 ? "long" : Math.max(video.videoWidth, video.videoHeight) > MEDIA_RULES.video.maxSide ? "large" : null);
    video.onerror = () => end(null);
    video.src = url;
  });
}

export function MediaPicker({ kind, value, media, onAdd, onChange, onPick, label, hint = true, preview = true, t }: {
  kind: "image" | "video"; value?: string; media: MediaFile[]; onAdd: (m: MediaFile) => void; onChange: (id?: string) => void; label: string; /** Avisa que sin foto se ve un dibujo. */ hint?: boolean; /** Enseña la elegida junto al botón. */ preview?: boolean; /** Recibe la foto recién subida, en lugar de `onChange`. */ onPick?: (m: MediaFile) => void; t: HubStrings["editor"];
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [about, setAbout] = useState("");
  const [uploading, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const current = media.find((m) => m.id === value);
  const options = media.filter((m) => m.kind === kind);

  const upload = (file: File) => start(async () => {
    setError("");
    const isVideo = file.type.startsWith("video/");
    if (file.size > MEDIA_RULES[isVideo ? "video" : "image"].maxUpload) return setError(t.mediaErrors[isVideo ? "video_size" : "size"]);
    const problem = isVideo ? await videoProblem(file) : null;
    if (problem) return setError(t.mediaErrors[problem]);
    const form = new FormData();
    form.set("file", file);
    form.set("about", about);
    try {
      const result = await uploadMedia(await withUploads(form, "file", "web_editor"));
      if ("error" in result) return setError(t.mediaErrors[result.error]);
      onAdd(result);
      if (result.kind !== kind) return setError(t.mediaErrors.type);
      if (onPick) onPick(result); else onChange(result.id);
      setAbout("");
      setOpen(false);
    } catch { setError(t.failed); }
  });

  return (
    <div>
      <p className="mb-1 text-sm font-medium">{label}</p>
      <div className="flex flex-wrap items-center gap-3">
        {preview && current?.kind === "image" && <Image src={current.url} alt={current.name} width={160} height={107} className="h-24 w-36 rounded-lg object-cover" />}
        {current?.kind === "video" && <video src={current.url} muted playsInline preload="metadata" className="h-24 w-36 rounded-lg object-cover" />}
        {preview && !current && hint && kind === "image" && <p className="text-sm text-muted-foreground">{t.drawing}</p>}
        <Button type="button" variant="outline" onClick={() => setOpen(true)}>{current ? t.changeMedia : kind === "image" ? t.choosePhoto : t.chooseVideo}</Button>
        {current && <Button type="button" variant="ghost" onClick={() => onChange(undefined)}>{t.removeMedia}</Button>}
      </div>
      <Dialog open={open} onOpenChange={setOpen} title={t.library} closeLabel={t.cancel} wide>
        <input ref={input} type="file" accept={ACCEPT[kind]} className="sr-only" tabIndex={-1} aria-label={t.upload} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) upload(f); }} />
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-0 flex-1 basis-60 text-sm font-medium">{t.about}<input value={about} maxLength={120} onChange={(e) => setAbout(e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
          <Button type="button" disabled={uploading} onClick={() => input.current?.click()}>{uploading ? t.uploading : t.upload}</Button>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{t.aboutHint} {t.mediaRules[kind]}</p>
        {error && <p role="alert" className="mt-3 text-destructive">{error}</p>}
        {!options.length && <p className="mt-4 text-muted-foreground">{t.emptyLibrary}</p>}
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {options.map((m) => (
            <li key={m.id}><button type="button" aria-pressed={m.id === value} onClick={() => { onChange(m.id); setOpen(false); }} className="w-full rounded-lg p-1 text-left hover:bg-muted aria-pressed:bg-accent">
              {m.kind === "image" ? <Image src={m.url} alt="" width={240} height={160} className="aspect-[3/2] w-full rounded-md object-cover" /> : <video src={m.url} muted preload="metadata" className="aspect-[3/2] w-full rounded-md object-cover" />}
              <span className="mt-1 block truncate text-sm">{m.name}</span></button></li>
          ))}
        </ul>
      </Dialog>
    </div>
  );
}
