"use client";

import { addOptionAction } from "@/app/hub/hub-actions";
import { Picker } from "@/components/ui/picker";
import { TagInput } from "@/components/ui/tag-input";
import { fieldClass } from "@/components/ui/field";
import type { HubLang, Localized, WebLang } from "@/lib/data/types";
import type { FieldDef, FormValue } from "@/lib/hub/forms";
import { weekdayShort } from "@/lib/hub/format";
import type { HubStrings } from "@/lib/i18n/hub";
import { confirmText, editText } from "@/lib/web/edit";

export interface Choice { value: string; label: string }
export const EMPTY_TEXT: Localized = { values: {} };

export function DayPicker({ value, onChange, lang, label }: { value: number[]; onChange: (days: number[]) => void; lang: HubLang; label: string }) {
  return (
    <fieldset><legend className="mb-1 text-sm font-medium">{label}</legend><div className="flex flex-wrap gap-1">
      {[1, 2, 3, 4, 5, 6, 7].map((d) => {
        const on = value.includes(d);
        return <button key={d} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== d) : [...value, d].sort())}
          className="min-h-11 min-w-11 rounded-lg border border-input px-2 text-sm aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">{weekdayShort(d, lang)}</button>;
      })}</div></fieldset>
  );
}

const inputTypes: Partial<Record<FieldDef["type"], string>> = { time: "time", date: "date", url: "url", tel: "tel", email: "email", money: "number", percent: "number", count: "number" };
const wide = ["long", "lines", "people", "localized_long", "localized", "days", "url", "tags"];
export const isWide = (def: FieldDef) => wide.includes(def.type);

/** Un campo de cualquier formulario definido en lib/hub/forms.ts. */
export function FieldInput({ def, value, saved, onChange, choices, addable, error, rows = 3, textLang, hubLang, t }: {
  def: FieldDef; value: FormValue; saved?: FormValue; onChange: (v: FormValue) => void; choices?: Choice[]; /** Muestra el "+" al final de la lista. */ addable?: boolean; error?: boolean; rows?: number; textLang: WebLang; hubLang: HubLang; t: HubStrings;
}) {
  const label = t.fields[def.key as keyof HubStrings["fields"]], hint = t.hints[def.key];
  const id = `f-${def.key}`, noteId = `${id}-note`;
  const common = { id, "aria-invalid": error || undefined, "aria-describedby": hint || error ? noteId : undefined, className: `mt-1 ${fieldClass}` };
  const note = (hint || error) && <p id={noteId} className={`mt-1 text-sm ${error ? "text-destructive" : "text-muted-foreground"}`}>{error ? (value ? t.records.invalid : t.records.required) : hint}</p>;

  if (def.type === "check") return <label className="flex min-h-11 items-center gap-3 self-end font-medium"><input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-primary" />{label}</label>;
  if (def.type === "days") return <DayPicker label={label} lang={hubLang} value={(value as number[]) ?? []} onChange={onChange} />;

  if (def.type === "people") {
    const chosen = (value as string[]) ?? [];
    return <fieldset><legend className="mb-1 text-sm font-medium">{label}</legend><div className="grid gap-x-4 sm:grid-cols-2">{choices?.map((c) => <label key={c.value} className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={chosen.includes(c.value)} onChange={(e) => onChange(e.target.checked ? [...chosen, c.value] : chosen.filter((x) => x !== c.value))} className="size-5 accent-primary" />{c.label}</label>)}</div>{note}</fieldset>;
  }

  let control: React.ReactNode;
  if (def.type === "localized" || def.type === "localized_long") {
    const text = (value as Localized) ?? EMPTY_TEXT;
    const props = { ...common, lang: textLang, value: text.values[textLang] ?? "", onChange: (e: { target: { value: string } }) => onChange(editText((saved as Localized) ?? EMPTY_TEXT, text, textLang, e.target.value)) };
    control = <>
      {def.type === "localized" ? <input {...props} maxLength={200} /> : <textarea {...props} rows={3} maxLength={5000} />}
      {textLang !== "es" && text.values.es && <p lang="es" className="mt-1 text-sm break-words text-muted-foreground">{t.editor.original}: {text.values.es}</p>}
      {text.pending?.includes(textLang) && <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm"><span className="rounded-md bg-arena px-2 py-0.5 font-medium text-noche">{t.editor.needsTranslation}</span>
        {text.values[textLang] && <button type="button" className="min-h-11 font-medium underline underline-offset-4 lg:min-h-8" onClick={() => onChange(confirmText(text, textLang))}>{t.editor.translationOk}</button>}</p>}
    </>;
  } else if (def.type === "select") {
    control = addable ? <Picker id={id} label={label} options={choices ?? []} value={value as string | undefined} onChange={onChange} none={t.records.none} clearable={!def.required} invalid={error} describedBy={common["aria-describedby"]} text={{ add: t.records.addOption, name: t.records.optionName, save: t.records.addShort, failed: t.records.failed }}
      onAdd={async (name) => { const r = await addOptionAction(def.from!, name); return r.ok && "value" in r ? { value: r.value, label: r.label } : null; }} /> : <select {...common} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value || undefined)}>
      {(!def.required || !value) && <option value="">{t.records.none}</option>}
      {choices?.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
    </select>;
  } else if (def.type === "tags") {
    control = <TagInput id={id} value={(value as string[]) ?? []} onChange={onChange} suggestions={choices?.map((c) => c.value)} removeLabel={t.records.remove} placeholder={t.records.tagHint} />;
  } else if (def.type === "long" || def.type === "lines") {
    control = <textarea {...common} rows={rows} maxLength={5000} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
  } else {
    const number = def.type === "money" || def.type === "percent" || def.type === "count";
    control = <input {...common} type={inputTypes[def.type] ?? "text"} {...(number && { min: 0, step: def.type === "money" ? "any" : 1, inputMode: "decimal" as const })} {...((def.type === "clabe" || def.type === "account") && { inputMode: "numeric" as const, autoComplete: "off" })}
      maxLength={500} value={(value as string | number) ?? ""} onChange={(e) => onChange(number && e.target.value !== "" ? Number(e.target.value) : e.target.value)} />;
  }
  return <div><label htmlFor={id} className="block text-sm font-medium">{label}{def.required && <span aria-hidden> *</span>}</label>{control}{note}</div>;
}
