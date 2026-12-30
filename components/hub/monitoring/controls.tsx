"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { checkServicesAction, saveAlertsAction } from "@/app/hub/settings-actions";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { Card } from "@/components/ui/surface";
import { toast } from "@/components/ui/toast";
import type { AlertRule } from "@/lib/data/types";
import type { HubStrings } from "@/lib/i18n/hub";

/** Revisa las plataformas. Al abrir la pantalla lo hace sola si lo último tiene más de 5 minutos. */
export function CheckServices({ stale, t }: { stale: boolean; t: HubStrings }) {
  const [pending, start] = useTransition(), ran = useRef(false);
  const run = () => start(async () => { try { await checkServicesAction(); } catch { toast(t.settings.failed, true); } });
  useEffect(() => {
    if (!stale || ran.current) return;
    ran.current = true;
    run();
  });
  return <Button variant="outline" disabled={pending} onClick={run}><RefreshCw aria-hidden className={pending ? "motion-safe:animate-spin" : ""} />{pending ? t.monitor.checking : t.monitor.checkAll}</Button>;
}

export function AlertsForm({ rules, people, canEdit, t }: { rules: AlertRule[]; people: { id: string; name: string }[]; canEdit: boolean; t: HubStrings }) {
  const m = t.monitor;
  const [value, setValue] = useState(rules), [pending, start] = useTransition();
  const set = (id: string, part: Partial<AlertRule>) => setValue((v) => v.map((r) => (r.id === id ? { ...r, ...part } : r)));
  const flip = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
  const box = "size-5 accent-primary", line = "flex min-h-11 items-center gap-2 text-sm lg:min-h-8";
  return (
    <form onSubmit={(e) => { e.preventDefault(); start(async () => { try { await saveAlertsAction(value); toast(m.saved); } catch { toast(m.failed, true); } }); }}>
      <div className="grid gap-4 xl:grid-cols-2">{value.map((r) => (
        <Card key={r.id} className="p-5"><fieldset disabled={!canEdit}><legend className="sr-only">{m.alertKinds[r.id]}</legend>
          <label className="flex items-start justify-between gap-3"><span className="text-base font-semibold">{m.alertKinds[r.id]}</span><span className="flex shrink-0 items-center gap-2 text-sm"><input type="checkbox" className={box} checked={r.active} onChange={(e) => set(r.id, { active: e.target.checked })} />{m.active}</span></label>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <fieldset><legend className="mb-1 text-sm text-muted-foreground">{m.to}</legend>{people.map((p) => <label key={p.id} className={line}><input type="checkbox" className={box} checked={r.userIds.includes(p.id)} onChange={() => set(r.id, { userIds: flip(r.userIds, p.id) })} />{p.name}</label>)}</fieldset>
            <div><fieldset><legend className="mb-1 text-sm text-muted-foreground">{m.how}</legend>{(["hub", "email"] as const).map((c) => <label key={c} className={line}><input type="checkbox" className={box} checked={r.channels.includes(c)} onChange={() => set(r.id, { channels: flip(r.channels, c) })} />{m[c]}</label>)}</fieldset>
              {r.id === "platform" && <label className="mt-3 block text-sm text-muted-foreground">{m.from}<select value={r.minImpact} onChange={(e) => set(r.id, { minImpact: e.target.value as AlertRule["minImpact"] })} className={`mt-1 ${fieldClass}`}>{(["minor", "major", "critical"] as const).map((x) => <option key={x} value={x}>{m.impact[x]}</option>)}</select></label>}</div>
          </div></fieldset></Card>))}</div>
      <p className="mt-3 text-sm text-muted-foreground">{m.onlyAccess}</p>
      {canEdit && <Button className="mt-4" disabled={pending}>{m.save}</Button>}
    </form>
  );
}
