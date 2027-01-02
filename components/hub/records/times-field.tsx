"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { TimeField } from "@/components/ui/time-field";
import type { Hours } from "@/lib/data/types";
import { MAX_MORE_TIMES } from "@/lib/hub/forms";
import type { HubStrings } from "@/lib/i18n/hub";
import { cleanTime, isTime } from "@/lib/time";

/** Horarios extra, además del principal: cada uno con su hora de inicio y de fin. */
export function TimesField({ label, value, onChange, error, note, noteId, t }: { label: string; value: Hours[]; onChange: (v: Hours[]) => void; error?: boolean; note?: React.ReactNode; noteId: string; t: HubStrings }) {
  const time = (i: number, key: keyof Hours) => (
    <label className="min-w-0 flex-1 text-sm font-medium">{t.fields[key]}
      <TimeField value={value[i][key]} onChange={(v) => onChange(value.map((h, n) => (n === i ? { ...h, [key]: v } : h)))} aria-invalid={(error && !isTime(cleanTime(value[i][key]))) || undefined} aria-describedby={noteId} className={`mt-1 ${fieldClass}`} /></label>
  );
  return (
    <fieldset><legend className="text-sm font-medium">{label}</legend>
      {value.map((_, i) => (
        // Solo se agregan al final y todo su contenido viene de `value`.
        <div key={i} role="group" aria-label={`${label} ${i + 1}`} className="mt-2 flex items-end gap-2">{time(i, "startTime")}{time(i, "endTime")}
          <Button type="button" variant="ghost" size="icon" className="size-11 shrink-0 text-muted-foreground hover:text-destructive" aria-label={`${t.records.remove}: ${label} ${i + 1}`} onClick={() => onChange(value.filter((_, n) => n !== i))}><Trash2 aria-hidden /></Button></div>
      ))}
      {value.length < MAX_MORE_TIMES && <Button type="button" variant="outline" className="mt-2" onClick={() => onChange([...value, { startTime: "", endTime: "" }])}><Plus aria-hidden />{t.records.addTime}</Button>}
      {note}
    </fieldset>
  );
}
