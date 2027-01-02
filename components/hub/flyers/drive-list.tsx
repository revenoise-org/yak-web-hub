"use client";

import { useState } from "react";
import { Light } from "@/components/hub/charts/light";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import type { FlyerPlan } from "@/lib/flyers/build";
import { MAX_NAME, type FlyerSettings } from "@/lib/flyers/settings";
import type { HubStrings } from "@/lib/i18n/hub";

export type DriveState = "saved" | "old" | "none";
export function DriveLight({ state, t }: { state: DriveState; t: HubStrings["flyers"] }) {
  return <div className="text-sm">{state === "none" ? <p className="text-muted-foreground">{t.drive.none}</p> : <Light state={state === "saved" ? "good" : "warn"} label={t.drive[state]} />}</div>;
}

/** Qué flyers se suben a Drive y cómo se llama cada video. Al guardar queda para las demás semanas. */
export function DriveList({ plans, settings, stateOf, canName, open, onChange, t }: { plans: FlyerPlan[]; settings: FlyerSettings; stateOf: (p: FlyerPlan) => DriveState; /** Solo quien cambia los ajustes pone nombres. */ canName: boolean; open: boolean; onChange: (change: (s: FlyerSettings) => FlyerSettings) => void; t: HubStrings["flyers"] }) {
  // Al guardar no se cierra sola.
  const [start] = useState(open), skip = new Set(settings.skip), d = t.drive, here = plans.map((p) => p.key);
  const mark = (keys: string[], on: boolean) => onChange(({ skip: old = [], ...s }) => { const next = on ? old.filter((k) => !keys.includes(k)) : [...new Set([...old, ...keys])]; return next.length ? { ...s, skip: next } : s; });
  const rename = (key: string, name: string) => onChange(({ names, ...s }) => { const { [key]: _, ...rest } = names ?? {}, next = name.trim() ? { ...rest, [key]: name } : rest; return Object.keys(next).length ? { ...s, names: next } : s; });
  return (
    <details open={start} className="rounded-lg ring-1 ring-foreground/10">
      <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-medium">{d.choose} ({plans.filter((p) => !skip.has(p.key)).length} {t.of} {plans.length})</summary>
      <div className="border-t p-3">
        <p className="max-w-prose text-sm text-muted-foreground">{d.chooseNote} {canName && d.nameNote}</p>
        <div className="mt-2 flex gap-2"><Button type="button" variant="outline" size="sm" onClick={() => mark(here, true)}>{d.all}</Button><Button type="button" variant="outline" size="sm" onClick={() => mark(here, false)}>{d.nothing}</Button></div>
        <ul className="mt-2 divide-y">
          {plans.map((p) => (
            <li key={p.key} className="grid items-center gap-x-4 gap-y-1 py-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_9rem]">
              <label className="flex min-h-11 min-w-0 items-center gap-3 text-sm font-medium"><input type="checkbox" className="size-5 shrink-0 accent-primary" checked={!skip.has(p.key)} onChange={(e) => mark([p.key], e.target.checked)} /><span className="min-w-0">{p.flyer.kind === "week" ? `${t.week}: ${p.title}` : p.title}{(p.flyer.kind === "activity" || p.flyer.kind === "promo") && <span className="block text-xs font-normal text-muted-foreground">{p.flyer.kind === "promo" ? p.flyer.item.when : p.flyer.when}</span>}</span></label>
              {canName ? <div className="min-w-0"><div className="flex items-center gap-2"><input value={settings.names?.[p.key] ?? ""} placeholder={p.usual} maxLength={MAX_NAME} aria-label={`${d.name}: ${p.title}`} onChange={(e) => rename(p.key, e.target.value)} className={fieldClass} /><span className="text-sm text-muted-foreground">.mp4</span></div>{settings.names?.[p.key] && settings.names[p.key] !== p.file && <p className="mt-1 text-xs wrap-anywhere text-muted-foreground">{p.file}.mp4</p>}</div> : <p className="text-sm wrap-anywhere text-muted-foreground">{p.file}.mp4</p>}
              <DriveLight state={stateOf(p)} t={t} />
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
