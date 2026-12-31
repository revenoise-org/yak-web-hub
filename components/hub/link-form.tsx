"use client";

import { useActionState } from "react";
import { requestLink, type LinkState } from "@/app/hub/actions";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import type { HubStrings } from "@/lib/i18n/hub";

/** Pide el enlace para entrar por correo. */
export function LinkForm({ t }: { t: HubStrings["login"] }) {
  const [state, action, pending] = useActionState<LinkState, FormData>(requestLink, { status: "idle" });
  if (state.status === "sent") return <p role="status" className="mt-5 font-medium">{t.sent}</p>;
  return (
    <form action={action} noValidate className="mt-4 flex flex-col gap-3">
      <label className="text-sm font-medium">{t.email}<input name="email" type="email" autoComplete="email" maxLength={200} defaultValue={state.email} aria-invalid={state.status === "invalid" || undefined} className={`mt-1 ${fieldClass}`} /></label>
      {state.status !== "idle" && <p role="alert" className="text-sm font-medium text-destructive">{state.status === "busy" ? t.wait : t.badEmail}</p>}
      <Button variant="outline" disabled={pending}>{pending ? t.sending : t.link}</Button>
    </form>
  );
}
