"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import type { HubLang, Localized, MediaFile, WebBlock, WebItem, WebLang } from "@/lib/data/types";
import { weekdayShort } from "@/lib/hub/format";
import type { HubStrings } from "@/lib/i18n/hub";
import { blockDefs } from "@/lib/web/blocks";
import { ROOM_FEATURES } from "@/lib/web/house";
import { webStrings } from "@/lib/i18n/web";
import { confirmText, editText } from "@/lib/web/edit";
import { pickText } from "@/lib/web/localized";
import { MediaPicker } from "./media-picker";

export interface EditorContext { lang: WebLang; hubLang: HubLang; t: HubStrings["editor"]; media: MediaFile[]; editPage: string; addMedia: (m: MediaFile) => void; errors: string[] }
const EMPTY: Localized = { values: {} };
/** De qué página salen las fichas de los bloques de Inicio. */
const SOURCE: Partial<Record<WebBlock["type"], string>> = { activities_preview: "activities", rooms_preview: "rooms", tours_preview: "experiences" };
const LONG = ["text", "answer", "seoDescription"];

export function TextField({ name, value, saved = EMPTY, onChange, ctx: { lang, t } }: { name: string; value: Localized; saved?: Localized; onChange: (v: Localized) => void; ctx: EditorContext }) {
  const pending = value.pending?.includes(lang);
  const props = { value: value.values[lang] ?? "", lang, className: `mt-1 ${fieldClass}`, onChange: (e: { target: { value: string } }) => onChange(editText(saved, value, lang, e.target.value)) };
  return (
    <div data-field={name}>
      <label className="block text-sm font-medium">{t.fields[name]}{LONG.includes(name) ? <textarea rows={3} {...props} /> : <input {...props} />}</label>
      {lang !== "es" && value.values.es && <p lang="es" className="mt-1 text-sm break-words text-muted-foreground">{t.original}: {value.values.es}</p>}
      {pending && <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm"><span className="rounded-md bg-arena px-2 py-0.5 font-medium text-noche">{t.needsTranslation}</span>
        {value.values[lang] && <button type="button" className="min-h-11 font-medium underline underline-offset-4 lg:min-h-8" onClick={() => onChange(confirmText(value, lang))}>{t.translationOk}</button>}</p>}
    </div>
  );
}

function PlainField({ label, value, field, invalid, onChange, t, ...props }: { label: string; value: string | number; invalid: boolean; onChange: (v: string) => void; t: HubStrings["editor"]; field?: string } & Pick<React.ComponentProps<"input">, "type" | "min" | "inputMode" | "step">) {
  return <label data-field={field} className="block text-sm font-medium">{label}<input {...props} value={value} aria-invalid={invalid || undefined} onChange={(e) => onChange(e.target.value)} className={`mt-1 ${fieldClass}`} />
    {invalid && <span role="alert" className="mt-1 block text-destructive">{t.invalidField}</span>}</label>;
}

/** Subir, bajar y mostrar u ocultar. Se usa igual en bloques y en fichas. */
export function RowButtons({ name, visible, onMove, onVisible, onRemove, t }: { name: string; visible: boolean; onMove?: (by: -1 | 1) => void; onVisible: () => void; onRemove?: () => void; t: HubStrings["editor"] }) {
  const button = (label: string, icon: React.ReactNode, onClick: () => void) => <Button type="button" variant="ghost" size="icon" aria-label={`${label}: ${name}`} title={label} onClick={onClick}>{icon}</Button>;
  return (
    <div className="flex shrink-0">
      {onMove && button(t.up, <ArrowUp aria-hidden />, () => onMove(-1))}
      {onMove && button(t.down, <ArrowDown aria-hidden />, () => onMove(1))}
      {button(visible ? t.hide : t.show, visible ? <Eye aria-hidden /> : <EyeOff aria-hidden />, onVisible)}
      {onRemove && button(t.removeItem, <Trash2 aria-hidden />, onRemove)}
    </div>
  );
}

export function ConfirmData({ onConfirm, t }: { onConfirm: () => void; t: HubStrings["editor"] }) {
  return <p className="flex flex-wrap items-center gap-x-3 text-sm"><span className="rounded-md bg-arena px-2 py-0.5 font-medium text-noche">{t.needsConfirm}</span>
    <button type="button" onClick={onConfirm} className="min-h-11 font-medium underline underline-offset-4 lg:min-h-8">{t.confirmData}</button></p>;
}

