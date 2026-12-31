"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { Trash2, Upload } from "lucide-react";
import { addLogoAction, deleteLogoAction } from "@/app/hub/hub-actions";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { fieldClass } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import { withUploads } from "@/lib/hub/upload";
import type { HubStrings } from "@/lib/i18n/hub";

export function LogoForm({ t: all }: { t: HubStrings }) {
  const t = all.branding;
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}><Upload aria-hidden />{t.addLogo}</Button>
      <Dialog open={open} onOpenChange={setOpen} title={t.addLogo} description={t.fileHint} closeLabel={all.close}><LogoFields t={all} onClose={() => setOpen(false)} /></Dialog>
    </>
  );
}
function LogoFields({ t: all, onClose }: { t: HubStrings; onClose: () => void }) {
  const t = all.branding;
  const [state, action, pending] = useActionState(async (_: { ok: boolean | null; name: string }, form: FormData): Promise<{ ok: boolean | null; name: string }> => {
    try { return await addLogoAction(null, await withUploads(form, "file", "branding")); } catch { return { ok: false, name: String(form.get("name") ?? "") }; }
  }, { ok: null, name: "" });
  useEffect(() => { if (state.ok) { toast(all.records.saved); onClose(); } }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="block text-sm font-medium">{t.logoName}<input name="name" required maxLength={100} defaultValue={state.name} className={`mt-1 ${fieldClass}`} /></label>
      <label className="block text-sm font-medium">{t.file}<input name="file" type="file" required accept="image/png,image/jpeg,image/webp,application/pdf" className={`mt-1 ${fieldClass} file:mr-3 file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-1 file:font-medium file:text-accent-foreground`} /></label>
      {state.ok === false && <p role="alert" className="text-sm font-medium text-destructive">{t.bad}</p>}
      <DialogFooter className="mt-2"><Button type="button" variant="outline" onClick={onClose}>{t.cancel}</Button><Button disabled={pending}>{pending ? t.uploading : t.upload}</Button></DialogFooter>
    </form>
  );
}

export function RemoveLogo({ id, name, t: all }: { id: string; name: string; t: HubStrings }) {
  const t = all.branding;
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  return <><Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label={`${t.remove}: ${name}`} title={t.remove} onClick={() => setAsking(true)}><Trash2 aria-hidden /></Button>
    <Confirm open={asking} busy={pending} onClose={() => setAsking(false)} onConfirm={() => start(async () => { try { await deleteLogoAction(id); toast(all.records.removed); } catch { toast(all.records.failed, true); } setAsking(false); })} title={`${t.remove}: ${name}`} text={t.sure} action={t.remove} cancel={t.cancel} /></>;
}
