"use client";

import { useRef, useState, useTransition } from "react";
import { changeRequestStatus, changeTableStatus, sendComment } from "@/app/hub/web-actions";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import type { RequestStatus, TableReservation } from "@/lib/data/types";
import type { HubStrings } from "@/lib/i18n/hub";

export function RequestStatusSelect({ id, status, t }: { id: string; status: RequestStatus; t: HubStrings["requests"] }) {
  const [pending, start] = useTransition(), [full, setFull] = useState(false);
  return (
    <div><label className="block max-w-xs font-medium">{t.changeStatus}
      <select value={status} disabled={pending} aria-describedby="estado-nota" className={`mt-1 ${fieldClass}`} onChange={(e) => { const next = e.target.value; start(async () => setFull((await changeRequestStatus(id, next)) === "limit")); }}>
        {(Object.keys(t.status) as RequestStatus[]).map((s) => <option key={s} value={s}>{t.status[s]}</option>)}
      </select>
    </label>
      <p id="estado-nota" role="status" className={`mt-1 max-w-prose text-sm ${full ? "text-destructive" : "text-muted-foreground"}`}>{full ? t.approveFull : t.approveHint}</p>
    </div>
  );
}

export function CommentForm({ id, t }: { id: string; t: HubStrings["requests"] }) {
  const form = useRef<HTMLFormElement>(null);
  const [pending, start] = useTransition();
  return (
    <form ref={form} onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); start(async () => { await sendComment(id, data); form.current?.reset(); }); }} className="flex flex-col items-start gap-3">
      <label className="w-full font-medium">{t.comment}<textarea name="comment" required rows={3} maxLength={3000} className={`mt-1 ${fieldClass}`} /></label>
      <Button disabled={pending}>{t.addComment}</Button>
    </form>
  );
}

export function TableActions({ id, name, status, t }: { id: string; name: string; status: TableReservation["status"]; t: HubStrings["tables"] }) {
  const [pending, start] = useTransition();
  const set = (next: string) => start(() => changeTableStatus(id, next));
  return (
    <div className="flex flex-wrap gap-1.5 md:justify-end">
      {status !== "confirmed" && <Button size="sm" disabled={pending} aria-label={`${t.confirm}: ${name}`} onClick={() => set("confirmed")}>{t.confirm}</Button>}
      {status !== "cancelled" && <Button size="sm" variant="outline" disabled={pending} aria-label={`${t.cancel}: ${name}`} onClick={() => set("cancelled")}>{t.cancel}</Button>}
      {status !== "pending" && <Button size="sm" variant="ghost" disabled={pending} aria-label={`${t.reopen}: ${name}`} onClick={() => set("pending")}>{t.reopen}</Button>}
    </div>
  );
}
