"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronRight, CopyPlus, ExternalLink, Inbox, Link2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { changeRecordsAction, deleteRecordAction, deleteRecordsAction, loadBankAction, repeatEventAction, saveRecordAction } from "@/app/hub/hub-actions";
import { BulkBar, PickBox } from "@/components/ui/bulk";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { fieldClass } from "@/components/ui/field";
import { Badge, EmptyState } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { ViewToggle, type ViewMode } from "@/components/ui/view-toggle";
import type { Hours, HubLang, Localized } from "@/lib/data/types";
import { BULK_FIELDS, forms, type FieldDef, type FormId, type FormValue, type FormValues, type OptionKey } from "@/lib/hub/forms";
import { formatShortDay, weekdayShort } from "@/lib/hub/format";
import type { HubStrings } from "@/lib/i18n/hub";
import { houseToday } from "@/lib/web/booking";
import { oneText } from "@/lib/web/localized";
import { hoursRange } from "@/lib/time";
import { cn } from "@/lib/utils";
import { FieldInput, isWide, type Choice } from "./field-input";
import { RepeatFields, type Repeat } from "./repeat-fields";
import { fitsCell, SheetCell } from "./sheet-cell";

export interface RecordColumn { key: string; label: string; className?: string; /** En tarjetas sale sin su nombre y a todo lo ancho. */ bare?: true; /** Campo del formulario que se cambia aquí mismo, sin abrir la ficha. */ field?: string }
export interface RecordFilter { key: string; label: string; all: string; options: Choice[]; /** Campo del formulario que se llena con lo filtrado al agregar. */ field?: string }
export interface RecordRow {
  id: string; title: string; /** Segunda línea junto al nombre. */ subtitle?: string;
  /** Un dato por columna de la tabla. */
  cells?: Record<string, React.ReactNode>;
  /** Texto que también encuentra el buscador. */
  find?: string[]; /** Valor de cada filtro. */ filters?: Record<string, string | string[]>;
  values: FormValues; swatch?: string;
  /** Valor para ordenar por cada columna. El nombre siempre se puede ordenar. */
  sort?: Record<string, string | number | undefined>;
  /** Va al grupo plegado de abajo, como los eventos que ya pasaron. */
  old?: boolean;
  /** Campos que esta persona no puede ver en este registro. */
  hide?: string[];
  /** Si tiene, el nombre abre esa dirección y la edición queda en las acciones. */
  href?: string;
  /** Página propia del registro: el nombre y "Editar" llevan ahí. */
  to?: string;
  /** Viene de otra herramienta: se ve, pero no se cambia aquí. */
  locked?: boolean;
}
interface Props {
  form: FormId; rows: RecordRow[]; columns: RecordColumn[]; filters?: RecordFilter[]; /** Vista al entrar. */ view?: ViewMode; choices?: Partial<Record<OptionKey, Choice[]>>; can: { create: boolean; edit: boolean; delete: boolean };
  /** Listas que esta persona puede ampliar desde el mismo menú. */
  addable?: OptionKey[]; /** Agrega "Duplicar": copia todo menos estos campos. */ duplicate?: string[]; /** Al crear, deja repetir el evento en varias fechas. */ repeat?: { canWeek: boolean }; /** Nombre del grupo plegado. */ oldLabel?: string; /** Página para crear, en lugar de la ventana. */ newHref?: string;
  newLabel: string; defaults?: FormValues; hideForNew?: string[]; /** Registro que se abre al entrar, por ejemplo desde un aviso. */ openId?: string;
  /** Categorías que piden los datos de talento. */
  talentCategories?: string[]; bankOnOpen?: boolean; notice?: string; lang: HubLang; t: HubStrings;
}
const isRow = (x: RecordRow | "new" | { copy: FormValues }): x is RecordRow => x !== "new" && "id" in x;
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Buscador, filtros, tabla o tarjetas, y ventanas para agregar, cambiar o borrar. La búsqueda y los filtros viven en la dirección. */
export function RecordManager(props: Props) {
  const { rows, columns, filters = [], can, newLabel, newHref, defaults, t } = props;
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [chosen, setChosen] = useState<Record<string, string>>(() => Object.fromEntries(filters.flatMap((f) => { const v = params.get(f.key); return v && f.options.some((o) => o.value === v) ? [[f.key, v]] : []; })));
  const [view, setView] = useState<ViewMode>(params.get("view") === "cards" ? "cards" : params.get("view") === "table" ? "table" : (props.view ?? "table"));
  const [open, setOpen] = useState<RecordRow | "new" | { copy: FormValues } | null>(() => rows.find((r) => r.id === props.openId) ?? null);
  const [removing, setRemoving] = useState<RecordRow | null>(null);
  const [picked, setPicked] = useState<string[]>([]), [many, setMany] = useState<"remove" | "change" | null>(null);
  const [order, setOrder] = useState<{ key: string; down: boolean } | null>(null);
  const [unfolded, setUnfolded] = useState(false);
  const [busy, start] = useTransition();

  const address = (key: string, value: string) => {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value); else next.delete(key);
    window.history.replaceState(null, "", `${window.location.pathname}${next.size ? `?${next}` : ""}`);
  };
  const choose = (key: string, value: string) => { setChosen((old) => ({ ...old, [key]: value })); address(key, value); };
  const words = plain(query.trim());
  const shown = rows.filter((r) => filters.every((f) => !chosen[f.key] || [r.filters?.[f.key]].flat().includes(chosen[f.key])) && plain([r.title, r.subtitle ?? "", ...(r.find ?? [])].join(" ")).includes(words));
  const lookup = new Intl.Collator(props.lang, { numeric: true, sensitivity: "base" });
  const ordered = (list: RecordRow[]) => {
    if (!order) return list;
    const of = (r: RecordRow) => (order.key === "name" ? r.title : r.sort?.[order.key]);
    // Lo vacío queda siempre al final.
    return list.toSorted((a, b) => { const x = of(a) ?? "", y = of(b) ?? ""; if (x === "" || y === "") return Number(x === "") - Number(y === ""); return (typeof x === "number" && typeof y === "number" ? x - y : lookup.compare(String(x), String(y))) * (order.down ? -1 : 1); });
  };
  const sorter = (key: string) => ({ onSort: () => setOrder((o) => (o?.key !== key ? { key, down: false } : o.down ? null : { key, down: true })), sorted: order?.key === key ? (order.down ? ("descending" as const) : ("ascending" as const)) : undefined });
  const defs = forms[props.form] as FieldDef[];
  const cellDef = (c: RecordColumn, r: RecordRow) => { const d = can.edit && !r.locked && c.field ? defs.find((x) => x.key === c.field) : undefined; return fitsCell(d) ? d : undefined; };
  const wide = columns.some((c) => c.field);
  const now = ordered(shown.filter((r) => !r.old)), old = ordered(shown.filter((r) => r.old));
  const preset = Object.fromEntries(filters.flatMap((f) => (f.field && chosen[f.key] ? [[f.field, chosen[f.key]]] : [])));
  const remove = (row: RecordRow) => start(async () => {
    try { const r = await deleteRecordAction(props.form, row.id); toast(r.ok ? t.records.removed : t.records[("reason" in r && r.reason) || "failed"], !r.ok); } catch { toast(t.records.failed, true); }
    setRemoving(null);
  });

  // Si la búsqueda solo encuentra algo en lo plegado, se abre.
  const showOld = unfolded || (!!words && !now.length);
  const bulkDefs = can.edit ? defs.filter((d) => BULK_FIELDS[props.form]?.includes(d.key) && (d.type === "check" || props.choices?.[d.from!]?.length)) : [];
  const canPick = can.delete || bulkDefs.length > 0;
  // Solo cuenta lo que está a la vista: un filtro nunca deja algo elegido sin que se note.
  const pickable = canPick ? [...now, ...(showOld ? old : [])].filter((r) => !r.locked) : [], sel = pickable.filter((r) => picked.includes(r.id));
  const pick = (r: RecordRow, className?: string) => canPick && !r.locked && <PickBox className={className} checked={picked.includes(r.id)} label={`${t.records.bulk.pick}: ${r.title}`} onChange={() => setPicked((p) => (p.includes(r.id) ? p.filter((x) => x !== r.id) : [...p, r.id]))} />;
  const removeMany = () => start(async () => {
    try {
      const { removed, kept } = await deleteRecordsAction(props.form, sel.map((r) => r.id)), names = sel.filter((r) => kept.includes(r.id)).map((r) => r.title);
      toast([`${t.records.bulk.removed} ${removed.length}.`, names.length && `${t.records.bulk.kept} ${names.join(", ")}.`].filter(Boolean).join(" "), names.length > 0);
      setPicked(kept);
    } catch { toast(t.records.failed, true); }
    setMany(null);
  });

  const canCopy = can.create && !!props.duplicate;
  const editable = can.edit || can.delete || canCopy;
  const addNew = (outline?: boolean) => newHref ? <Button asChild variant={outline ? "outline" : "default"} className={outline ? undefined : "max-sm:flex-1 sm:ml-auto"}><Link href={newHref}><Plus aria-hidden />{newLabel}</Link></Button> : <Button variant={outline ? "outline" : "default"} className={outline ? undefined : "max-sm:flex-1 sm:ml-auto"} onClick={() => setOpen("new")}><Plus aria-hidden />{newLabel}</Button>;
  const actions = (r: RecordRow) => editable && !r.locked && (
    <div className="flex justify-end gap-0.5">
      {can.edit && !r.to && <Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label={`${t.records.edit}: ${r.title}`} title={t.records.edit} onClick={() => setOpen(r)}><Pencil aria-hidden /></Button>}
      {canCopy && <Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label={`${t.records.duplicate}: ${r.title}`} title={t.records.duplicate} onClick={() => setOpen({ copy: Object.fromEntries(Object.entries(r.values).filter(([k]) => !props.duplicate!.includes(k))) })}><CopyPlus aria-hidden /></Button>}
      {can.delete && <Button variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-destructive" aria-label={`${t.records.remove}: ${r.title}`} title={t.records.remove} onClick={() => setRemoving(r)}><Trash2 aria-hidden /></Button>}
    </div>
  );
  const name = (r: RecordRow, cover?: boolean) => {
    const className = cn("text-left font-medium break-words underline-offset-4 hover:underline", cover && "after:absolute after:inset-0 after:rounded-xl");
    if (r.to) return <Link href={r.to} className={className}>{r.title}</Link>;
    return r.href ? <a href={r.href} target="_blank" rel="noopener noreferrer" className={className}>{r.title}</a> : <button type="button" className={className} onClick={() => setOpen(r)}>{r.title}</button>;
  };
  const dot = (r: RecordRow) => r.swatch && <span aria-hidden className="size-3 shrink-0 rounded-full ring-1 ring-foreground/20" style={{ background: `var(--color-${r.swatch})` }} />;

  const cell = (c: RecordColumn, r: RecordRow) => { const def = cellDef(c, r); return def ? <SheetCell form={props.form} id={r.id} title={r.title} def={def} value={r.values[def.key]} choices={def.from && props.choices?.[def.from]} label={c.label} t={t}>{r.cells?.[c.key]}</SheetCell> : r.cells?.[c.key]; };
  const list = (list: RecordRow[]) => (view === "table" ? (
        <Table label={newLabel} head={[{ label: t.columns.name, ...sorter("name"), className: wide ? "md:sticky md:left-0 md:z-10 md:bg-card" : undefined }, ...columns.map((c) => ({ ...c, ...(rows.some((r) => r.sort && c.key in r.sort) && sorter(c.key)) })), ...(editable ? [{ label: t.shell.actions, className: "text-right" }] : [])]}>
          {list.map((r) => (
            <Row key={r.id} className={cn(wide && "max-md:grid max-md:grid-cols-2 max-md:gap-x-3")}>
              <Cell className={cn("md:min-w-48", wide && "max-md:col-span-2 md:sticky md:left-0 md:z-10 md:max-w-64 md:bg-card")}><div className="flex items-center gap-2.5">{pick(r, "-ml-2.5 lg:-ml-1.5")}{dot(r)}<div className="min-w-0">{name(r)}{r.subtitle && <p className="text-xs break-words text-muted-foreground">{r.subtitle}</p>}</div></div></Cell>
              {columns.map((c) => <Cell key={c.key} label={c.label} className={cn(c.className, wide && "max-md:min-w-0 max-md:[&>span:first-child]:block")}>{cell(c, r)}</Cell>)}
              {editable && <Cell className={cn(canCopy ? "md:w-32" : "md:w-24", wide && "max-md:col-span-2")}>{actions(r)}</Cell>}
            </Row>
          ))}
        </Table>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((r) => (
            <li key={r.id} className="group relative flex flex-col rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-shadow hover:shadow-md hover:ring-primary/50">
              <div className="flex items-start gap-3">
                {pick(r, "-mt-2.5 -ml-2.5 -mr-3 lg:-mt-1 lg:-ml-1.5 lg:-mr-2")}
                {r.href ? <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground"><Link2 aria-hidden className="size-4" /></span> : r.swatch && <span className="flex h-6 items-center">{dot(r)}</span>}
                <div className="min-w-0 flex-1">{name(r, true)}{r.href && <ExternalLink aria-hidden className="ml-1.5 inline size-3.5 text-muted-foreground" />}{r.subtitle && <p className="text-sm break-words text-muted-foreground">{r.subtitle}</p>}</div>
                <div className="relative z-10 -mt-1.5 -mr-2 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">{actions(r)}</div>
              </div>
              <dl className="mt-2 flex flex-1 flex-col gap-0.5 text-sm">{columns.map((c) => { const v = r.cells?.[c.key], live = cellDef(c, r)?.type === "check"; if (c.bare) return v && <div key={c.key} className="flex flex-1 flex-col"><dt className="sr-only">{c.label}</dt><dd className="relative z-10 flex-1">{v}</dd></div>; return (live || (v !== undefined && v !== null && v !== "")) && <div key={c.key} className="flex gap-2"><dt className="shrink-0 text-muted-foreground">{c.label}:</dt><dd className="relative z-10 min-w-0 break-words">{live ? cell(c, r) : v}</dd></div>; })}</dl>
            </li>
          ))}
        </ul>
      ));
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <label className="relative w-full sm:w-72"><span className="sr-only">{t.records.search}</span><Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); address("q", e.target.value); }} placeholder={t.records.search} className={`${fieldClass} pl-9`} /></label>
        {filters.map((f) => <label key={f.key} className="min-w-0 flex-1 basis-40 sm:max-w-56"><span className="sr-only">{f.label}</span>
          <select value={chosen[f.key] ?? ""} onChange={(e) => choose(f.key, e.target.value)} className={fieldClass}><option value="">{f.label}: {f.all.toLowerCase()}</option>{f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label>)}
        <ViewToggle value={view} labels={t.shell} onChange={(v) => { setView(v); address("view", v); }} />
        {can.create && addNew()}
      </div>
      <p role="status" className="sr-only">{shown.length} {shown.length === 1 ? t.shell.one : t.shell.count}</p>
      {!shown.length ? <EmptyState icon={Inbox} title={rows.length ? t.records.noMatch : t.records.empty}>{!rows.length && can.create && addNew(true)}</EmptyState> : now.length > 0 && list(now)}
      {old.length > 0 && <section className="mt-6">
        <button type="button" aria-expanded={showOld} onClick={() => setUnfolded(!showOld)} className="mb-3 flex min-h-11 items-center gap-2 rounded-lg px-2 font-medium hover:bg-muted"><ChevronRight aria-hidden className={cn("size-4 transition-transform", showOld && "rotate-90")} />{props.oldLabel} <Badge>{old.length}</Badge></button>
        {showOld && list(old)}
      </section>}
      {sel.length > 0 && <BulkBar count={sel.length} total={pickable.length} t={t.records.bulk} onAll={() => setPicked(pickable.map((r) => r.id))} onClear={() => setPicked([])}>
        {bulkDefs.length > 0 && <Button variant="outline" onClick={() => setMany("change")}><Pencil aria-hidden />{t.records.bulk.change}</Button>}
        {can.delete && <Button variant="destructive" onClick={() => setMany("remove")}><Trash2 aria-hidden />{t.records.remove}</Button>}
      </BulkBar>}
      {many === "change" && <BulkChange form={props.form} ids={sel.map((r) => r.id)} defs={bulkDefs} choices={props.choices} lang={props.lang} t={t} onClose={(done) => { setMany(null); if (done) setPicked([]); }} />}
      <Confirm open={many === "remove"} busy={busy} onClose={() => setMany(null)} onConfirm={removeMany} title={`${t.records.bulk.confirm} (${sel.length})`} text={`${sel.slice(0, 8).map((r) => r.title).join(", ")}${sel.length > 8 ? "…" : ""}. ${t.records.confirmText}`} action={t.records.remove} cancel={t.records.cancel} />
      {open && <RecordDialog key={isRow(open) ? open.id : "new"} {...props} defaults={open !== "new" && "copy" in open ? open.copy : { ...defaults, ...preset }} row={isRow(open) ? open : undefined} onClose={(done) => { setOpen(null); if (done) toast(done); }} />}
      <Confirm open={!!removing} busy={busy} onClose={() => setRemoving(null)} onConfirm={() => removing && remove(removing)} title={`${t.records.remove}: ${removing?.title ?? ""}`} text={`${t.records.confirmRemove} ${t.records.confirmText}`} action={t.records.remove} cancel={t.records.cancel} />
    </div>
  );
}

