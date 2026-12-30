"use client";

import { useActionState, useState, useTransition } from "react";
import { addLogoAction, deleteLogoAction } from "@/app/hub/hub-actions";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import type { HubStrings } from "@/lib/i18n/hub";

type T = HubStrings["branding"];

export function CopyButton({ value, t }: { value: string; t: T }) {
  const [done, setDone] = useState(false);
  return <Button variant="outline" aria-label={`${t.copy} ${value}`} onClick={async () => { try { await navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 2000); } catch { /* El código queda a la vista para copiarlo a mano. */ } }}><span aria-live="polite">{done ? t.copied : t.copy}</span></Button>;
}

export function LogoForm({ t }: { t: T }) {
  const [state, action, pending] = useActionState(addLogoAction, { ok: true, name: "" });
  return (
    <form action={action} className="mt-6 max-w-md rounded-xl bg-secondary p-5"><h3 className="mb-3 text-lg">{t.addLogo}</h3>
      <label className="block text-sm font-medium">{t.logoName}<input name="name" required maxLength={100} defaultValue={state.name} className={`mt-1 ${fieldClass}`} /></label>
      <label className="mt-3 block text-sm font-medium">{t.file}<input name="file" type="file" required accept="image/png,image/jpeg,image/webp,application/pdf" className={`mt-1 ${fieldClass} file:mr-3 file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-1 file:font-medium file:text-accent-foreground`} /></label>
      <p className="mt-1 text-sm text-muted-foreground">{t.fileHint}</p>
      {!state.ok && <p role="alert" className="mt-2 text-sm font-medium text-destructive">{t.bad}</p>}
      <Button className="mt-4" disabled={pending}>{pending ? t.uploading : t.upload}</Button></form>
  );
}

export function RemoveLogo({ id, name, t }: { id: string; name: string; t: T }) {
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  return asking ? <><Button disabled={pending} onClick={() => start(() => deleteLogoAction(id))}>{t.sure}</Button><Button variant="ghost" onClick={() => setAsking(false)}>{t.cancel}</Button></>
    : <Button variant="ghost" aria-label={`${t.remove}: ${name}`} onClick={() => setAsking(true)}>{t.remove}</Button>;
}
