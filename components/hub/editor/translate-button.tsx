"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Languages } from "lucide-react";
import { translateAction } from "@/app/hub/web-actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import type { HubStrings } from "@/lib/i18n/hub";
import { LANG_NAMES, WEB_LANGS } from "@/lib/web/langs";
import { applyTranslations, findPending, inGroups } from "@/lib/web/translate";

/** Traduce con IA lo que falta de lo que se está editando. Llena los campos; guardar y publicar sigue siendo aparte. */
export function TranslateButton<T>({ value, fields, onChange, t: all }: { value: T; /** Solo esos campos. */ fields?: readonly string[]; onChange: (update: (now: T) => T) => void; t: HubStrings }) {
  const t = all.translate, errors: Record<string, string> = { ...all.report.errors, ...t.errors };
  const [open, setOpen] = useState(false), [step, setStep] = useState<{ at: number; of: number }>(), [end, setEnd] = useState<{ done: number; reason?: string }>();
  const stop = useRef(false);
  const waiting = findPending(value, fields), langs = WEB_LANGS.filter((l) => waiting.some((w) => w.to.includes(l)));
  const run = async () => {
    const groups = inGroups(waiting);
    const ready = new Set<string>();
    let reason: string | undefined;
    stop.current = false; setEnd(undefined);
    for (const [i, group] of groups.entries()) {
      if (stop.current) break;
      setStep({ at: i + 1, of: groups.length });
      try {
        const made = await translateAction(group);
        if (!made.ok) { reason = made.reason; break; }
        onChange((now) => applyTranslations(now, group, made.done));
        for (const d of made.done) ready.add(d.id);
      } catch { reason = "failed"; break; }
    }
    setStep(undefined); setEnd({ done: ready.size, reason });
  };
  return (
    <>
      <Button type="button" variant="outline" disabled={!waiting.length && !open} title={waiting.length ? undefined : t.nothing} onClick={() => { setEnd(undefined); setOpen(true); }}><Languages aria-hidden />{t.button}{waiting.length > 0 && ` (${waiting.length})`}</Button>
      <Dialog open={open} onOpenChange={(o) => { if (!step) setOpen(o); }} title={t.title}>
        {!end && <><p>{t.intro}</p>
          <p className="mt-3">{waiting.length} {waiting.length === 1 ? t.text : t.texts}: <strong>{langs.map((l) => LANG_NAMES[l]).join(", ")}</strong>.</p>
          <p className="mt-3 text-sm text-muted-foreground">{t.cost}</p></>}
        <p role="status" className="mt-3 font-medium empty:hidden">{step ? `${t.working} ${step.of > 1 ? `${step.at}/${step.of}` : ""}` : end?.done ? `${t.done} ${end.done}. ${t.review}` : ""}</p>
        {end?.reason && <p role="alert" className="mt-3 font-medium text-destructive">{errors[end.reason]} {(end.reason === "no_key" || end.reason === "bad_key") && <Link href="/settings/account" className="underline underline-offset-4">{all.report.goAccount}</Link>}</p>}
        {end && !end.reason && waiting.length > 0 && <p className="mt-3">{waiting.length} {t.left}</p>}
        <DialogFooter>
          {step ? <Button type="button" variant="outline" onClick={() => { stop.current = true; }}>{t.stop}</Button>
            : end && !end.reason ? <Button type="button" onClick={() => setOpen(false)}>{t.close}</Button>
            : <><Button type="button" variant="ghost" onClick={() => setOpen(false)}>{all.editor.cancel}</Button><Button type="button" onClick={run}>{end ? t.again : t.start}</Button></>}
        </DialogFooter>
      </Dialog>
    </>
  );
}