/** El mismo dato para todos los elegidos. */
function BulkChange({ form, ids, defs, choices, lang, t, onClose }: Pick<Props, "form" | "choices" | "lang" | "t"> & { ids: string[]; defs: FieldDef[]; onClose: (done?: boolean) => void }) {
  const b = t.records.bulk, [key, setKey] = useState(defs[0].key), def = defs.find((d) => d.key === key)!;
  const [value, setValue] = useState<FormValue>(), [touched, setTouched] = useState(false), [busy, start] = useTransition();
  const put = (v: FormValue) => { setValue(v); setTouched(true); };
  const save = () => start(async () => {
    try { const r = await changeRecordsAction(form, ids, key, value); if (!r.ok) return toast(t.records.invalid, true); toast(`${b.changed} ${r.changed}.`); onClose(true); } catch { toast(t.records.failed, true); }
  });
  return (
    <Dialog open onOpenChange={() => onClose()} title={`${b.change} (${ids.length})`} closeLabel={t.records.close}>
      <div className="flex flex-col gap-4">
        {defs.length > 1 && <label className="block text-sm font-medium">{b.field}<select value={key} onChange={(e) => { setKey(e.target.value); setValue(undefined); setTouched(false); }} className={`mt-1 ${fieldClass}`}>{defs.map((d) => <option key={d.key} value={d.key}>{t.fields[d.key as keyof HubStrings["fields"]]}</option>)}</select></label>}
        {def.type === "check" ? <fieldset><legend className="mb-1 text-sm font-medium">{defs.length > 1 ? b.value : t.fields[key as keyof HubStrings["fields"]]}</legend><div className="flex gap-2">{[true, false].map((v) => <Button key={String(v)} type="button" variant={touched && value === v ? "default" : "outline"} aria-pressed={touched && value === v} onClick={() => put(v)}>{v ? t.records.yes : t.records.no}</Button>)}</div></fieldset>
          : <FieldInput def={def} value={value} onChange={put} choices={choices?.[def.from!]} hubLang={lang} t={t} />}
      </div>
      <DialogFooter><Button type="button" variant="outline" onClick={() => onClose()}>{t.records.cancel}</Button><Button type="button" disabled={busy || !touched || (!!def.required && !value)} onClick={save}>{b.apply}</Button></DialogFooter>
    </Dialog>
  );
}

