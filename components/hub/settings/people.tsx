"use client";

import { useState, useTransition } from "react";
import { Pencil, UserPlus } from "lucide-react";
import { cancelInvitationAction, inviteAction, saveUserAction } from "@/app/hub/settings-actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { fieldClass } from "@/components/ui/field";
import type { User } from "@/lib/data/types";
import type { HubStrings } from "@/lib/i18n/hub";
import type { Level, LevelId } from "@/lib/permissions/types";
import { AccessEditor } from "./access-editor";

export function People({ users, levels, me, t }: { users: User[]; levels: Level[]; me: string; t: HubStrings }) {
  const s = t.settings;
  const [open, setOpen] = useState<User | null>(null);
  const k = t.columns;
  return (
    <>
      <Table label={t.pages.settings_users} head={[{ label: k.name }, { label: k.email }, { label: k.level }, { label: k.state }, { label: t.shell.actions, className: "text-right" }]}>
        {users.map((u) => (
          <Row key={u.id}>
            <Cell className="font-medium">{u.firstName} {u.lastName}{u.id === me && ` (${s.you})`}</Cell>
            <Cell label={k.email} className="break-all text-muted-foreground">{u.email}</Cell>
            <Cell label={k.level}><span className="inline-flex flex-wrap gap-1"><Badge>{t.levels[u.levelId]}</Badge>{u.overrides && <Badge tone="arena">{s.exceptions}</Badge>}</span></Cell>
            <Cell label={k.state}><Badge tone={u.active ? "laguna" : "outline"}>{u.active ? s.active : s.inactive}</Badge></Cell>
            <Cell className="md:text-right"><Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label={`${s.edit}: ${u.firstName} ${u.lastName}`} title={s.edit} onClick={() => setOpen(u)}><Pencil aria-hidden /></Button></Cell>
          </Row>
        ))}
      </Table>
      {open && <UserDialog key={open.id} user={open} levels={levels} t={t} onClose={(saved) => { setOpen(null); if (saved) toast(s.saved); }} />}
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
    <Dialog open wide onOpenChange={close} closeLabel={t.records.close} title={`${user.firstName} ${user.lastName}`}>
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
          : <DialogFooter><Button type="button" variant="outline" onClick={close}>{s.cancel}</Button><Button disabled={pending}>{pending ? s.saving : s.save}</Button></DialogFooter>}
      </form>
    </Dialog>
  );
}

export function InviteForm({ levels, t }: { levels: LevelId[]; t: HubStrings }) {
  const s = t.settings;
  const [email, setEmail] = useState("");
  const [level, setLevel] = useState<LevelId>("staff");
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState("");
  const [pending, start] = useTransition();
  const send = () => start(async () => {
    try { const r = await inviteAction(email, level); if (!r.ok) return setProblem(r.reason === "email" ? s.email_error : s.taken); setEmail(""); setOpen(false); toast(s.invited); } catch { setProblem(s.failed); }
  });
  return (
    <>
      <Button onClick={() => { setProblem(""); setOpen(true); }}><UserPlus aria-hidden />{s.inviteTitle}</Button>
      <Dialog open={open} onOpenChange={setOpen} title={s.inviteTitle} description={s.inviteNote} closeLabel={t.records.close}>
        <form noValidate className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <label className="text-sm font-medium">{s.email}<input type="email" value={email} maxLength={200} aria-invalid={!!problem || undefined} onChange={(e) => { setEmail(e.target.value); setProblem(""); }} className={`mt-1 ${fieldClass}`} /></label>
          <label className="text-sm font-medium">{s.level}<select value={level} onChange={(e) => setLevel(e.target.value as LevelId)} className={`mt-1 ${fieldClass}`}>{levels.map((l) => <option key={l} value={l}>{t.levels[l]}</option>)}</select></label>
          {problem && <p role="alert" className="text-sm font-medium text-destructive">{problem}</p>}
          <DialogFooter className="mt-2"><Button type="button" variant="outline" onClick={() => setOpen(false)}>{s.cancel}</Button><Button disabled={pending}>{s.invite}</Button></DialogFooter>
        </form>
      </Dialog>
    </>
  );
}
export function CancelInvitation({ id, email, t }: { id: string; email: string; t: HubStrings["settings"] }) {
  const [pending, start] = useTransition();
  return <Button variant="ghost" disabled={pending} aria-label={`${t.cancel}: ${email}`} onClick={() => start(() => cancelInvitationAction(id))}>{t.cancel}</Button>;
}