export function moveBy<T>(list: T[], index: number, by: number): T[] {
  const to = index + by;
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  [next[index], next[to]] = [next[to], next[index]];
  return next;
}

const chip = "min-h-11 rounded-lg border border-input px-3 text-sm aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground lg:min-h-9";

function RoomFields({ item, onChange, ctx }: { item: WebItem; onChange: (i: WebItem) => void; ctx: EditorContext }) {
  const { t, hubLang } = ctx;
  const more = item.mediaIds ?? [], features = item.features ?? [], kind = item.roomKind ?? "private";
  const setMore = (ids: string[]) => onChange({ ...item, mediaIds: [...new Set(ids)] });
  const names = webStrings[hubLang].rooms.features;
  return (
    <>
      <fieldset><legend className="mb-1 text-sm font-medium">{t.roomKind}</legend><div className="flex flex-wrap gap-1">
        {(["private", "shared"] as const).map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => onChange({ ...item, roomKind: k })} className={chip}>{t.roomKinds[k]}</button>)}</div></fieldset>
      <fieldset><legend className="mb-1 text-sm font-medium">{t.features}</legend><div className="flex flex-wrap gap-1">
        {ROOM_FEATURES.map((f) => <button key={f} type="button" aria-pressed={features.includes(f)} onClick={() => onChange({ ...item, features: features.includes(f) ? features.filter((x) => x !== f) : [...features, f] })} className={chip}>{names[f]}</button>)}</div></fieldset>
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium">{t.otherPhotos}</p>
        {more.map((id, i) => <MediaPicker key={id} kind="image" label={`${i + 2}`} value={id} media={ctx.media} onAdd={ctx.addMedia} t={t} onChange={(next) => setMore(next ? more.map((x) => (x === id ? next : x)) : more.filter((x) => x !== id))} />)}
        {more.length < 8 && <MediaPicker key={`new-${more.length}`} kind="image" label={t.addPhoto} hint={false} media={ctx.media} onAdd={ctx.addMedia} t={t} onChange={(id) => id && setMore([...more, id])} />}
      </div>
    </>
  );
}

function ItemFields({ item, saved, block, onChange, ctx }: { item: WebItem; saved?: WebItem; block: WebBlock; onChange: (i: WebItem) => void; ctx: EditorContext }) {
  const { t, hubLang } = ctx;
  const def = blockDefs[block.type].item!;
  const bad = (key: string) => ctx.errors.includes(`${block.id}.${item.id}.${key}`);
  return (
    <div className="flex flex-col gap-4 px-3 pb-5">
      {item.toConfirm && <ConfirmData t={t} onConfirm={() => onChange({ ...item, toConfirm: undefined })} />}
      {item.example && <p className="text-sm">{t.exampleReview}</p>}
      {def.texts.map((k) => <TextField key={k} name={k} value={item.texts[k] ?? EMPTY} saved={saved?.texts[k]} ctx={ctx} onChange={(v) => onChange({ ...item, texts: { ...item.texts, [k]: v } })} />)}
      {def.plain?.map((k) => <PlainField key={k} field={k} t={t} label={t.fields[k]} value={item.plain[k] ?? ""} invalid={bad(k)} onChange={(v) => onChange({ ...item, plain: { ...item.plain, [k]: v } })} />)}
      {def.plain?.includes("link") && <p className="-mt-3 text-sm text-muted-foreground">{t.linkHint}</p>}
      {def.price && <div><PlainField t={t} type="number" min={0} step="any" inputMode="decimal" label={t.fields.price} value={item.price ?? ""} invalid={bad("price")} onChange={(v) => onChange({ ...item, price: v === "" ? undefined : Number(v) })} />
        {def.schedule && <p className="mt-1 text-sm text-muted-foreground">{t.free}</p>}</div>}
      {def.schedule && <p className="text-sm text-muted-foreground">{t.scheduleNote}</p>}
      {def.schedule && (
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <fieldset><legend className="mb-1 text-sm font-medium">{t.fields.days}</legend><div className="flex flex-wrap gap-1">
            {[1, 2, 3, 4, 5, 6, 7].map((d) => {
              const on = !!item.days?.includes(d);
              return <button key={d} type="button" aria-pressed={on} onClick={() => onChange({ ...item, days: on ? item.days!.filter((x) => x !== d) : [...(item.days ?? []), d].sort() })}
                className="min-h-11 min-w-11 rounded-lg border border-input px-2 text-sm aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">{weekdayShort(d, hubLang)}</button>;
            })}</div></fieldset>
          <PlainField t={t} type="time" label={t.fields.time} value={item.time ?? ""} invalid={bad("time")} onChange={(v) => onChange({ ...item, time: v || undefined })} />
        </div>
      )}
      {def.media && <div data-field="image"><MediaPicker kind="image" label={t.fields.image} value={item.mediaId} media={ctx.media} onAdd={ctx.addMedia} onChange={(id) => onChange({ ...item, mediaId: id })} t={t} /></div>}
      {def.room && <RoomFields item={item} onChange={onChange} ctx={ctx} />}
    </div>
  );
}

