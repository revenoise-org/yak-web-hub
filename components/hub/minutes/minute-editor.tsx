"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteRecordAction, saveRecordAction } from "@/app/hub/hub-actions";
import { FieldInput, isWide, type Choice } from "@/components/hub/records/field-input";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { Card } from "@/components/ui/surface";
import { toast } from "@/components/ui/toast";
import type { HubLang } from "@/lib/data/types";
import { forms, type FieldDef, type FormValues } from "@/lib/hub/forms";
import type { HubStrings } from "@/lib/i18n/hub";

interface CalendarChoice extends Choice { title: string; date: string; startTime: string }
/** La minuta completa, para leerla y escribir sobre ella. */
export function MinuteEditor({ id, values: initial, people, events, can, lang, t }: { id: string | null; values: FormValues; people: Choice[]; events: CalendarChoice[]; can: { edit: boolean; delete: boolean }; lang: HubLang; t: HubStrings }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial), [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<string[]>([]), [problem, setProblem] = useState(""), [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  const body = useRef<HTMLFormElement>(null);
  const locked = !!id && !can.edit, dirty = JSON.stringify(values) !== JSON.stringify(saved);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const change = (key: string, value: FormValues[string]) => setValues((old) => {
    const event = key === "calendarEventId" ? events.find((e) => e.value === value) : undefined;
    return { ...old, [key]: value, ...(event && { title: old.title || event.title, date: event.date, startTime: event.startTime }) };
  });
  const save = () => start(async () => {
    setProblem(""); setErrors([]);
    try {
      const r = await saveRecordAction("minute", id, values);
      if (r.ok) { setSaved(values); toast(t.records.saved); if (!id && "id" in r && r.id) router.replace(`/docs/minutes/${r.id}`); return; }
      setErrors(("errors" in r && r.errors) || []); setProblem("reason" in r && r.reason ? t.records[r.reason] : t.records.fix);
      requestAnimationFrame(() => body.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
    } catch { setProblem(t.records.failed); }
  });
  const remove = () => start(async () => {
    try { const r = await deleteRecordAction("minute", id!); if (r.ok) { setSaved(values); toast(t.records.removed); router.replace("/docs/minutes"); return; } } catch { /* Se avisa abajo. */ }
    setAsking(false); toast(t.records.failed, true);
  });
  return (
    <form ref={body} noValidate onSubmit={(e) => { e.preventDefault(); save(); }}>
      <fieldset disabled={locked} className="contents">
        <Card className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6">
          {(forms.minute as FieldDef[]).map((d) => <div key={d.key} className={isWide(d) || d.key === "calendarEventId" || d.key === "title" ? "sm:col-span-2" : undefined}>
            <FieldInput def={d} value={values[d.key]} saved={saved[d.key]} onChange={(v) => change(d.key, v)} choices={d.from === "people" ? people : events} rows={d.type === "long" ? 10 : 4} error={errors.includes(d.key)} textLang="es" hubLang={lang} t={t} /></div>)}
        </Card>
      </fieldset>
      {problem && <p role="alert" className="mt-4 font-medium text-destructive">{problem}</p>}
      <div className="sticky bottom-0 mt-4 flex flex-wrap items-center gap-2 border-t bg-background py-3">
        {!locked && <Button disabled={pending || (!!id && !dirty)}>{pending ? t.records.saving : t.records.save}</Button>}
        {id && can.delete && <Button type="button" variant="destructive" className="ml-auto" onClick={() => setAsking(true)}>{t.records.remove}</Button>}
      </div>
      <Confirm open={asking} busy={pending} onClose={() => setAsking(false)} onConfirm={remove} title={t.records.confirmRemove} text={t.records.confirmText} action={t.records.remove} cancel={t.records.cancel} />
    </form>
  );
}
