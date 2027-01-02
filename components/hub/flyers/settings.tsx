"use client";

import { useRef, useState, useTransition } from "react";
import { saveFlyersAction, uploadFlyerQrAction } from "@/app/hub/hub-actions";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { Card } from "@/components/ui/surface";
import { toast } from "@/components/ui/toast";
import { flyerWords } from "@/lib/flyers/build";
import { FLYER_LIMITS, QR_RULES, shortLink, type FlyerSettings } from "@/lib/flyers/settings";
import { withUploads } from "@/lib/hub/upload";
import type { HubStrings } from "@/lib/i18n/hub";

/** Enlace, nota y QR del pie. Los flyers de abajo cambian al escribir; para los demás, hasta guardar. */
export function FlyerSettingsForm({ value, saved: first, onChange, t: all }: { value: FlyerSettings; saved: FlyerSettings; onChange: (v: FlyerSettings) => void; t: HubStrings }) {
  const t = all.flyers, [saved, setSaved] = useState(first), [error, setError] = useState(""), [saving, save] = useTransition(), [uploading, upload] = useTransition(), input = useRef<HTMLInputElement>(null);
  const changed = JSON.stringify(value) !== JSON.stringify(saved), set = (change: Partial<FlyerSettings>) => onChange({ ...value, ...change });
  const send = () => save(async () => { try { if (await saveFlyersAction(value)) { setSaved(value); toast(all.records.saved); } else toast(t.badSettings, true); } catch { toast(all.records.failed, true); } });
  const sendQr = (file: File) => upload(async () => {
    setError("");
    if (file.size > QR_RULES.maxUpload) return setError(t.qrErrors.size);
    const form = new FormData();
    form.set("file", file);
    try { const r = await uploadFlyerQrAction(await withUploads(form, "file", "settings")); if ("error" in r) setError(t.qrErrors[r.error]); else set({ qr: "own", qrImage: r.url }); } catch { setError(t.qrErrors.type); }
  });
  const text = (key: keyof typeof FLYER_LIMITS, hint: string, placeholder = "", wide = false) => (
    <label className={`text-sm font-medium ${wide ? "md:col-span-2" : ""}`}>{t.fields[key]}
      <input value={value[key] ?? ""} type={key === "link" ? "url" : "text"} pattern={key === "link" ? "https?://.+" : undefined} maxLength={FLYER_LIMITS[key]} placeholder={placeholder} onChange={(e) => set({ [key]: e.target.value || undefined })} className={`mt-1 ${fieldClass}`} />
      <span className="mt-1 flex justify-between gap-3 font-normal text-muted-foreground"><span>{hint}</span><span className="tabular-nums">{(value[key] ?? "").length}/{FLYER_LIMITS[key]}</span></span>
    </label>
  );
  return (<>
    {/* Las fotos y canciones se eligen más abajo: el aviso acompaña. */}
    {changed && <div className="fixed inset-x-4 bottom-4 z-30 mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center gap-2 rounded-xl bg-card p-2 pl-4 shadow-lg ring-1 ring-foreground/15"><p role="status" className="text-sm font-medium">{t.unsaved}</p><Button type="button" variant="ghost" onClick={() => onChange(saved)}>{t.undo}</Button><Button type="button" disabled={saving} onClick={send}>{t.save}</Button></div>}
    <details className="group rounded-xl bg-card ring-1 ring-foreground/10" open={!first.link && !first.note}>
      <summary className="flex min-h-11 cursor-pointer items-center px-4 font-medium">{t.settings}{changed && <span className="ml-2 text-sm font-normal text-muted-foreground">{t.unsaved}</span>}</summary>
      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="grid gap-5 border-t p-4 md:grid-cols-2">
        {text("link", t.hints.link, "https://")}
        {text("linkText", t.hints.linkText, value.link ? shortLink(value.link) : "")}
        {text("note", t.hints.note, "", true)}
        {text("call", t.hints.call, flyerWords[value.lang].call)}
        {text("callPromo", t.hints.callPromo, flyerWords[value.lang].callPromo)}
        <label className="text-sm font-medium">{t.language}<select value={value.lang} onChange={(e) => set({ lang: e.target.value === "es" ? "es" : "en" })} className={`mt-1 ${fieldClass}`}><option value="en">English</option><option value="es">Español</option></select></label>
        <fieldset className="md:col-span-2"><legend className="text-sm font-medium">QR</legend>
          <div className="mt-1 flex flex-wrap gap-x-6">{(["auto", "own", "off"] as const).map((k) => <label key={k} className="flex min-h-11 items-center gap-2 text-sm"><input type="radio" name="qr" checked={value.qr === k} onChange={() => set({ qr: k })} className="size-5 accent-primary" />{t.qr[k]}</label>)}</div>
          {value.qr === "auto" && !value.link && <p className="text-sm text-muted-foreground">{t.qrNeedsLink}</p>}
          {value.qr === "own" && <Card className="mt-2 flex flex-wrap items-center gap-4 p-3">
            {value.qrImage && <img src={value.qrImage} alt={t.qr.own} className="size-24 rounded-md" />}
            <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" tabIndex={-1} aria-label={t.uploadQr} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) sendQr(f); }} />
            <Button type="button" variant="outline" disabled={uploading} onClick={() => input.current?.click()}>{uploading ? all.look.uploading : t.uploadQr}</Button>
            <p className="min-w-0 flex-1 basis-60 text-sm text-muted-foreground">{t.qrRules}</p>
            {error && <p role="alert" className="w-full text-sm font-medium text-destructive">{error}</p>}
          </Card>}
        </fieldset>
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={value.prices} onChange={(e) => set({ prices: e.target.checked })} className="size-5 accent-primary" />{t.prices}</label>
        <div className="flex items-center gap-2 md:justify-end">{changed && <Button type="button" variant="ghost" onClick={() => onChange(saved)}>{t.undo}</Button>}<Button disabled={!changed || saving}>{t.save}</Button></div>
      </form>
    </details>
  </>);
}
