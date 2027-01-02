"use client";

import { fieldClass } from "@/components/ui/field";
import { MAX_REPEAT, repeatDates } from "@/lib/agenda/week";
import type { HubLang } from "@/lib/data/types";
import type { HubStrings } from "@/lib/i18n/hub";
import { DayPicker } from "./field-input";

/** Qué días y entre qué fechas se repite. `inWeek`: también se agrega a la semana. */
export interface Repeat { days: number[]; from: string; to: string; inWeek: boolean }

/** Crear el mismo evento en varias fechas. */
export function RepeatFields({ value, onChange, canWeek, error, lang, t }: { value: Repeat; onChange: (v: Repeat) => void; canWeek: boolean; error?: boolean; lang: HubLang; t: HubStrings }) {
  const r = t.agenda.repeat, count = repeatDates(value.days, value.from, value.to).length, over = count > MAX_REPEAT;
  const date = (key: "from" | "to") => <label className="text-sm font-medium">{r[key]} *<input type="date" aria-invalid={(error && !value[key]) || undefined} min={key === "to" ? value.from : undefined} value={value[key]} onChange={(e) => onChange({ ...value, [key]: e.target.value })} className={`mt-1 ${fieldClass}`} /></label>;
  return (
    <div className="mt-3 grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2"><DayPicker label={`${r.days} *`} lang={lang} value={value.days} onChange={(days) => onChange({ ...value, days })} /></div>
      {date("from")}{date("to")}
      {canWeek && <label className="flex min-h-11 items-start gap-3 sm:col-span-2"><input type="checkbox" checked={value.inWeek} onChange={(e) => onChange({ ...value, inWeek: e.target.checked })} className="mt-0.5 size-5 shrink-0 accent-primary" /><span><span className="font-medium">{r.inWeek}</span><span className="block text-sm text-muted-foreground">{r.inWeekHint}</span></span></label>}
      <p role="status" className={`text-sm font-medium sm:col-span-2 ${over || (error && !count) ? "text-destructive" : ""}`}>{over ? r.tooMany : count ? `${r.count} ${count}` : r.pick}</p>
    </div>
  );
}
