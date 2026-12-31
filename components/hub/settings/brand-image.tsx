"use client";

import { useRef, useState, useTransition } from "react";
import { uploadBrandImageAction } from "@/app/hub/settings-actions";
import { Button } from "@/components/ui/button";
import { BRAND_MAX_UPLOAD, type BrandImage } from "@/lib/hub/appearance";
import { withUploads } from "@/lib/hub/upload";
import type { HubStrings } from "@/lib/i18n/hub";
import { cn } from "@/lib/utils";

/** Sube un logo o ícono y enseña cómo queda. */
export function BrandImageField({ kind, label, note, value, initial, dark, onChange, t }: { kind: BrandImage; label: string; note: string; value?: string; /** Lo que se ve si no hay uno propio. */ initial: string; dark?: boolean; onChange: (url?: string) => void; t: HubStrings["look"] }) {
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const upload = (file: File) => start(async () => {
    setError("");
    if (file.size > BRAND_MAX_UPLOAD) return setError(t.brandErrors.size);
    const form = new FormData();
    form.set("file", file);
    try {
      const r = await uploadBrandImageAction(await withUploads(form, "file", "settings"), kind);
      if ("error" in r) setError(t.brandErrors[r.error]); else onChange(r.url);
    } catch { setError(t.brandErrors.type); }
  });
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">{label}</p>
      <div className={cn("flex h-24 items-center justify-center rounded-lg p-4 ring-1 ring-border", dark ? "bg-noche" : "bg-espuma")}><img src={value ?? initial} alt="" className="max-h-full max-w-full object-contain" /></div>
      <p className="text-sm text-muted-foreground">{note}</p>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" tabIndex={-1} aria-label={`${t.upload}: ${label}`} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) upload(f); }} />
      <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>{busy ? t.uploading : t.upload}</Button>{value && <Button type="button" variant="ghost" onClick={() => onChange(undefined)}>{t.original}</Button>}</div>
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  );
}
