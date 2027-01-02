"use client";

import { useState, useTransition } from "react";
import { saveRequestLimitAction } from "@/app/hub/web-actions";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { MAX_REQUEST_LIMIT } from "@/lib/hub/request-quota";
import type { HubStrings } from "@/lib/i18n/hub";

/** "1 / 4": cambios aprobados este mes y su límite. Solo Super admin ve cómo cambiarlo. */
export function RequestQuota({ used, limit, renews, canEdit, t }: { used: number; limit: number; renews: string; canEdit: boolean; t: HubStrings["requests"] }) {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<"limitSaved" | "limitBad">();
  const full = limit > 0 && used >= limit;
  return (
    <section aria-labelledby="cambios-del-mes" className="mb-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
      <div className="flex min-w-0 items-center gap-4">
        <p className="shrink-0 font-heading text-3xl whitespace-nowrap">{limit ? <><span aria-hidden>{used} / {limit}</span><span className="sr-only">{used} {t.quotaOf} {limit}</span></> : used}</p>
        <div className="min-w-0"><h2 id="cambios-del-mes" className="text-base">{t.quotaTitle}</h2>
          <p className="text-sm text-pretty text-muted-foreground">{!limit ? t.quotaNone : full ? `${t.quotaFull} ${renews}.` : `${t.quotaRenews} ${renews}.`}</p></div>
      </div>
      {canEdit && <form onSubmit={(e) => { e.preventDefault(); const value = String(new FormData(e.currentTarget).get("limit")); start(async () => setMessage((await saveRequestLimitAction(value)) ? "limitSaved" : "limitBad")); }}>
        <label htmlFor="limite-mes" className="block text-sm font-medium">{t.limitLabel}</label>
        <div className="mt-1 flex gap-2"><input id="limite-mes" name="limit" type="number" inputMode="numeric" required min={0} max={MAX_REQUEST_LIMIT} step={1} defaultValue={limit} aria-describedby="limite-nota" className={`${fieldClass} w-20`} />
          <Button variant="outline" disabled={pending}>{t.limitSave}</Button></div>
        <p id="limite-nota" role="status" className="mt-1 text-sm text-muted-foreground">{message ? t[message] : t.limitHint}</p>
      </form>}
    </section>
  );
}
