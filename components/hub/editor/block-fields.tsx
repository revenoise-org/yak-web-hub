"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUp, Bold, Eye, EyeOff, Heading2, Link2, List, Plus, Trash2 } from "lucide-react";
import { BulkBar, PickBox } from "@/components/ui/bulk";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { PhoneField } from "@/components/ui/phone-field";
import { TimeField } from "@/components/ui/time-field";
import type { HubLang, Localized, MediaFile, WebBlock, WebItem, WebLang } from "@/lib/data/types";
import { weekdayShort } from "@/lib/hub/format";
import type { HubStrings } from "@/lib/i18n/hub";
import { areaDrawings, type Area } from "@/client/areas";
import { BADGE_SIDES, BADGE_SIZES, badgeOf, blockDefs, HOUSE_BLOCKS, isTimeFact, WORD_GROUPS } from "@/lib/web/blocks";
import { ROOM_FEATURES, SERVICE_ICONS, serviceIcon } from "@/lib/web/house";
import { serviceIcons } from "@/components/web/icons";
import { WEEK } from "@/lib/web/table-form";
import { webStrings } from "@/lib/i18n/web";
import { brandTitle } from "@/lib/web/config";
import { NAV_PLACES } from "@/lib/web/content";
import { confirmText, editText } from "@/lib/web/edit";
import { cn } from "@/lib/utils";
import { pickText } from "@/lib/web/localized";
import { BUSINESS_TYPES, PRICE_RANGES } from "@/lib/web/business";
import { houseToday } from "@/lib/web/booking";
import { formatRich, RICH_KINDS, type RichKind } from "@/lib/web/posts";
import { MapFields } from "./map-fields";
import { MediaPicker } from "./media-picker";

export interface EditorContext { lang: WebLang; hubLang: HubLang; t: HubStrings["editor"]; media: MediaFile[]; editPage: string; addMedia: (m: MediaFile) => void; errors: string[]; /** Nombre que se suma a los títulos para buscadores. */ brand?: string }
const EMPTY: Localized = { values: {} };
/** De qué página salen las fichas de los bloques de Inicio. */
const SOURCE: Partial<Record<WebBlock["type"], string>> = { activities_preview: "activities", rooms_preview: "rooms", tours_preview: "experiences" };
/** Lo que Google alcanza a enseñar antes de cortar. */
const LIMITS: Record<string, number> = { seoTitle: 60, seoDescription: 155 };
const LONG = ["text", "footText", "cardText", "answer", "seoDescription", "payText", "roomNote", "totalNote", "noPriceText", "noRoomsText", "cookieText", "mapAlt", "cancelText", "safetyText"];
const richIcons = { h: Heading2, bold: Bold, list: List, link: Link2 } satisfies Record<RichKind, unknown>;

