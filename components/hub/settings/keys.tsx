"use client";

import { useState, useTransition } from "react";
import { removeKeyAction, removeOwnKeyAction, saveKeyAction, saveOwnKeyAction, testOwnKeyAction } from "@/app/hub/settings-actions";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { fieldClass } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import type { HubStrings } from "@/lib/i18n/hub";

/** Pega, cambia o quita una llave. Lo pegado va directo al servidor y nunca regresa completo. */
function KeyButtons({ name, has, long, canSave, canRemove, save, remove, t }: { name: string; has: boolean; long?: boolean; canSave: boolean; canRemove: boolean; save: (value: string) => Promise<{ ok: boolean }>; remove: () => Promise<void>; t: HubStrings }) {
  const k = t.keys;
  const [open, setOpen] = useState<"edit" | "remove" | null>(null);
  const [value, setValue] = useState(""), [bad, setBad] = useState(false);
  const [pending, start] = useTransition();
  const close = () => { setOpen(null); setValue(""); setBad(false); };
  const field = { id: "key-value", value, required: true, autoComplete: "off", spellCheck: false, "aria-invalid": bad, "aria-describedby": bad ? "key-error" : undefined, className: `mt-1 ${fieldClass}` };
  return (
    <div className="flex flex-wrap gap-2 md:justify-end">
      {canSave && <Button variant="outline" size="sm" aria-label={`${has ? k.change : k.add}: ${name}`} onClick={() => setOpen("edit")}>{has ? k.change : k.add}</Button>}
      {has && canRemove && <Button variant="ghost" size="sm" aria-label={`${k.remove}: ${name}`} onClick={() => setOpen("remove")}>{k.remove}</Button>}
      <Dialog open={open === "edit"} onOpenChange={close} title={`${has ? k.change : k.add}: ${name}`} closeLabel={k.cancel}>
        <form onSubmit={(e) => { e.preventDefault(); start(async () => { try { const r = await save(value); if (!r.ok) return setBad(true); toast(k.saved); close(); } catch { toast(t.settings.failed, true); } }); }}>
          <label htmlFor="key-value" className="text-sm font-medium">{k.value}</label>
          {long ? <textarea {...field} rows={5} onChange={(e) => { setValue(e.target.value); setBad(false); }} /> : <input {...field} type="password" onChange={(e) => { setValue(e.target.value); setBad(false); }} />}
          {bad && <p id="key-error" role="alert" className="mt-1 text-sm text-destructive">{k.invalid}</p>}
          <DialogFooter><Button type="button" variant="outline" onClick={close}>{k.cancel}</Button><Button disabled={pending}>{k.save}</Button></DialogFooter>
        </form>
      </Dialog>
      <Confirm open={open === "remove"} onClose={close} busy={pending} title={k.removeSure} text={k.removeText} action={k.remove} cancel={k.cancel} onConfirm={() => start(async () => { try { await remove(); toast(k.removed); close(); } catch { toast(t.settings.failed, true); } })} />
    </div>
  );
}
export function ConnectionKey({ name, has, stored, can, t }: { name: string; has: boolean; stored: boolean; can: { edit: boolean; create: boolean; delete: boolean }; t: HubStrings }) {
  return <KeyButtons name={name} has={has} long={name.endsWith("PRIVATE_KEY")} canSave={stored ? can.edit : can.create} canRemove={stored && can.delete} save={(v) => saveKeyAction(name, v)} remove={() => removeKeyAction(name)} t={t} />;
}
export function OwnKey({ has, t }: { has: boolean; t: HubStrings }) {
  const a = t.account;
  const [pending, start] = useTransition();
  const [result, setResult] = useState("");
  return (
    <div className="flex flex-wrap items-center gap-2">
      <KeyButtons name="Claude" has={has} canSave canRemove save={async (v) => { setResult(""); return saveOwnKeyAction(v); }} remove={async () => { setResult(""); await removeOwnKeyAction(); }} t={t} />
      {has && <Button variant="outline" size="sm" disabled={pending} onClick={() => start(async () => { setResult(""); const r = await testOwnKeyAction(); setResult(r.ok ? a.works : t.report.errors[r.reason]); })}>{pending ? a.testing : a.test}</Button>}
      <p role="status" className="w-full text-sm font-medium">{result}</p>
    </div>
  );
}
