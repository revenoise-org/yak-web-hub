"use client";

import { Copy, Plus, Trash2 } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { saveInnovationAction } from "@/app/hub/hub-actions";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import type { InnovationCost } from "@/lib/data/types";
import { copyMonths, MAX_AMOUNT, MAX_COSTS } from "@/lib/hub/innovation";
import type { HubStrings } from "@/lib/i18n/hub";

type Row = { key: string; id?: string; name: string; amount: string; fromMonth: string; untilMonth: string; once: boolean };
const rowOf = (c: InnovationCost): Row => ({ key: c.id, id: c.id, name: c.name, amount: String(c.amount), fromMonth: c.fromMonth, untilMonth: c.untilMonth ?? "", once: c.untilMonth === c.fromMonth });

/** Lo que se invierte en innovación, por concepto. Solo lo recibe Super admin. */
export function InnovationBudget({ costs, month, t }: { costs: InnovationCost[]; /** Mes con el que empieza un concepto nuevo. */ month: string; t: HubStrings["metrics"]["innovation"] }) {
  const [rows, setRows] = useState(() => costs.map(rowOf)), [pending, start] = useTransition(), [message, setMessage] = useState<"saved" | "bad">(), next = useRef(0);
  const set = (key: string, change: Partial<Row>) => { setMessage(undefined); setRows((all) => all.map((r) => (r.key === key ? { ...r, ...change } : r))); };
  /** Queda justo debajo y lista para cambiar. Se guarda con "Guardar", como lo demás. */
  const copy = (r: Row) => { const key = `new-${next.current++}`; setMessage(undefined); setRows((all) => all.flatMap((x) => (x.key === r.key ? [x, { ...x, ...copyMonths(x), key, id: undefined }] : [x]))); requestAnimationFrame(() => document.getElementById(`mes-${key}`)?.focus()); };
  const save = () => start(async () => setMessage((await saveInnovationAction(rows.map(({ id, name, amount, fromMonth, untilMonth, once }) => ({ id, name, amount, fromMonth, untilMonth: once ? fromMonth : untilMonth })))) ? "saved" : "bad"));
  const label = "text-sm font-medium";
  return (
    <details className="mt-4 rounded-xl bg-card ring-1 ring-foreground/10" open={costs.length === 0 || undefined}>
      <summary className="cursor-pointer rounded-xl p-4 font-medium">{t.title}</summary>
      <form className="px-4 pb-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <p className="max-w-prose text-sm text-pretty text-muted-foreground">{t.intro}</p>
        <ul className="mt-4 divide-y">
          {rows.map((r) => (
            <li key={r.key} className="grid grid-cols-2 items-end gap-3 py-4 first:pt-0 lg:grid-cols-3">
              <label className={`${label} col-span-2 lg:col-span-1`}>{t.concept}<input value={r.name} required maxLength={80} onChange={(e) => set(r.key, { name: e.target.value })} className={`mt-1 ${fieldClass}`} /></label>
              <label className={label}>{t.amount}<input value={r.amount} required type="number" inputMode="numeric" min={1} max={MAX_AMOUNT} step={1} onChange={(e) => set(r.key, { amount: e.target.value })} className={`mt-1 ${fieldClass}`} /></label>
              <label className={label}>{t.how}<select value={r.once ? "once" : "monthly"} onChange={(e) => set(r.key, { once: e.target.value === "once", untilMonth: "" })} className={`mt-1 ${fieldClass}`}><option value="monthly">{t.monthly}</option><option value="once">{t.once}</option></select></label>
              <label className={`${label} col-span-2 sm:col-span-1`}>{r.once ? t.month : t.from}<input id={`mes-${r.key}`} value={r.fromMonth} required type="month" min="2020-01" max="2099-12" placeholder="2027-01" pattern="20\d\d-(0[1-9]|1[0-2])" onChange={(e) => set(r.key, { fromMonth: e.target.value })} className={`mt-1 ${fieldClass}`} /></label>
              {r.once ? <span className="hidden lg:block" /> : <label className={`${label} col-span-2 sm:col-span-1`}>{t.until}<input value={r.untilMonth} type="month" min={r.fromMonth || "2020-01"} max="2099-12" placeholder="2027-12" pattern="20\d\d-(0[1-9]|1[0-2])" onChange={(e) => set(r.key, { untilMonth: e.target.value })} className={`mt-1 ${fieldClass}`} /></label>}
              <div className="col-start-2 flex justify-self-end lg:col-start-3">
                {rows.length < MAX_COSTS && <Button type="button" variant="ghost" onClick={() => copy(r)}><Copy aria-hidden />{t.copy}<span className="sr-only"> {r.name}</span></Button>}
                <Button type="button" variant="ghost" size="icon" aria-label={`${t.remove} ${r.name}`.trim()} onClick={() => { setMessage(undefined); setRows((all) => all.filter((x) => x.key !== r.key)); }}><Trash2 aria-hidden /></Button></div>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {rows.length < MAX_COSTS && <Button type="button" variant="outline" onClick={() => { setMessage(undefined); setRows((all) => [...all, { key: `new-${next.current++}`, name: "", amount: "", fromMonth: month, untilMonth: "", once: false }]); }}><Plus aria-hidden />{t.add}</Button>}
          <Button disabled={pending}>{t.save}</Button>
          <p role="status" className={`text-sm ${message === "bad" ? "text-destructive" : "text-muted-foreground"}`}>{message && t[message]}</p>
        </div>
      </form>
    </details>
  );
}