function RecordDialog({ form, row, choices, addable, can, newLabel, defaults, hideForNew, repeat, talentCategories, bankOnOpen, notice, lang, t, onClose }: Props & { row?: RecordRow; onClose: (message?: string) => void }) {
  const editable = row ? can.edit && !row.locked : can.create;
  const [saved, setSaved] = useState<FormValues>(row?.values ?? defaults ?? {});
  const [values, setValues] = useState(saved);
  const [errors, setErrors] = useState<string[]>([]);
  const [problem, setProblem] = useState("");
  const [asking, setAsking] = useState<"leave" | "remove" | null>(null);
  const [pending, start] = useTransition();
  const [plan, setPlan] = useState<Repeat | null>(null);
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
  const dirty = !!plan || JSON.stringify(values) !== JSON.stringify(saved);
  const fail = (r: { errors?: string[]; reason?: "gone" | "in_use" }) => { setErrors(r.errors ?? []); setProblem(r.reason ? t.records[r.reason] : t.records.fix); requestAnimationFrame(() => body.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus()); };
  const run = (work: () => Promise<{ ok: boolean; errors?: string[]; reason?: "gone" | "in_use" }>, done: string) => start(async () => {
    setProblem(""); setErrors([]);
    try { const r = await work(); if (r.ok) onClose(done); else fail(r); } catch { setProblem(t.records.failed); }
  });
  const repeatAll = (p: Repeat) => start(async () => {
    setProblem(""); setErrors([]);
    const w = t.agenda.repeat;
    try {
      const r = await repeatEventAction(values, { ...p, inWeek: p.inWeek && !!repeat?.canWeek });
      if (!r.ok) return fail(r);
      onClose([`${w.created} ${r.created}.`, r.existing && `${w.existing} ${r.existing}.`, r.placed && `${w.placed} ${r.placed}.`, r.full.length && `${w.full} ${r.full.map((d) => formatShortDay(d, lang)).join(", ")}.`].filter(Boolean).join(" "));
    } catch { setProblem(t.records.failed); }
  });

  return (
    <Dialog open onOpenChange={() => (editable && dirty ? setAsking("leave") : onClose())} title={row ? row.title : newLabel} description={editable && bank === "ready" ? t.shell.formNote : undefined} closeLabel={t.records.close} wide>
      {notice && bank !== "failed" && editable && !hide.includes("clabe") && <p className="mb-4 rounded-lg bg-arena p-3 text-sm font-medium text-noche">{notice}</p>}
      {bank === "loading" && <p className="text-muted-foreground">{t.records.loading}</p>}
      {bank === "failed" && <p role="alert" className="text-destructive">{t.records.loadFailed}</p>}
      {bank === "ready" && (editable ? (
        <form ref={body} noValidate onSubmit={(e) => { e.preventDefault(); if (plan) return repeatAll(plan); run(() => saveRecordAction(form, row?.id ?? null, values), t.records.saved); }}>
          {repeat && !row && <div className="mb-4 rounded-lg border p-4">
            <label className="flex min-h-11 items-center gap-3 font-medium"><input type="checkbox" checked={!!plan} onChange={(e) => setPlan(e.target.checked ? { days: [], from: (values.date as string) || houseToday(), to: "", inWeek: repeat.canWeek } : null)} className="size-5 accent-primary" />{t.agenda.repeat.label}</label>
            {plan && <RepeatFields value={plan} onChange={setPlan} canWeek={repeat.canWeek} error={errors.includes("repeat")} lang={lang} t={t} />}
          </div>}
          <div className="grid gap-4 sm:grid-cols-2">
            {defs.filter((d) => !plan || d.key !== "date").map((d) => <div key={d.key} className={isWide(d) ? "sm:col-span-2" : undefined}>
              <FieldInput def={d} value={values[d.key]} onChange={(v) => setValues((old) => ({ ...old, [d.key]: v }))} choices={d.from && choices?.[d.from]} addable={!!d.from && addable?.includes(d.from)} error={errors.includes(d.key)} hubLang={lang} t={t} /></div>)}
          </div>
          {problem && <p role="alert" className="mt-4 font-medium text-destructive">{problem}</p>}
          {asking ? (
            <div role="alert" className="mt-5 rounded-lg bg-secondary p-4"><p className="font-semibold">{asking === "remove" ? t.records.confirmRemove : t.records.dirty}</p>{asking === "remove" && <p>{t.records.confirmText}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                {asking === "remove" ? <><Button type="button" disabled={pending} onClick={() => { setAsking(null); run(() => deleteRecordAction(form, row!.id), t.records.removed); }}>{t.records.remove}</Button><Button type="button" variant="ghost" onClick={() => setAsking(null)}>{t.records.cancel}</Button></>
                  : <><Button type="button" onClick={() => setAsking(null)}>{t.records.stay}</Button><Button type="button" variant="ghost" onClick={() => onClose()}>{t.records.leave}</Button></>}
              </div></div>
          ) : (
            <DialogFooter>
              {row && can.delete && <Button type="button" variant="destructive" className="mr-auto" disabled={pending} onClick={() => setAsking("remove")}>{t.records.remove}</Button>}
              <Button type="button" variant="outline" onClick={() => (dirty ? setAsking("leave") : onClose())}>{t.records.cancel}</Button>
              <Button disabled={pending}>{pending ? t.records.saving : t.records.save}</Button>
            </DialogFooter>
          )}
        </form>
      ) : (
        <>
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {defs.map((d) => { const text = show(d, values[d.key], choices, lang, t); return text && <div key={d.key} className={isWide(d) ? "sm:col-span-2" : undefined}><dt className="text-sm text-muted-foreground">{t.fields[d.key as keyof HubStrings["fields"]]}</dt><dd className="break-words whitespace-pre-line">{text}</dd></div>; })}
          </dl>
          <DialogFooter><Button type="button" variant="outline" onClick={() => onClose()}>{t.records.close}</Button></DialogFooter>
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
  if (def.type === "times") return (value as Hours[]).map(hoursRange).join(", ");
  if (def.type === "tags") return (value as string[]).join(", ");
  if (def.type === "percent") return `${value}%`;
  if (def.type.startsWith("localized")) return oneText(value as Localized);
  return String(value);
}
