"use client";

import { useState, useTransition } from "react";
import { commentAction, publishAction, removeWallAction } from "@/app/hub/hub-actions";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import type { WallData } from "@/lib/data/wall";
import type { HubLang } from "@/lib/data/types";
import { formatDateTime } from "@/lib/hub/format";
import type { HubStrings } from "@/lib/i18n/hub";

type T = HubStrings["wall"];
const link = "min-h-11 text-sm font-medium underline underline-offset-4 lg:min-h-8";

function Composer({ label, button, onSend, t, rows }: { label: string; button: string; onSend: (text: string) => Promise<void>; t: T; rows: number }) {
  const [text, setText] = useState("");
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) start(async () => { setFailed(false); try { await onSend(text); setText(""); } catch { setFailed(true); } }); }}>
      <label className="text-sm font-medium">{label}<textarea value={text} onChange={(e) => setText(e.target.value)} rows={rows} maxLength={2000} className={`mt-1 ${fieldClass}`} /></label>
      {failed && <p role="alert" className="text-sm text-destructive">{t.failed}</p>}
      <Button className="mt-2" disabled={pending || !text.trim()}>{pending ? t.sending : button}</Button>
    </form>
  );
}

function Entry({ x, kind, lang, t, children }: { x: { id: string; author: string; text: string; createdAt: string; canDelete: boolean }; kind: "post" | "comment"; lang: HubLang; t: T; children?: React.ReactNode }) {
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  return <>
    <p className="font-semibold">{x.author}</p><p className="text-sm text-muted-foreground">{formatDateTime(x.createdAt, lang)}</p>
    <p className="mt-1 break-words whitespace-pre-line">{x.text}</p>
    <div className="flex flex-wrap gap-x-4">{children}
      {x.canDelete && (asking ? <><button type="button" disabled={pending} className={`${link} text-destructive`} onClick={() => start(() => removeWallAction(kind, x.id))}>{t.sure} {t.remove}</button><button type="button" className={link} onClick={() => setAsking(false)}>{t.cancel}</button></> : <button type="button" className={link} aria-label={`${t.remove}: ${x.text.slice(0, 40)}`} onClick={() => setAsking(true)}>{t.remove}</button>)}</div>
  </>;
}

export function Wall({ data, lang, t }: { data: WallData; lang: HubLang; t: T }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div>
      {data.canPost ? <Composer label={t.write} button={t.publish} rows={3} t={t} onSend={publishAction} /> : <p className="text-sm text-muted-foreground">{t.readOnly}</p>}
      {!data.posts.length && <p className="mt-5 text-muted-foreground">{t.empty}</p>}
      <ul className="mt-5 divide-y border-t">
        {data.posts.map((p) => (
          <li key={p.id} className="py-4">
            <Entry x={p} kind="post" lang={lang} t={t}>{(data.canPost || p.comments.length > 0) && <button type="button" aria-expanded={open === p.id} className={link} onClick={() => setOpen(open === p.id ? null : p.id)}>{p.comments.length ? `${t.comments} (${p.comments.length})` : t.comment}</button>}</Entry>
            {open === p.id && <div className="mt-2 rounded-lg bg-secondary p-3">
              {p.comments.length > 0 && <ul className="mb-3 flex flex-col gap-3">{p.comments.map((c) => <li key={c.id}><Entry x={c} kind="comment" lang={lang} t={t} /></li>)}</ul>}
              {data.canPost && <Composer label={t.yourComment} button={t.comment} rows={2} t={t} onSend={(text) => commentAction(p.id, text)} />}</div>}
          </li>
        ))}
      </ul>
    </div>
  );
}
