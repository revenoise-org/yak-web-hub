"use client";

import { useRef, useState, useTransition } from "react";
import { saveFieldAction } from "@/app/hub/hub-actions";
import { toast } from "@/components/ui/toast";
import type { FieldDef, FormId, FormValue } from "@/lib/hub/forms";
import type { HubStrings } from "@/lib/i18n/hub";
import { timeOptions } from "@/lib/time";
import { cn } from "@/lib/utils";
import type { Choice } from "./field-input";

const inputs: Partial<Record<FieldDef["type"], string>> = { date: "date", money: "number" };
/** Los tipos de dato que caben en una celda. Lo demás se cambia en la ficha. */
export const fitsCell = (def?: FieldDef) => !!def && ["text", "time", "date", "money", "select", "check"].includes(def.type);

/** Un dato que se cambia sin abrir la ficha. Guarda al elegir, con Enter o al salir; Escape lo deja como estaba. */
export function SheetCell({ form, id, title, def, value, choices, label, children, t }: { form: FormId; id: string; title: string; def: FieldDef; value: FormValue; choices?: Choice[]; label: string; children?: React.ReactNode; t: HubStrings }) {
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();
  const button = useRef<HTMLButtonElement>(null), done = useRef(false);
  const save = (next: FormValue) => {
    if ((next ?? "") === (value ?? "")) return;
    start(async () => {
      try {
        const r = await saveFieldAction(form, id, def.key, next);
        if (r.ok) toast(t.records.saved);
        else toast(r.errors ? `${label}: ${(next ? t.records.invalid : t.records.required).toLowerCase()}` : t.records[r.reason ?? "failed"], true);
      } catch { toast(t.records.failed, true); }
    });
  };
  const close = (next: FormValue, keep: boolean, back?: boolean) => {
    if (done.current) return;
    done.current = true;
    setEditing(false);
    if (keep) save(next);
    if (back) requestAnimationFrame(() => button.current?.focus());
  };
  const name = `${label}: ${title}`;
  if (def.type === "check") return <input type="checkbox" role="switch" aria-label={name} checked={value === true} disabled={pending} onChange={(e) => save(e.target.checked)} className="size-5 accent-primary" />;

  const box = "min-h-11 w-full rounded-md border border-ring bg-background px-2 text-base outline-none md:min-w-28 md:min-h-9 md:text-sm";
  const options = def.type === "time" ? timeOptions({ keep: value as string | undefined }).map((h) => ({ value: h, label: h })) : choices;
  if (editing && (def.type === "select" || def.type === "time")) return (
    <select autoFocus aria-label={name} defaultValue={(value as string) ?? ""} className={box} onFocus={(e) => { try { e.currentTarget.showPicker(); } catch { /* Se abre con un toque más. */ } }}
      onChange={(e) => close(e.target.value || undefined, true, true)} onBlur={() => close(undefined, false)} onKeyDown={(e) => { if (e.key === "Escape") close(undefined, false, true); }}>
      {(!def.required || !value) && <option value="">{t.records.none}</option>}{options?.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
    </select>
  );
  if (editing) {
    // Una fecha a medio escribir no borra la que ya estaba.
    const read = (el: HTMLInputElement, back?: boolean) => close(def.type === "money" ? Number(el.value || 0) : el.value.trim() || undefined, !el.validity.badInput, back);
    return <input autoFocus aria-label={name} type={inputs[def.type] ?? "text"} defaultValue={(value as string | number) ?? ""} maxLength={def.max ?? 500} {...(def.type === "money" && { min: 0, step: "any", inputMode: "decimal" as const })} className={box}
      onFocus={(e) => { if (def.type !== "date") e.currentTarget.select(); }} onBlur={(e) => read(e.currentTarget)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); read(e.currentTarget, true); } if (e.key === "Escape") close(undefined, false, true); }} />;
  }
  return (
    <button ref={button} type="button" title={t.records.tapToEdit} aria-busy={pending} disabled={pending} onClick={() => { done.current = false; setEditing(true); }}
      className={cn("min-h-11 rounded-md border border-transparent text-left hover:border-input hover:bg-muted max-md:w-full max-md:border-input max-md:px-2 md:-mx-2 md:min-h-9 md:w-[calc(100%+1rem)] md:px-2", pending && "opacity-50")}>
      <span className="sr-only">{t.records.edit} {label}: </span>{children ?? <span className="text-muted-foreground">—</span>}
    </button>
  );
}