export function TextField({ name, label, value, saved = EMPTY, onChange, ctx: { lang, t, brand } }: { name: string; /** Si no es el nombre de siempre. */ label?: string; value: Localized; saved?: Localized; onChange: (v: Localized) => void; ctx: EditorContext }) {
  const pending = value.pending?.includes(lang), now = value.values[lang] ?? "", max = LIMITS[name];
  // Al título se le suma la marca: cuenta como va a salir.
  const length = now && name === "seoTitle" ? brandTitle(now, brand).length : now.length;
  const area = useRef<HTMLTextAreaElement>(null), rich = name === "body";
  const format = (kind: RichKind) => {
    const el = area.current;
    if (!el) return;
    const made = formatRich(now, el.selectionStart, el.selectionEnd, kind, t.rich.sample);
    onChange(editText(saved, value, lang, made.text));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(made.from, made.to); });
  };
  const props = { value: now, lang, className: `mt-1 ${fieldClass}`, onChange: (e: { target: { value: string } }) => onChange(editText(saved, value, lang, e.target.value)) };
  return (
    <div data-field={name}>
      {rich && <div role="toolbar" aria-label={t.rich.label} className="mb-2 flex flex-wrap items-center gap-1"><span className="mr-2 text-sm font-medium">{label ?? t.fields[name]}</span>
        {RICH_KINDS.map((k) => { const Icon = richIcons[k]; return <Button key={k} type="button" variant="outline" size="sm" onClick={() => format(k)}><Icon aria-hidden />{t.rich.kinds[k]}</Button>; })}</div>}
      <label className="block text-sm font-medium">{rich ? <span className="sr-only">{label ?? t.fields[name]}</span> : (label ?? t.fields[name])}{rich ? <textarea ref={area} rows={18} maxLength={12_000} {...props} className={`${fieldClass} leading-relaxed`} /> : LONG.includes(name) ? <textarea rows={3} {...props} /> : <input {...props} />}</label>
      {rich && <p className="mt-1 text-sm text-muted-foreground">{t.rich.hint}</p>}
      {max && length > 0 && <p className="mt-1 text-sm text-muted-foreground">{length}/{max} {t.letters}{length > max && `. ${t.tooLong}`}</p>}
      {lang !== "es" && value.values.es && <p lang="es" className="mt-1 text-sm break-words text-muted-foreground">{t.original}: {value.values.es}</p>}
      {pending && <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm"><span className="rounded-md bg-arena px-2 py-0.5 font-medium text-noche">{t.needsTranslation}</span>
        {value.values[lang] && <button type="button" className="min-h-11 font-medium underline underline-offset-4 lg:min-h-8" onClick={() => onChange(confirmText(value, lang))}>{t.translationOk}</button>}</p>}
    </div>
  );
}

export function PlainField({ label, value, field, invalid, onChange, t, ...props }: { label: string; value: string | number; invalid: boolean; onChange: (v: string) => void; t: HubStrings["editor"]; field?: string } & Pick<React.ComponentProps<"input">, "type" | "min" | "max" | "inputMode" | "step">) {
  return <label data-field={field} className="block text-sm font-medium">{label}{props.type === "time" ? <TimeField value={String(value)} aria-invalid={invalid || undefined} onChange={onChange} className={`mt-1 ${fieldClass}`} />
    : <input {...props} value={value} aria-invalid={invalid || undefined} onChange={(e) => onChange(e.target.value)} className={`mt-1 ${fieldClass}`} />}
    {invalid && <span role="alert" className="mt-1 block text-destructive">{t.invalidField}</span>}</label>;
}

