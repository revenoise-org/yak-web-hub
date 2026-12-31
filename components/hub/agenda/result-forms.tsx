"use client";

import { useState, useTransition } from "react";
import { deleteGoalsAction, saveGoalsAction, volunteersAction } from "@/app/hub/hub-actions";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import type { HubLang, WeekGoal } from "@/lib/data/types";
import type { HubStrings } from "@/lib/i18n/hub";

type Numbers = Record<string, number | undefined>;
function NumberField({ label, value, onChange, hidden }: { label: string; value?: number; onChange: (n?: number) => void; hidden?: boolean }) {
  return <label className="block text-sm font-medium">{hidden ? <span className="sr-only">{label}</span> : label}<input type="number" min={0} step="any" inputMode="decimal" value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))} className={`mt-1 ${fieldClass}`} /></label>;
}

export function GoalsForm({ startsOn, goal, previous, catalog, planned, showRevenue, canDelete, lang, t: all }: {
  startsOn: string; goal?: WeekGoal; previous?: WeekGoal; catalog: { id: string; name: Record<HubLang, string> }[]; /** Lo programado en la semana, que se propone primero. */ planned: string[]; showRevenue: boolean; canDelete: boolean; lang: HubLang; t: HubStrings;
}) {
  const t = all.results;
  const from = (g?: WeekGoal) => ({ main: { revenue: g?.revenue, pax: g?.pax, guestPax: g?.guestPax, externalPax: g?.externalPax, minVolunteers: g?.minVolunteers } as Numbers, by: (g?.byCatalogId ?? {}) as Record<string, Numbers> });
  const [values, setValues] = useState(() => from(goal));
  const [added, setAdded] = useState<string[]>([]);
  const [weeks, setWeeks] = useState(4);
  const [message, setMessage] = useState("");
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  const run = (work: () => Promise<void>, done: string) => start(async () => { setMessage(""); try { await work(); setMessage(done); } catch { setMessage(all.records.failed); } });
  const listed = catalog.filter((c) => values.by[c.id] || planned.includes(c.id) || added.includes(c.id)), others = catalog.filter((c) => !listed.includes(c));
  const parts = [["pax", t.total], ["guestPax", t.guests], ["externalPax", t.visitors], ...(showRevenue ? [["revenue", t.revenue]] : [])];
  const payload = () => ({ ...values.main, byCatalogId: values.by });
  const main = [...(showRevenue ? [["revenue", `${t.revenue} (MXN)`]] : []), ["pax", t.pax], ["guestPax", t.guests], ["externalPax", t.visitors], ["minVolunteers", t.minVolunteers]];
  return (
    <form onSubmit={(e) => { e.preventDefault(); run(() => saveGoalsAction(startsOn, payload()), t.saved); }}>
      <p className="max-w-prose text-muted-foreground">{t.goalsIntro}</p>
      {!goal && <Button type="button" variant="outline" className="mt-3" onClick={() => (previous ? setValues(from(previous)) : setMessage(t.noPrevious))}>{t.fromPrevious}</Button>}
      <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-5">{main.map(([k, label]) => <NumberField key={k} label={label} value={values.main[k]} onChange={(n) => setValues((v) => ({ ...v, main: { ...v.main, [k]: n } }))} />)}</div>
      <h2 className="mt-8 text-xl">{t.perActivity}</h2>
      <ul className="mt-2 divide-y border-y">
        {listed.map((c) => (
          <li key={c.id} className="grid grid-cols-2 items-end gap-x-4 gap-y-1 py-3 sm:grid-cols-4 lg:grid-cols-[1fr_repeat(4,7.5rem)]">
            <span className="self-center font-medium break-words max-lg:col-span-full">{c.name[lang]}</span>
            {parts.map(([k, label]) => <NumberField key={k} label={label} value={values.by[c.id]?.[k]} onChange={(n) => setValues((v) => ({ ...v, by: { ...v.by, [c.id]: { ...v.by[c.id], [k]: n } } }))} />)}
          </li>
        ))}
      </ul>
      {others.length > 0 && <label className="mt-3 block max-w-sm text-sm font-medium">{t.addGoal}<select value="" onChange={(e) => setAdded((old) => [...old, e.target.value])} className={`mt-1 ${fieldClass}`}><option value="">{all.records.none}</option>{others.toSorted((a, b) => a.name[lang].localeCompare(b.name[lang])).map((c) => <option key={c.id} value={c.id}>{c.name[lang]}</option>)}</select></label>}
      <p role="status" className="min-h-7 pt-2 font-medium">{message}</p>
      <div className="flex flex-wrap items-end gap-3">
        <Button disabled={pending}>{t.save}</Button>
        {goal && canDelete && (asking ? <><Button type="button" disabled={pending} onClick={() => { setAsking(false); run(async () => { await deleteGoalsAction(startsOn); setValues(from()); }, t.removed); }}>{all.records.confirmRemove}</Button><Button type="button" variant="ghost" onClick={() => setAsking(false)}>{all.records.cancel}</Button></> : <Button type="button" variant="outline" onClick={() => setAsking(true)}>{t.removeGoals}</Button>)}
      </div>
      <div className="mt-6 flex flex-wrap items-end gap-3">
        <label className="text-sm font-medium">{t.copyTo}<select value={weeks} onChange={(e) => setWeeks(Number(e.target.value))} aria-label={t.weeksCount} className={`mt-1 ${fieldClass}`}>{[1, 2, 4, 8, 12, 26].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
        <Button type="button" variant="outline" disabled={pending} onClick={() => run(() => saveGoalsAction(startsOn, payload(), weeks), t.copied)}>{t.copy}</Button>
      </div>
    </form>
  );
}

export function VolunteersForm({ startsOn, actual, canDelete, t: all }: { startsOn: string; actual?: number; canDelete: boolean; t: HubStrings }) {
  const t = all.results;
  const [value, setValue] = useState(actual);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const run = (n: number | undefined, done: string) => start(async () => { setMessage(""); try { await volunteersAction(startsOn, n); setValue(n); setMessage(done); } catch { setMessage(all.records.failed); } });
  return (
    <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); if (value !== undefined) run(value, all.records.saved); }}>
      <div className="w-40"><NumberField label={t.actual} value={value} onChange={setValue} /></div>
      <Button disabled={pending || value === undefined}>{t.record}</Button>
      {actual !== undefined && canDelete && <Button type="button" variant="outline" disabled={pending} onClick={() => run(undefined, all.records.removed)}>{t.remove}</Button>}
      <p role="status" className="min-h-6 w-full font-medium">{message}</p>
    </form>
  );
}