export function BlockFields({ block, saved, onChange, ctx }: { block: WebBlock; saved?: WebBlock; onChange: (b: WebBlock) => void; ctx: EditorContext }) {
  const { t, lang } = ctx;
  const def = blockDefs[block.type];
  const items = block.items ?? [];
  const setItems = (next: WebItem[]) => onChange({ ...block, items: next });
  const nameOf = (i: WebItem) => i.plain.author || ["name", "question", "title", "caption"].map((k) => pickText(i.texts[k], lang)).find(Boolean) || t.untitled;
  return (
    <div className="flex flex-col gap-4">
      {block.toConfirm && <ConfirmData t={t} onConfirm={() => onChange({ ...block, toConfirm: undefined })} />}
      {SOURCE[block.type] && <p className="rounded-lg bg-secondary p-3 text-sm">{t.fromPage} <Link href={`/web/editor/${SOURCE[block.type]}`} className="font-medium underline underline-offset-4">{ctx.editPage}</Link></p>}
      {block.type === "amenities" && <p className="text-sm text-muted-foreground">{t.fromCloudbeds}</p>}
      {(block.type === "agenda" || block.type === "promos") && <p className="text-sm text-muted-foreground">{t.fromAgenda}</p>}
      {def.texts.map((k) => <TextField key={k} name={k} value={block.texts[k] ?? EMPTY} saved={saved?.texts[k]} ctx={ctx} onChange={(v) => onChange({ ...block, texts: { ...block.texts, [k]: v } })} />)}
      {def.links?.map((k) => <PlainField key={k} t={t} type="url" label={k === "button" ? `${t.fields.button} (https://…)` : t.fields[k]} value={block.links[k] ?? ""} invalid={ctx.errors.includes(`${block.id}.${k}`)} onChange={(v) => onChange({ ...block, links: { ...block.links, [k]: v } })} />)}
      {def.media?.map((kind) => <div key={kind} data-field={kind}><MediaPicker kind={kind} label={t.fields[kind]} value={block.media[kind]} media={ctx.media} onAdd={ctx.addMedia} onChange={(id) => onChange({ ...block, media: { ...block.media, [kind]: id } })} t={t} /></div>)}
      {def.item && (
        <div>
          <ul className="divide-y rounded-lg border">
            {items.map((item, i) => {
              const bad = ctx.errors.some((e) => e.startsWith(`${block.id}.${item.id}.`));
              const buttons = <RowButtons t={t} name={nameOf(item)} visible={item.visible} onMove={(by) => setItems(moveBy(items, i, by))} onVisible={() => setItems(items.map((x) => (x.id === item.id ? { ...x, visible: !x.visible } : x)))} onRemove={() => setItems(items.filter((x) => x.id !== item.id))} />;
              return (
                <li key={item.id} data-item={item.id} className="relative">
                  <details open={bad || undefined}>
                    <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-x-3 px-3 py-2 text-sm">
                      <span className={`font-medium break-words ${item.visible ? "" : "text-muted-foreground line-through"}`}>{nameOf(item)}</span>
                      {!item.visible && <span className="text-sm text-muted-foreground">{t.hidden}</span>}
                      {Object.values(item.texts).some((x) => x.pending?.includes(lang)) && <span className="text-sm">{t.needsTranslation}</span>}
                      {item.toConfirm && <span className="text-sm text-muted-foreground">{t.needsConfirm}</span>}
                    </summary>
                    <div className="border-t px-1">{buttons}</div>
                    <ItemFields item={item} saved={saved?.items?.find((s) => s.id === item.id)} block={block} ctx={ctx} onChange={(next) => setItems(items.map((x) => (x.id === item.id ? next : x)))} />
                  </details>
                </li>
              );
            })}
          </ul>
          <Button type="button" variant="outline" className="mt-3" onClick={() => setItems([...items, { id: crypto.randomUUID(), visible: true, texts: {}, plain: {} }])}><Plus aria-hidden />{t.addItem}</Button>
        </div>
      )}
    </div>
  );
}
