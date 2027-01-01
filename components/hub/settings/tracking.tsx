"use client";

import { useState, useTransition } from "react";
import { saveTrackingAction, testTrackingAction } from "@/app/hub/settings-actions";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { Card, SectionHead } from "@/components/ui/surface";
import { toast } from "@/components/ui/toast";
import type { TrackingSettings } from "@/lib/data/tracking";
import type { HubStrings } from "@/lib/i18n/hub";
import { TRACKING_GROUPS, type Channel, type TrackingField } from "@/lib/web/tracking";

/** Un campo por dato. Solo se manda lo que cambió; los tokens nunca regresan completos. */
export function TrackingForm({ initial, t: all }: { initial: TrackingSettings; t: HubStrings }) {
  const t = all.tracking, { fields, canEdit } = initial;
  const [edits, setEdits] = useState<Partial<Record<TrackingField, string>>>({});
  const [bad, setBad] = useState<TrackingField[]>([]);
  const [tested, setTested] = useState<Partial<Record<Channel, "ok" | "failed">>>({});
  const [busy, start] = useTransition();
  const changed = fields.filter((f) => edits[f.id] !== undefined && (f.secret || edits[f.id]!.trim() !== f.value));
  const set = (id: TrackingField, v?: string) => { setEdits((e) => ({ ...e, [id]: v })); setBad((b) => b.filter((x) => x !== id)); };
  const save = () => start(async () => {
    try {
      const r = await saveTrackingAction(Object.fromEntries(changed.map((f) => [f.id, edits[f.id]])));
      if (!r.ok) return setBad(r.fields);
      setEdits({}); setTested({}); toast(t.saved);
    } catch { toast(all.settings.failed, true); }
  });
  const test = (c: Channel) => start(async () => { const r = await testTrackingAction(c).catch(() => "failed" as const); setTested((x) => ({ ...x, [c]: r === "ok" ? "ok" : "failed" })); });
  const ready = (c: Channel) => ([c, `${c}Token`, `${c}Test`] as const).every((id) => fields.find((f) => f.id === id)?.has && edits[id] === undefined);
  return (
    <form className="flex flex-col gap-6" onSubmit={(e) => { e.preventDefault(); save(); }}>
      {!canEdit && <p className="text-sm">{t.readOnly}</p>}
      {TRACKING_GROUPS.map((g) => (
        <Card key={g} className="p-5"><SectionHead title={t.groups[g]} />
          <div className="flex flex-col gap-4">{fields.filter((f) => f.group === g).map((f) => {
            const cleared = f.secret && edits[f.id] === "" && f.has, invalid = bad.includes(f.id);
            return (
              <div key={f.id}>
                <label className="block text-sm font-medium">{t.fields[f.id]}
                  <input type={f.secret ? "password" : "text"} autoComplete="off" spellCheck={false} disabled={!canEdit || busy} aria-invalid={invalid || undefined} aria-describedby={`${f.id}-note`} value={edits[f.id] ?? f.value} placeholder={f.secret && f.has && !cleared ? t.replace : undefined} onChange={(e) => set(f.id, f.secret && !e.target.value ? undefined : e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
                <p id={`${f.id}-note`} className={`mt-1 text-sm ${invalid ? "font-medium text-destructive" : "text-muted-foreground"}`}>{invalid ? `${t.invalid}. ` : ""}{f.secret ? (f.has && !cleared ? `${t.keep} ${f.last4}. ` : t.secret) : `${t.example}: ${f.example}`}
                  {f.secret && f.has && !cleared && canEdit && <button type="button" className="font-medium text-foreground underline underline-offset-4" onClick={() => set(f.id, "")}>{t.clear}</button>}</p>
              </div>);
          })}</div>
          {g !== "google" && canEdit && <div className="mt-4 flex flex-wrap items-center gap-3"><Button type="button" variant="outline" size="sm" disabled={busy || !ready(g)} onClick={() => test(g)}>{busy ? t.testing : t.test}</Button>
            <p role="status" className="min-w-0 flex-1 text-sm text-muted-foreground">{tested[g] ? (tested[g] === "ok" ? t.testOk : t.testBad) : !ready(g) && t.testNeeds}</p></div>}
        </Card>))}
      {canEdit && <div className="sticky bottom-0 border-t bg-background py-3"><Button disabled={busy || !changed.length}>{t.save}</Button></div>}
    </form>
  );
}
