"use client";

import { client } from "@/client";
import { useState, useTransition } from "react";
import { deleteSlotAction, saveSlotAction } from "@/app/hub/hub-actions";
import { FieldInput } from "@/components/hub/records/field-input";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { fieldClass } from "@/components/ui/field";
import type { SlotView, WeekView } from "@/lib/data/agenda";
import type { HubLang, Slot } from "@/lib/data/types";
import { forms, type FieldDef, type FormValues } from "@/lib/hub/forms";
import { formatDay } from "@/lib/hub/format";
import { isTime } from "@/lib/time";
import type { HubStrings } from "@/lib/i18n/hub";

const today = () => new Intl.DateTimeFormat("sv-SE", { timeZone: client.timeZone, dateStyle: "short", timeStyle: "short" }).format(new Date());

/** Crear o cambiar una ficha. Al elegir qué es, se llenan hora y precios del catálogo. */
export function SlotDialog({ slot, date, kind: firstKind, week, lang, t: all, onClose }: { slot?: SlotView; date: string; kind: Slot["kind"]; week: WeekView; lang: HubLang; t: HubStrings; onClose: (message?: string) => void }) {
  const t = all.agenda, r = all.records;
  const [initial] = useState<FormValues>(() => slot
    ? { kind: slot.kind, catalogId: slot.catalogId, date: slot.date, startTime: slot.startTime, endTime: slot.endTime, guestPrice: slot.guestPrice, externalPrice: slot.externalPrice, internalNotes: slot.internalNotes, status: slot.status, talent: slot.talent.mode === "set" ? slot.talent.contactId : slot.talent.mode }
    : { kind: firstKind, date, status: "scheduled", talent: "inherit" });
  const [initialResult] = useState<FormValues>({ ...slot?.result });
  const [values, setValues] = useState(initial);
  const [result, setResult] = useState(initialResult);
  const [errors, setErrors] = useState<string[]>([]);
  const [problem, setProblem] = useState("");
  const [asking, setAsking] = useState<"leave" | "remove" | null>(null);
  const [pending, start] = useTransition();
  const kind = values.kind as Slot["kind"];
  const chosen = week.catalog.find((c) => c.kind === kind && c.value === values.catalogId);
  const kinds = (["activity", "night"] as const).filter((k) => (slot ? week.can.edit : week.can.create) === "all" || k === "night");
  const canRemove = !!slot && (week.can.delete === "all" || (week.can.delete === "night" && slot.kind === "night"));
  const about = slot && [slot.description[lang], [slot.warmUpName && `${slot.warmUpName} (warm up)`, ...slot.details].filter(Boolean).join(", ")].filter(Boolean).join(" · ");
  const started = !!values.date && isTime(values.startTime) && `${values.date} ${values.startTime}` <= today();
  const withResult = week.can.results && started;
  const dirty = JSON.stringify([values, result]) !== JSON.stringify([initial, initialResult]);
  const set = (change: FormValues) => setValues((old) => ({ ...old, ...change }));
  const choose = (id: string) => {
    const c = week.catalog.find((x) => x.kind === kind && x.value === id);
    set({ catalogId: id || undefined, ...(c && { startTime: c.startTime, endTime: c.endTime, guestPrice: c.guestPrice, externalPrice: c.externalPrice, talent: "inherit" }) });
  };
  const run = (work: () => ReturnType<typeof saveSlotAction>, done: string) => start(async () => {
    setProblem(""); setErrors([]);
    try {
      const out = await work();
      if (out.ok) return onClose(done);
      setErrors(("errors" in out && out.errors) || []);
      setProblem(out.reason === "full" ? t.full : out.reason ? r[out.reason] : r.fix);
    } catch { setProblem(r.failed); }
  });
  const resultChanged = JSON.stringify(result) !== JSON.stringify(initialResult);
  const save = () => run(() => saveSlotAction(slot?.id ?? null, values, withResult && (slot?.result || resultChanged) ? result : undefined), r.saved);
  const select = `mt-1 ${fieldClass}`;
  const field = (d: FieldDef, from: FormValues, change: (v: FormValues) => void) => <FieldInput def={d} value={from[d.key]} onChange={(v) => change({ [d.key]: v })} error={errors.includes(d.key)} hubLang={lang} t={all} />;
  const def = (key: string) => (forms.slot as FieldDef[]).find((d) => d.key === key)!;

  return (
    <Dialog open wide onOpenChange={() => (dirty ? setAsking("leave") : onClose())} title={slot ? t.editSlot : t.newSlot} description={about || undefined}>
      <form noValidate onSubmit={(e) => { e.preventDefault(); save(); }} className="grid gap-4 sm:grid-cols-2">
        {kinds.length > 1 && !slot && <label className="text-sm font-medium">{t.what}<select className={select} value={kind} onChange={(e) => set({ kind: e.target.value, catalogId: undefined })}>{kinds.map((k) => <option key={k} value={k}>{t[k]}</option>)}</select></label>}
        <label className={`text-sm font-medium ${kinds.length > 1 && !slot ? "" : "sm:col-span-2"}`}>{t[kind]} *<select className={select} aria-invalid={errors.includes("catalogId") || undefined} value={(values.catalogId as string) ?? ""} onChange={(e) => choose(e.target.value)}>
          <option value="">{r.none}</option>{week.catalog.filter((c) => c.kind === kind).map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select>
          {errors.includes("catalogId") && <span className="mt-1 block text-destructive">{r.required}</span>}</label>
        {kind === "night" && chosen && week.can.events && <p className="-mt-2 text-sm sm:col-span-2"><a href={`/agenda/events?open=${encodeURIComponent(chosen.value)}`} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center font-medium underline underline-offset-4 lg:min-h-0">{t.changeEvent}</a>{!chosen.dated && <span className="text-muted-foreground"> {t.changeShared}</span>}</p>}
        <label className="text-sm font-medium">{all.fields.date}<select className={select} value={values.date as string} onChange={(e) => set({ date: e.target.value })}>{week.days.map((d) => <option key={d} value={d}>{formatDay(d, lang)}</option>)}</select></label>
        <label className="text-sm font-medium">{t.statusLabel}<select className={select} value={values.status as string} onChange={(e) => set({ status: e.target.value })}>{(["approved", "scheduled", "pending", "cancelled"] as const).map((s) => <option key={s} value={s}>{t.status[s]}</option>)}</select></label>
        {["startTime", "endTime", "guestPrice", "externalPrice"].map((k) => <div key={k}>{field(def(k), values, set)}</div>)}
        <label className="text-sm font-medium sm:col-span-2">{all.fields.talentId}<select className={select} value={values.talent as string} onChange={(e) => set({ talent: e.target.value })}>
          <option value="inherit">{t.fromCatalog}{chosen?.talent ? `: ${chosen.talent}` : ""}</option><option value="none">{t.noTalent}</option>{week.talents.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}</select></label>
        <div className="sm:col-span-2">{field(def("internalNotes"), values, set)}</div>
        {withResult && <fieldset className="grid gap-4 rounded-lg border p-4 sm:col-span-2 sm:grid-cols-2"><legend className="px-1 font-heading font-bold">{t.results}</legend><p className="text-sm text-muted-foreground sm:col-span-2">{t.resultsHint}</p>
          {(forms.result as FieldDef[]).filter((d) => d.key !== "revenue" || week.can.revenue).map((d) => <div key={d.key}>{field(d, result, (v) => setResult((old) => ({ ...old, ...v })))}</div>)}</fieldset>}
        {problem && <p role="alert" className="font-medium text-destructive sm:col-span-2">{problem}</p>}
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
          {asking ? <><p role="alert" className="w-full font-semibold">{asking === "remove" ? `${r.confirmRemove} ${r.confirmText}` : r.dirty}</p>
            {asking === "remove" ? <><Button type="button" disabled={pending} onClick={() => { setAsking(null); run(() => deleteSlotAction(slot!.id), r.removed); }}>{r.remove}</Button><Button type="button" variant="ghost" onClick={() => setAsking(null)}>{r.cancel}</Button></>
              : <><Button type="button" onClick={() => setAsking(null)}>{r.stay}</Button><Button type="button" variant="ghost" onClick={() => onClose()}>{r.leave}</Button></>}</>
            : <><Button disabled={pending}>{pending ? r.saving : r.save}</Button><Button type="button" variant="ghost" onClick={() => (dirty ? setAsking("leave") : onClose())}>{r.cancel}</Button>
              {canRemove && <Button type="button" variant="outline" className="ml-auto" onClick={() => setAsking("remove")}>{r.remove}</Button>}</>}
        </div>
      </form>
    </Dialog>
  );
}
