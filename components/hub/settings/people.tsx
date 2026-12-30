"use client";

import { useState, useTransition } from "react";
import { cancelInvitationAction, inviteAction, saveUserAction } from "@/app/hub/settings-actions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { fieldClass } from "@/components/ui/field";
import type { User } from "@/lib/data/types";
import type { HubStrings } from "@/lib/i18n/hub";
import type { Level, LevelId } from "@/lib/permissions/types";
import { AccessEditor } from "./access-editor";

export function People({ users, levels, me, t }: { users: User[]; levels: Level[]; me: string; t: HubStrings }) {
  const s = t.settings;
  const [open, setOpen] = useState<User | null>(null);
  const [message, setMessage] = useState("");
  return (
    <>
      <p role="status" className="min-h-6 font-medium">{message}</p>
      <ul className="divide-y border-y">
        {users.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
            <div className="min-w-0 flex-1 basis-52"><p className="font-semibold break-words">{u.firstName} {u.lastName}{u.id === me && ` (${s.you})`}</p><p className="text-sm break-all text-muted-foreground">{u.email}</p></div>
            <p>{t.levels[u.levelId]}</p>
            {u.overrides && <span className="rounded-md bg-secondary px-2 py-0.5 text-sm font-medium">{s.exceptions}</span>}
            {!u.active && <span className="rounded-md border border-input px-2 py-0.5 text-sm font-medium text-muted-foreground">{s.inactive}</span>}
            <Button variant="outline" aria-label={`${s.edit}: ${u.firstName} ${u.lastName}`} onClick={() => { setMessage(""); setOpen(u); }}>{s.edit}</Button>
          </li>
        ))}
      </ul>
      {open && <UserDialog key={open.id} user={open} levels={levels} t={t} onClose={(saved) => { setOpen(null); if (saved) setMessage(s.saved); }} />}
    </>
  );
}

function UserDialog({ user, levels, t, onClose }: { user: User; levels: Level[]; t: HubStrings; onClose: (saved?: boolean) => void }) {
  const s = t.settings;
  const [first] = useState({ levelId: user.levelId, active: user.active, overrides: user.overrides ?? {} });
  const [v, setV] = useState(first);
  const [problem, setProblem] = useState("");
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  const close = () => (JSON.stringify(v) === JSON.stringify(first) ? onClose() : setAsking(true));
  return (
    <Dialog open wide onOpenChange={close} title={`${user.firstName} ${user.lastName}`}>
      <form onSubmit={(e) => { e.preventDefault(); start(async () => { setProblem(""); try { const r = await saveUserAction(user.id, v); if (r.ok) onClose(true); else setProblem(s[r.reason]); } catch { setProblem(s.failed); } }); }}>
        <div className="grid items-end gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">{s.level}<select className={`mt-1 ${fieldClass}`} value={v.levelId} onChange={(e) => setV({ ...v, levelId: e.target.value as LevelId })}>{levels.map((l) => <option key={l.id} value={l.id}>{t.levels[l.id]}</option>)}</select></label>
          <label className="flex min-h-11 items-center gap-3 font-medium"><input type="checkbox" role="switch" className="size-5 accent-primary" checked={v.active} onChange={(e) => setV({ ...v, active: e.target.checked })} />{s.active}</label>
        </div>
        {v.levelId === "super_admin" ? <p className="mt-5">{s.adminAll}</p> : (
          <details className="mt-5" open={!!user.overrides || undefined}><summary className="flex min-h-11 cursor-pointer items-center font-heading text-lg font-bold">{s.exceptionsTitle}</summary>
            <p className="mb-3 text-muted-foreground">{s.exceptionsHint}</p>
            <AccessEditor value={v.overrides} inherit={levels.find((l) => l.id === v.levelId)!} onChange={(overrides) => setV({ ...v, overrides })} t={t} /></details>
        )}
        {problem && <p role="alert" className="mt-4 font-medium text-destructive">{problem}</p>}
        {asking ? <div role="alert" className="mt-5"><p className="font-semibold">{t.records.dirty}</p><div className="mt-2 flex flex-wrap gap-2"><Button type="button" onClick={() => setAsking(false)}>{t.records.stay}</Button><Button type="button" variant="ghost" onClick={() => onClose()}>{t.records.leave}</Button></div></div>
          : <div className="mt-5 flex flex-wrap gap-2"><Button disabled={pending}>{pending ? s.saving : s.save}</Button><Button type="button" variant="ghost" onClick={close}>{s.cancel}</Button></div>}
      </form>
    </Dialog>
  );
}

export function InviteForm({ levels, t }: { levels: LevelId[]; t: HubStrings }) {
  const s = t.settings;
  const [email, setEmail] = useState("");
  const [level, setLevel] = useState<LevelId>("staff");
  const [state, setState] = useState<{ text: string; bad?: boolean }>({ text: "" });
  const [pending, start] = useTransition();
  return (
    <form noValidate className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); start(async () => { try { const r = await inviteAction(email, level); if (r.ok) setEmail(""); setState(r.ok ? { text: s.invited } : { text: r.reason === "email" ? s.email_error : s.taken, bad: true }); } catch { setState({ text: s.failed, bad: true }); } }); }}>
      <label className="flex-1 basis-60 text-sm font-medium">{s.email}<input type="email" value={email} maxLength={200} aria-invalid={state.bad || undefined} onChange={(e) => setEmail(e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
      <label className="basis-48 text-sm font-medium">{s.level}<select value={level} onChange={(e) => setLevel(e.target.value as LevelId)} className={`mt-1 ${fieldClass}`}>{levels.map((l) => <option key={l} value={l}>{t.levels[l]}</option>)}</select></label>
      <Button disabled={pending}>{s.invite}</Button>
      <p role="status" className={`min-h-6 w-full font-medium ${state.bad ? "text-destructive" : ""}`}>{state.text}</p>
    </form>
  );
}
export function CancelInvitation({ id, email, t }: { id: string; email: string; t: HubStrings["settings"] }) {
  const [pending, start] = useTransition();
  return <Button variant="ghost" disabled={pending} aria-label={`${t.cancel}: ${email}`} onClick={() => start(() => cancelInvitationAction(id))}>{t.cancel}</Button>;
}
