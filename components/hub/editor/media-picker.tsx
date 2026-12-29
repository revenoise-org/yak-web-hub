"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { uploadMedia } from "@/app/hub/web-actions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { MediaFile } from "@/lib/data/types";
import type { HubStrings } from "@/lib/i18n/hub";

const ACCEPT = { image: "image/jpeg,image/png,image/webp,image/gif", video: "video/mp4,video/webm" };

export function MediaPicker({ kind, value, media, onAdd, onChange, label, t }: {
  kind: "image" | "video"; value?: string; media: MediaFile[]; onAdd: (m: MediaFile) => void; onChange: (id?: string) => void; label: string; t: HubStrings["editor"];
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [uploading, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const current = media.find((m) => m.id === value);
  const options = media.filter((m) => m.kind === kind);

  const upload = (file: File) => start(async () => {
    setError("");
    const form = new FormData();
    form.set("file", file);
    try {
      const result = await uploadMedia(form);
      if ("error" in result) return setError(result.error === "size" ? t.badSize : t.badType);
      onAdd(result);
      if (result.kind !== kind) return setError(t.badType);
      onChange(result.id);
      setOpen(false);
    } catch { setError(t.badSize); }
  });

  return (
    <div>
      <p className="mb-1 text-sm font-medium">{label}</p>
      <div className="flex flex-wrap items-center gap-3">
        {current?.kind === "image" && <Image src={current.url} alt={current.name} width={160} height={107} className="h-24 w-36 rounded-lg object-cover" />}
        {current?.kind === "video" && <video src={current.url} muted playsInline preload="metadata" className="h-24 w-36 rounded-lg object-cover" />}
        {!current && kind === "image" && <p className="text-sm text-muted-foreground">{t.drawing}</p>}
        <Button type="button" variant="outline" onClick={() => setOpen(true)}>{current ? t.changeMedia : kind === "image" ? t.choosePhoto : t.chooseVideo}</Button>
        {current && <Button type="button" variant="ghost" onClick={() => onChange(undefined)}>{t.removeMedia}</Button>}
      </div>
      <Dialog open={open} onOpenChange={setOpen} title={t.library} wide>
        <input ref={input} type="file" accept={ACCEPT[kind]} className="sr-only" tabIndex={-1} aria-label={t.upload} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) upload(f); }} />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" disabled={uploading} onClick={() => input.current?.click()}>{uploading ? t.uploading : t.upload}</Button>
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>{t.cancel}</Button>
        </div>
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
