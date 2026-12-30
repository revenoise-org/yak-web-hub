"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { deleteRecordAction, loadBankAction, saveRecordAction } from "@/app/hub/hub-actions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { fieldClass } from "@/components/ui/field";
import type { HubLang, Localized, WebLang } from "@/lib/data/types";
import { forms, type FieldDef, type FormId, type FormValue, type FormValues, type OptionKey } from "@/lib/hub/forms";
import { weekdayShort } from "@/lib/hub/format";
import type { HubStrings } from "@/lib/i18n/hub";
import { LANG_NAMES, WEB_LANGS } from "@/lib/web/langs";
import { cn } from "@/lib/utils";
import { FieldInput, isWide, type Choice } from "./field-input";

export interface RecordRow {
  id: string; title: string; lines: string[]; tags?: { label: string; strong?: boolean }[]; group?: string; values: FormValues; swatch?: string;
  /** Campos que esta persona no puede ver en este registro. */
  hide?: string[]; links?: { label: string; href: string }[];
  /** Si tiene, el nombre abre esa dirección y la edición queda en un botón. */
  href?: string;
}
interface Props {
  form: FormId; rows: RecordRow[]; choices?: Partial<Record<OptionKey, Choice[]>>; can: { create: boolean; edit: boolean; delete: boolean };
  newLabel: string; defaults?: FormValues; hideForNew?: string[]; groups?: string[]; /** Registro que se abre al entrar, por ejemplo desde un aviso. */ openId?: string;
  /** Categorías que piden los datos de talento. */
  talentCategories?: string[]; bankOnOpen?: boolean; notice?: string; lang: HubLang; t: HubStrings;
}
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Lista con buscador y una ventana para ver, crear, cambiar o borrar. */
export function RecordManager(props: Props) {
  const { rows, can, newLabel, groups, t } = props;
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [open, setOpen] = useState<RecordRow | "new" | null>(() => rows.find((r) => r.id === props.openId) ?? null);
  const [message, setMessage] = useState("");

  const search = (value: string) => {
    setQuery(value);
    const next = new URLSearchParams(window.location.search);
    if (value) next.set("q", value); else next.delete("q");
    window.history.replaceState(null, "", `${window.location.pathname}${next.size ? `?${next}` : ""}`);
  };
  const shown = rows.filter((r) => plain([r.title, ...r.lines, r.group ?? ""].join(" ")).includes(plain(query.trim())));
  const sections = groups ? groups.map((g) => ({ title: g, rows: shown.filter((r) => r.group === g) })).filter((g) => g.rows.length) : [{ title: "", rows: shown }];

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-0 flex-1 basis-56"><span className="sr-only">{t.records.search}</span><Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input type="search" value={query} onChange={(e) => search(e.target.value)} placeholder={t.records.search} className={`${fieldClass} pl-9`} /></label>
        {can.create && <Button onClick={() => { setMessage(""); setOpen("new"); }}><Plus aria-hidden />{newLabel}</Button>}
      </div>
      <p role="status" className="min-h-6 pt-1 text-sm font-medium">{message}</p>
      {!shown.length && <p className="mt-2 text-muted-foreground">{rows.length ? t.records.noMatch : t.records.empty}</p>}
      {sections.map((s) => (
        <section key={s.title} className="mb-6">
          {s.title && <h2 className="mb-1 text-lg">{s.title}</h2>}
          <ul className={cn("divide-y", s.rows.length > 0 && "border-y")}>
            {s.rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-x-3">
                {r.href ? <><a href={r.href} target="_blank" rel="noopener noreferrer" className="flex min-h-14 min-w-0 flex-1 basis-56 flex-col justify-center rounded-lg px-2 py-3 hover:bg-muted"><span className="font-semibold break-words underline underline-offset-4">{r.title}</span>{r.lines.map((l) => <span key={l} className="text-sm break-all text-muted-foreground">{l}</span>)}</a>
                  {(can.edit || can.delete) && <Button variant="ghost" aria-label={`${t.records.edit}: ${r.title}`} onClick={() => { setMessage(""); setOpen(r); }}>{t.records.edit}</Button>}</> :
                <button type="button" onClick={() => { setMessage(""); setOpen(r); }} className="flex min-h-14 min-w-0 flex-1 basis-64 flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-2 py-3 text-left hover:bg-muted">
                  {r.swatch && <span aria-hidden className="size-3 shrink-0 rounded-full border border-input" style={{ background: `var(--color-${r.swatch})` }} />}
                  <span className="min-w-0 flex-1 basis-48"><span className="block font-semibold break-words">{r.title}</span>{r.lines.map((l, i) => <span key={i} className="block text-sm break-words text-muted-foreground">{l}</span>)}</span>
                  {r.tags?.map((x) => <span key={x.label} className={cn("rounded-md px-2 py-0.5 text-sm font-medium", x.strong ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground")}>{x.label}</span>)}
                </button>}
                {r.links?.map((l) => <a key={l.href} href={l.href} {...(l.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })} className="flex min-h-11 items-center px-2 text-sm font-medium break-all underline underline-offset-4">{l.label}</a>)}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {open && <RecordDialog key={open === "new" ? "new" : open.id} {...props} row={open === "new" ? undefined : open} onClose={(done) => { setOpen(null); if (done) setMessage(done); }} />}
    </div>
  );
}

function RecordDialog({ form, row, choices, can, newLabel, defaults, hideForNew, talentCategories, bankOnOpen, notice, lang, t, onClose }: Props & { row?: RecordRow; onClose: (message?: string) => void }) {
  const editable = row ? can.edit : can.create;
  const [saved, setSaved] = useState<FormValues>(row?.values ?? defaults ?? {});
  const [values, setValues] = useState(saved);
  const [errors, setErrors] = useState<string[]>([]);
  const [problem, setProblem] = useState("");
  const [asking, setAsking] = useState<"leave" | "remove" | null>(null);
  const [textLang, setTextLang] = useState<WebLang>("es");
  const [pending, start] = useTransition();
  const body = useRef<HTMLFormElement>(null);
  const hide = row ? (row.hide ?? []) : (hideForNew ?? []);
  const hasBank = bankOnOpen && !!row && ["bank", "account", "clabe"].some((k) => !hide.includes(k));
  const [bank, setBank] = useState<"ready" | "loading" | "failed">(hasBank ? "loading" : "ready");

  // Los datos bancarios se piden hasta abrir la ficha.
  useEffect(() => {
    if (!hasBank) return;
    let alive = true;
    loadBankAction(row.id).then((b) => { if (alive) { setSaved((s) => ({ ...s, ...b })); setValues((v) => ({ ...v, ...b })); setBank("ready"); } }, () => alive && setBank("failed"));
    return () => { alive = false; };
  }, [hasBank, row?.id]);

  const isTalent = talentCategories?.includes(values.categoryId as string);
  const defs = (forms[form] as FieldDef[]).filter((d) => !hide.includes(d.key) && (!d.talentOnly || isTalent));
  const dirty = JSON.stringify(values) !== JSON.stringify(saved);
  const localized = defs.some((d) => d.type.startsWith("localized"));
  const fail = (r: { errors?: string[]; reason?: "gone" | "in_use" }) => { setErrors(r.errors ?? []); setProblem(r.reason ? t.records[r.reason] : t.records.fix); requestAnimationFrame(() => body.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus()); };
  const run = (work: () => Promise<{ ok: boolean; errors?: string[]; reason?: "gone" | "in_use" }>, done: string) => start(async () => {
    setProblem(""); setErrors([]);
    try { const r = await work(); if (r.ok) onClose(done); else fail(r); } catch { setProblem(t.records.failed); }
  });

  return (
    <Dialog open onOpenChange={() => (editable && dirty ? setAsking("leave") : onClose())} title={row ? row.title : newLabel} wide>
      {notice && bank !== "failed" && editable && !hide.includes("clabe") && <p className="mb-4 rounded-lg bg-arena p-3 text-sm font-medium text-noche">{notice}</p>}
      {bank === "loading" && <p className="text-muted-foreground">{t.records.loading}</p>}
      {bank === "failed" && <p role="alert" className="text-destructive">{t.records.loadFailed}</p>}
      {bank === "ready" && (editable ? (
        <form ref={body} noValidate onSubmit={(e) => { e.preventDefault(); run(() => saveRecordAction(form, row?.id ?? null, values), t.records.saved); }}>
          {localized && <label className="mb-4 block max-w-56 text-sm font-medium">{t.records.language}
            <select value={textLang} onChange={(e) => setTextLang(e.target.value as WebLang)} className={`mt-1 ${fieldClass}`}>{WEB_LANGS.toSorted((a, b) => Number(b === "es") - Number(a === "es")).map((l) => <option key={l} value={l}>{LANG_NAMES[l]}</option>)}</select></label>}
          <div className="grid gap-4 sm:grid-cols-2">
            {defs.map((d) => <div key={d.key} className={isWide(d) ? "sm:col-span-2" : undefined}>
              <FieldInput def={d} value={values[d.key]} saved={saved[d.key]} onChange={(v) => setValues((old) => ({ ...old, [d.key]: v }))} choices={d.from && choices?.[d.from]} error={errors.includes(d.key)} textLang={textLang} hubLang={lang} t={t} /></div>)}
          </div>
          {problem && <p role="alert" className="mt-4 font-medium text-destructive">{problem}</p>}
          {asking ? (
            <div role="alert" className="mt-5 rounded-lg bg-secondary p-4"><p className="font-semibold">{asking === "remove" ? t.records.confirmRemove : t.records.dirty}</p>{asking === "remove" && <p>{t.records.confirmText}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                {asking === "remove" ? <><Button type="button" disabled={pending} onClick={() => { setAsking(null); run(() => deleteRecordAction(form, row!.id), t.records.removed); }}>{t.records.remove}</Button><Button type="button" variant="ghost" onClick={() => setAsking(null)}>{t.records.cancel}</Button></>
                  : <><Button type="button" onClick={() => setAsking(null)}>{t.records.stay}</Button><Button type="button" variant="ghost" onClick={() => onClose()}>{t.records.leave}</Button></>}
              </div></div>
          ) : (
            <div className="mt-5 flex flex-wrap gap-2">
              <Button disabled={pending}>{pending ? t.records.saving : t.records.save}</Button>
              <Button type="button" variant="ghost" onClick={() => (dirty ? setAsking("leave") : onClose())}>{t.records.cancel}</Button>
              {row && can.delete && <Button type="button" variant="outline" className="ml-auto" disabled={pending} onClick={() => setAsking("remove")}>{t.records.remove}</Button>}
            </div>
          )}
        </form>
      ) : (
        <>
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {defs.map((d) => { const text = show(d, values[d.key], choices, lang, t); return text && <div key={d.key} className={isWide(d) ? "sm:col-span-2" : undefined}><dt className="text-sm text-muted-foreground">{t.fields[d.key as keyof HubStrings["fields"]]}</dt><dd className="break-words whitespace-pre-line">{text}</dd></div>; })}
          </dl>
          <Button type="button" className="mt-5" onClick={() => onClose()}>{t.records.close}</Button>
        </>
      ))}
    </Dialog>
  );
}

function show(def: FieldDef, value: FormValue, choices: Props["choices"], lang: HubLang, t: HubStrings): string {
  if (value === undefined || value === "") return "";
  if (def.type === "check") return value ? t.records.yes : t.records.no;
  if (def.type === "days") return (value as number[]).map((d) => weekdayShort(d, lang)).join(", ");
  if (def.type === "select") return choices?.[def.from!]?.find((c) => c.value === value)?.label ?? "";
  if (def.type === "people") return (value as string[]).map((id) => choices?.people?.find((c) => c.value === id)?.label).filter(Boolean).join(", ");
  if (def.type.startsWith("localized")) { const { values } = value as Localized; return values[lang] ?? values.es ?? values.en ?? ""; }
  return String(value);
}
