"use client";

import { useTransition } from "react";
import { confirmSecurityAction } from "@/app/hub/settings-actions";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { HubStrings } from "@/lib/i18n/hub";

export function ConfirmCheck({ id, name, t }: { id: string; name: string; t: HubStrings["security"] }) {
  const [pending, start] = useTransition();
  return <Button variant="outline" disabled={pending} aria-label={`${t.confirm}: ${name}`} onClick={() => start(async () => { try { await confirmSecurityAction(id); toast(t.confirmed); } catch { toast(t.failed, true); } })}>{t.confirm}</Button>;
}