/** Subir, bajar y mostrar u ocultar. Se usa igual en bloques y en fichas. */
export function RowButtons({ name, visible, onMove, onVisible, onRemove, t }: { name: string; visible?: boolean; onMove?: (by: -1 | 1) => void; onVisible?: () => void; onRemove?: () => void; t: HubStrings["editor"] }) {
  const button = (label: string, icon: React.ReactNode, onClick: () => void) => <Button type="button" variant="ghost" size="icon" aria-label={`${label}: ${name}`} title={label} onClick={onClick}>{icon}</Button>;
  return (
    <div className="flex shrink-0">
      {onMove && button(t.up, <ArrowUp aria-hidden />, () => onMove(-1))}
      {onMove && button(t.down, <ArrowDown aria-hidden />, () => onMove(1))}
      {onVisible && button(visible ? t.hide : t.show, visible ? <Eye aria-hidden /> : <EyeOff aria-hidden />, onVisible)}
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

/** Opciones de las que se elige una o varias. */
export function Chips<T extends string>({ label, options, on, onPick }: { label: string; options: readonly { id: T; name: string }[]; on: (id: T) => boolean; onPick: (id: T) => void }) {
  return <fieldset><legend className="mb-1 text-sm font-medium">{label}</legend><div className="flex flex-wrap gap-1">
    {options.map(({ id, name }) => <button key={id} type="button" aria-pressed={on(id)} onClick={() => onPick(id)} className={chip}>{name}</button>)}</div></fieldset>;
}
const toggle = <T,>(list: readonly T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

/** Qué submarca lleva la sección, de qué lado del título y de qué tamaño. */
function BadgeFields({ block, onChange, t }: { block: WebBlock; onChange: (b: WebBlock) => void; t: HubStrings["editor"] }) {
  const now = badgeOf(block), b = t.badge;
  const set = (change: Partial<NonNullable<WebBlock["badge"]>>) => onChange({ ...block, badge: { area: now?.area ?? "", side: now?.side ?? "left", size: now?.size ?? "m", ...change } });
  return (
    <div className="flex flex-col gap-3 rounded-lg border p-3">
      <Chips<Area | ""> label={b.label} options={[{ id: "", name: b.none }, ...(Object.keys(areaDrawings) as Area[]).map((id) => ({ id, name: id }))]} on={(id) => (now?.area ?? "") === id} onPick={(area) => set({ area })} />
      {now && <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Chips label={b.side} options={BADGE_SIDES.map((id) => ({ id, name: b.sides[id] }))} on={(id) => now.side === id} onPick={(side) => set({ side })} />
        <Chips label={b.size} options={BADGE_SIZES.map((id) => ({ id, name: b.sizes[id] }))} on={(id) => now.size === id} onPick={(size) => set({ size })} /></div>}
    </div>
  );
}

const chip = "min-h-11 rounded-lg border border-input px-3 text-sm aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground lg:min-h-9";

/** Hasta 8 fotos además de la principal. */
function MorePhotos({ item, onChange, ctx }: { item: WebItem; onChange: (i: WebItem) => void; ctx: EditorContext }) {
  const { t } = ctx, more = item.mediaIds ?? [];
  const setMore = (ids: string[]) => onChange({ ...item, mediaIds: [...new Set(ids)] });
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium">{t.otherPhotos}</p>
      {more.map((id, i) => <MediaPicker key={id} kind="image" label={`${i + 2}`} value={id} media={ctx.media} onAdd={ctx.addMedia} t={t} onChange={(next) => setMore(next ? more.map((x) => (x === id ? next : x)) : more.filter((x) => x !== id))} />)}
      {more.length < 8 && <MediaPicker key={`new-${more.length}`} kind="image" label={t.addPhoto} hint={false} media={ctx.media} onAdd={ctx.addMedia} t={t} onChange={(id) => id && setMore([...more, id])} />}
    </div>
  );
}

function RoomFields({ item, onChange, ctx }: { item: WebItem; onChange: (i: WebItem) => void; ctx: EditorContext }) {
  const { t, hubLang } = ctx;
  const features = item.features ?? [], kind = item.roomKind ?? "private";
  const names = webStrings[hubLang].rooms.features;
  return (
    <>
      <Chips label={t.roomKind} options={(["private", "shared"] as const).map((id) => ({ id, name: t.roomKinds[id] }))} on={(k) => kind === k} onPick={(k) => onChange({ ...item, roomKind: k })} />
      <Chips label={t.features} options={ROOM_FEATURES.map((id) => ({ id, name: names[id] }))} on={(f) => features.includes(f)} onPick={(f) => onChange({ ...item, features: toggle(features, f) })} />
      <MorePhotos item={item} onChange={onChange} ctx={ctx} />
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
      {def.texts.map((k) => <TextField key={k} name={k} label={def.post ? { name: t.fields.title, text: t.post.summary }[k] : undefined} value={item.texts[k] ?? EMPTY} saved={saved?.texts[k]} ctx={ctx} onChange={(v) => onChange({ ...item, texts: { ...item.texts, [k]: v } })} />)}
      {def.icon && <IconField item={item} onChange={onChange} t={t} />}
      {def.plain?.map((k) => <PlainField key={k} field={k} t={t} label={t.fields[k]} {...(k === "people" && { type: "number", min: 1, max: 50 })} {...(k === "date" && { type: "date" })} value={item.plain[k] ?? ""} invalid={bad(k)} onChange={(v) => onChange({ ...item, plain: { ...item.plain, [k]: v } })} />)}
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
      {def.post && <><MorePhotos item={item} onChange={onChange} ctx={ctx} />
        <div><PlainField t={t} field="slug" label={t.post.slug} value={item.plain.slug ?? ""} invalid={false} onChange={(v) => onChange({ ...item, plain: { ...item.plain, slug: v } })} /><p className="mt-1 text-sm text-muted-foreground">{t.post.slugHint}</p></div></>}
      {def.room && <RoomFields item={item} onChange={onChange} ctx={ctx} />}
      {def.seo && <details className="border-t pt-2"><summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium">{t.seo}</summary><p className="mb-3 text-sm text-muted-foreground">{def.post ? t.post.seo : t.roomSeo}</p>
        <div className="flex flex-col gap-4">{["seoTitle", "seoDescription"].map((k) => <TextField key={k} name={k} value={item.texts[k] ?? EMPTY} saved={saved?.texts[k]} ctx={ctx} onChange={(v) => onChange({ ...item, texts: { ...item.texts, [k]: v } })} />)}</div></details>}
    </div>
  );
}

/** El dibujo de un servicio. */
function IconField({ item, onChange, t }: { item: WebItem; onChange: (i: WebItem) => void; t: HubStrings["editor"] }) {
  const now = serviceIcon(item.plain.icon);
  return <fieldset><legend className="mb-1 text-sm font-medium">{t.icon}</legend><div className="flex flex-wrap gap-1">
    {SERVICE_ICONS.map((id) => { const Icon = serviceIcons[id]; return <button key={id} type="button" aria-pressed={now === id} aria-label={t.icons[id]} title={t.icons[id]} onClick={() => onChange({ ...item, plain: { ...item.plain, icon: id } })} className={cn(chip, "grid w-11 place-items-center px-0 lg:w-9")}><Icon aria-hidden className="size-5" /></button>; })}</div></fieldset>;
}

/** Encender el formulario de mesa y elegir sus días. Los horarios y el máximo son datos del bloque. */
function TableFields({ block, onChange, ctx: { t, hubLang } }: { block: WebBlock; onChange: (b: WebBlock) => void; ctx: EditorContext }) {
  const days = block.features?.length ? block.features : WEEK.map(String);
  return (
    <>
      <label className="flex min-h-11 items-start gap-3 text-sm"><input type="checkbox" checked={!block.off} onChange={(e) => onChange({ ...block, off: e.target.checked ? undefined : true })} className="mt-0.5 size-5 shrink-0 accent-primary" />
        <span><span className="font-medium">{t.tables.on}</span><span className="block text-muted-foreground">{t.tables.off}</span></span></label>
      {/* Siempre queda al menos un día: para no recibir ninguno, se apaga. */}
      <Chips label={t.tables.days} options={WEEK.map((d) => ({ id: String(d), name: weekdayShort(d, hubLang) }))} on={(d) => days.includes(d)} onPick={(d) => { const next = toggle(days, d); if (next.length) onChange({ ...block, features: next }); }} />
    </>
  );
}

/** Descripción de cada foto de la biblioteca. */
function PhotoFields({ items, saved, onChange, ctx }: { items: WebItem[]; saved?: WebItem[]; onChange: (items: WebItem[]) => void; ctx: EditorContext }) {
  return (
    <ul className="divide-y rounded-lg border">
      {items.map((item) => {
        const file = ctx.media.find((m) => m.id === item.id);
        return file && (
          <li key={item.id} data-item={item.id} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-start sm:gap-4">
            <Image src={file.url} alt="" width={200} height={134} className="h-28 w-full shrink-0 rounded-md object-cover sm:h-24 sm:w-36" />
            <div className="min-w-0 flex-1"><TextField name="alt" value={item.texts.alt ?? EMPTY} saved={saved?.find((s) => s.id === item.id)?.texts.alt} ctx={ctx} onChange={(v) => onChange(items.map((i) => (i.id === item.id ? { ...i, texts: { ...i.texts, alt: v } } : i)))} /></div>
          </li>);
      })}
    </ul>
  );
}

/** Páginas del menú: orden, nombre y dónde salen. */
function NavFields({ items, saved, onChange, ctx }: { items: WebItem[]; saved?: WebItem[]; onChange: (items: WebItem[]) => void; ctx: EditorContext }) {
  const { t, lang, hubLang } = ctx;
  const set = (next: WebItem) => onChange(items.map((i) => (i.id === next.id ? next : i)));
  return (
    <fieldset>
      <legend className="font-heading text-lg font-bold">{t.nav.title}</legend>
      <p className="mb-3 text-sm text-muted-foreground">{t.nav.hint}</p>
      <ul className="divide-y rounded-lg border">
        {items.map((item, i) => {
          const name = pickText(item.texts.name, hubLang) || item.id;
          return (
            <li key={item.id} className="flex flex-wrap items-end gap-x-4 gap-y-3 p-3">
              <div className="min-w-0 flex-1 basis-48"><TextField name="name" value={item.texts.name ?? EMPTY} saved={saved?.find((s) => s.id === item.id)?.texts.name} ctx={ctx} onChange={(v) => set({ ...item, texts: { ...item.texts, name: v } })} /></div>
              <div role="group" aria-label={`${t.nav.where}: ${name}`} className="flex gap-1">{NAV_PLACES.map((place) => <button key={place} type="button" aria-pressed={!!item.features?.includes(place)} onClick={() => set({ ...item, features: toggle(item.features ?? [], place) })} className={chip}>{t.nav.places[place]}</button>)}</div>
              <RowButtons t={t} name={name} onMove={(by) => onChange(moveBy(items, i, by))} />
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}

export function BlockFields({ block, saved, onChange, ctx, data, only }: { /** Solo estos datos, cuando un bloque se reparte en varias pestañas. */ only?: readonly string[]; /** Solo los datos, sin títulos ni adornos: así se usa en Configuración de la web. */ data?: boolean; block: WebBlock; saved?: WebBlock; onChange: (b: WebBlock) => void; ctx: EditorContext }) {
  const { t, lang, hubLang } = ctx;
  const def = blockDefs[block.type];
  const house = HOUSE_BLOCKS.find((h) => h.block === block.id && h.type === block.type);
  const shows = (k: string) => !only || only.includes(k), facts = def.item?.map ? [] : (def.facts?.filter((k) => shows(k) && k !== "businessType" && k !== "priceRange") ?? []);
  const fact = (k: string, v: string) => onChange({ ...block, facts: { ...block.facts, [k]: v } });
  const items = block.items ?? [];
  const setItems = (next: WebItem[]) => onChange({ ...block, items: next });
  const [chosen, setChosen] = useState<string[]>([]), [added, setAdded] = useState<string>();
  const picked = items.filter((i) => chosen.includes(i.id)), toAll = (visible: boolean) => setItems(items.map((i) => (chosen.includes(i.id) ? { ...i, visible } : i)));
  const add = () => {
    const id = crypto.randomUUID(), fresh: WebItem = { id, visible: true, texts: {}, plain: def.item?.post ? { date: houseToday() } : {} };
    setAdded(id); setItems(def.item?.post ? [fresh, ...items] : [...items, fresh]);
  };
  const nameOf = (i: WebItem) => i.plain.author || ["name", "question", "title", "caption"].map((k) => pickText(i.texts[k], lang)).find(Boolean) || t.untitled;
  return (
    <div className="flex flex-col gap-4">
      {block.toConfirm && <ConfirmData t={t} onConfirm={() => onChange({ ...block, toConfirm: undefined })} />}
      {SOURCE[block.type] && <p className="rounded-lg bg-secondary p-3 text-sm">{t.fromPage} <Link href={`/web/editor/${SOURCE[block.type]}`} className="font-medium underline underline-offset-4">{ctx.editPage}</Link></p>}
      {!data && (house || block.type === "amenities") && <p className="rounded-lg bg-secondary p-3 text-sm">{t.fromHouse} <Link href={`/web/info/${house?.id ?? "services"}`} className="font-medium underline underline-offset-4">{t.goHouse}</Link></p>}
      {(block.type === "agenda" || block.type === "agenda_preview" || block.type === "promos") && <p className="text-sm text-muted-foreground">{t.fromAgenda}</p>}
      {!data && block.type === "engine" && <p className="rounded-lg bg-secondary p-3 text-sm">{t.moreWords} <Link href="/web/info/words" className="font-medium underline underline-offset-4">{t.goHouse}</Link></p>}
      {block.type === "site_words" && <><p className="text-sm text-muted-foreground">{t.words.hint}</p>
        {(["booking", "cookies"] as const).map((g) => <fieldset key={g} className="mb-4 flex flex-col gap-4"><legend className="mb-3 font-heading text-lg font-bold">{t.words[g]}</legend>
          {WORD_GROUPS[g].map((k) => <TextField key={k} name={k} value={block.texts[k] ?? EMPTY} saved={saved?.texts[k]} ctx={ctx} onChange={(v) => onChange({ ...block, texts: { ...block.texts, [k]: v } })} />)}</fieldset>)}</>}
      {def.look && <label className="flex min-h-11 items-start gap-3 text-sm"><input type="checkbox" role="switch" checked={!block.off} onChange={(e) => onChange({ ...block, off: e.target.checked ? undefined : true })} className="mt-0.5 size-5 shrink-0 accent-primary" />
        <span><span className="font-medium">{t.look.glow}</span><span className="block text-muted-foreground">{t.look.glowHint}</span></span></label>}
      {def.schedule && <TableFields block={block} onChange={onChange} ctx={ctx} />}
      {(!data || def.item?.nav) && def.texts.map((k) => <TextField key={k} name={k === "title" && def.item?.nav ? "footTitle" : k === "text" && def.item?.nav ? "footText" : k} value={block.texts[k] ?? EMPTY} saved={saved?.texts[k]} ctx={ctx} onChange={(v) => onChange({ ...block, texts: { ...block.texts, [k]: v } })} />)}
      {facts.length > 0 && <div className="grid gap-4 sm:grid-cols-2">{facts.map((k) => k === "phone" ? <div key={k} data-field={k}><label htmlFor={`${block.id}-phone`} className="block text-sm font-medium">{t.fields[k]}</label><PhoneField id={`${block.id}-phone`} value={block.facts?.[k] ?? ""} onChange={(v) => onChange({ ...block, facts: { ...block.facts, [k]: v } })} lang={ctx.hubLang} codeLabel={t.countryCode} className={`mt-1 ${fieldClass}`} invalid={ctx.errors.includes(`${block.id}.${k}`)} describedBy={`${block.id}-phone-error`} />
        {ctx.errors.includes(`${block.id}.${k}`) && <span id={`${block.id}-phone-error`} role="alert" className="mt-1 block text-sm font-medium text-destructive">{t.invalidField}</span>}</div> : <PlainField key={k} field={k} t={t} label={t.fields[k]} {...(k === "maxPeople" && { min: 1, max: 40, inputMode: "numeric" as const })} type={isTimeFact(k) ? "time" : k === "maxPeople" ? "number" : k === "email" ? "email" : "text"} value={block.facts?.[k] ?? ""} invalid={ctx.errors.includes(`${block.id}.${k}`)} onChange={(v) => onChange({ ...block, facts: { ...block.facts, [k]: v } })} />)}</div>}
      {block.type === "site" && shows("businessType") && <>
        <Chips label={t.fields.businessType} options={BUSINESS_TYPES.map((id) => ({ id, name: t.business.types[id] }))} on={(k) => block.facts?.businessType === k} onPick={(k) => fact("businessType", k)} />
        <Chips label={t.fields.priceRange} options={PRICE_RANGES.map((id) => ({ id, name: id }))} on={(k) => block.facts?.priceRange === k} onPick={(k) => fact("priceRange", block.facts?.priceRange === k ? "" : k)} />
        <p className="text-sm text-muted-foreground">{t.business.hint}</p></>}
      {def.item?.map && <MapFields block={block} saved={saved} onChange={onChange} ctx={ctx} />}
      {facts.includes("maxPeople") && <p className="-mt-2 text-sm text-muted-foreground">{t.tables.hint}</p>}
      {facts.includes("phone") && <p className="-mt-2 text-sm text-muted-foreground">{t.contactHint}</p>}
      {def.links?.filter(shows).map((k) => <PlainField key={k} t={t} type="url" label={k === "button" ? `${t.fields.button} (https://…)` : t.fields[k]} value={block.links[k] ?? ""} invalid={ctx.errors.includes(`${block.id}.${k}`)} onChange={(v) => onChange({ ...block, links: { ...block.links, [k]: v } })} />)}
      {!data && def.media?.map((kind) => <div key={kind} data-field={kind}><MediaPicker kind={kind} label={t.fields[kind]} value={block.media[kind]} media={ctx.media} onAdd={ctx.addMedia} onChange={(id) => onChange({ ...block, media: { ...block.media, [kind]: id } })} t={t} /></div>)}
      {!data && def.badge !== undefined && <BadgeFields block={block} onChange={onChange} t={t} />}
      {def.item?.nav && <NavFields items={items} saved={saved?.items} onChange={setItems} ctx={ctx} />}
      {def.item?.photos && <><p className="text-sm text-muted-foreground">{t.photosHint}</p><PhotoFields items={items} saved={saved?.items} onChange={setItems} ctx={ctx} /></>}
      {def.item && !def.item.nav && !def.item.photos && !def.item.map && (
        <div>
          {def.item.post && <Button type="button" className="mb-3" onClick={add}><Plus aria-hidden />{t.post.add}</Button>}
          {items.length > 0 && <ul className="divide-y rounded-lg border">
            {items.map((item, i) => {
              const bad = ctx.errors.some((e) => e.startsWith(`${block.id}.${item.id}.`));
              const buttons = <RowButtons t={t} name={nameOf(item)} visible={item.visible} onMove={def.item!.post ? undefined : (by) => setItems(moveBy(items, i, by))} onVisible={() => setItems(items.map((x) => (x.id === item.id ? { ...x, visible: !x.visible } : x)))} onRemove={() => setItems(items.filter((x) => x.id !== item.id))} />;
              return (
                <li key={item.id} data-item={item.id} className="relative flex items-start">
                  <PickBox className="mt-0.5 ml-1 lg:mt-1.5" checked={chosen.includes(item.id)} label={`${t.bulk.pick}: ${nameOf(item)}`} onChange={() => setChosen((now) => toggle(now, item.id))} />
                  <details className="min-w-0 flex-1" open={bad || item.id === added || undefined}>
                    <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-x-3 px-3 py-2 pl-1 text-sm">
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
          </ul>}
          {!def.item.post && <Button type="button" variant="outline" className="mt-3" onClick={add}><Plus aria-hidden />{t.addItem}</Button>}
          {picked.length > 0 && <BulkBar className="bottom-20" count={picked.length} total={items.length} t={t.bulk} onAll={() => setChosen(items.map((i) => i.id))} onClear={() => setChosen([])}>
            {picked.some((i) => !i.visible) && <Button type="button" variant="outline" onClick={() => toAll(true)}><Eye aria-hidden />{t.show}</Button>}
            {picked.some((i) => i.visible) && <Button type="button" variant="outline" onClick={() => toAll(false)}><EyeOff aria-hidden />{t.hide}</Button>}
            <Button type="button" variant="destructive" onClick={() => { setItems(items.filter((i) => !chosen.includes(i.id))); setChosen([]); }}><Trash2 aria-hidden />{t.removeItem}</Button>
          </BulkBar>}
        </div>
      )}
    </div>
  );
}
