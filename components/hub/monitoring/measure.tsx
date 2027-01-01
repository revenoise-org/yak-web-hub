"use client";

import { useTransition } from "react";
import { Gauge } from "lucide-react";
import { measureSiteAction } from "@/app/hub/settings-actions";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import type { HubStrings } from "@/lib/i18n/hub";

export function MeasureSite({ t }: { t: HubStrings["tech"] }) {
  const [pending, start] = useTransition();
  return <Button disabled={pending} onClick={() => start(async () => { try { const r = await measureSiteAction(); toast(r.ok ? t.measured : t.errors[r.reason], !r.ok); } catch { toast(t.errors.failed, true); } })}><Gauge aria-hidden />{pending ? t.measuring : t.measure}</Button>;
}
