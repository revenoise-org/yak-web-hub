"use client";

import { useState, useTransition } from "react";
import { deleteSlotsAction, slotsStatusAction } from "@/app/hub/hub-actions";
import { BulkBar } from "@/components/ui/bulk";
import { Confirm } from "@/components/ui/confirm";
import { fieldClass } from "@/components/ui/field";
import { Ban, CalendarClock, Check, CircleAlert, ListChecks, Moon, Plus, StickyNote, Sun, Sunset, Trash2, Users, type LucideIcon } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DAY_LIMIT, dayPart, DAY_PARTS, daySlots, SLOT_STATUSES, type DayPart } from "@/lib/agenda/week";
import type { SlotView, WeekView } from "@/lib/data/agenda";
import type { HubLang, Slot } from "@/lib/data/types";
import { formatMoney } from "@/lib/hub/format";
import type { HubStrings } from "@/lib/i18n/hub";
import { cn } from "@/lib/utils";
import { SlotDialog } from "./slot-dialog";
import { ShownFields } from "./week-tools";

const partIcons: Record<DayPart, LucideIcon> = { morning: Sun, afternoon: Sunset, night: Moon };
/** Lo aprobado es lo normal y no lleva señal: solo se marca lo que falta atender. */
const statusIcons: Partial<Record<Slot["status"], { Icon: LucideIcon; tone: string }>> = {
  pending: { Icon: CircleAlert, tone: "bg-arena text-noche" }, scheduled: { Icon: CalendarClock, tone: "bg-laguna text-noche" }, cancelled: { Icon: Ban, tone: "bg-muted text-muted-foreground" },
};
function Mark({ status, label }: { status: Slot["status"]; label: string }) {
  const mark = statusIcons[status];
  return mark && <span title={label} className={cn("grid size-5 shrink-0 place-items-center rounded-full md:size-3.5", mark.tone)}><mark.Icon role="img" aria-label={label} className="size-3.5 md:size-2.5" /></span>;
}

/**
 * La semana como un horario: un renglón para la mañana, otro para la tarde y otro para la noche, alineados en los 7 días.
 * Todas las fichas miden lo mismo: dos renglones para hora y nombre (tres si la pantalla es angosta), y uno por cada dato que se eligió mostrar. En celular es una lista por día.
 */
export function WeekBoard({ week, today, lang, t: all }: { week: WeekView; today: string; lang: HubLang; t: HubStrings }) {
  const t = all.agenda;
  const [open, setOpen] = useState<{ slot?: SlotView; date: string; kind: Slot["kind"] } | null>(null);
  const [seen, setSeen] = useState<SlotView | null>(null);
  const [message, setMessage] = useState("");
  const [picking, setPicking] = useState(false), [picked, setPicked] = useState<string[]>([]), [asking, setAsking] = useState(false), [busy, start] = useTransition();
  const canUse = (kind: Slot["kind"], access: string) => access === "all" || (access === "night" && kind === "night");
  const day = (date: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang === "es" ? "es-MX" : "en-US", { ...o, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
  const hasRoom = (date: string, kind: Slot["kind"]) => !picking && canUse(kind, week.can.create) && daySlots(week.slots, date, kind).length < DAY_LIMIT[kind];
  const add = (date: string, kind: Slot["kind"]) => { setMessage(""); setOpen({ date, kind }); };
  const amount = (n: number) => (n ? formatMoney(n, lang) : t.free);
  const price = (s: SlotView) => (s.guestPrice === s.externalPrice ? amount(s.guestPrice) : `${amount(s.guestPrice)} / ${amount(s.externalPrice)}`);
  const attended = (s: SlotView) => s.result && `${(s.result.guestPax ?? 0) + (s.result.externalPax ?? 0)} ${t.attended}`;
  const shows = week.shows.card, lines = (s: SlotView) => [shows.includes("talent") && s.talentName, shows.includes("price") && price(s), shows.includes("details") && s.details.join(", ")].filter((x) => !!x) as string[];
  // Solo el alto que hace falta esta semana: si ninguna ficha lleva un dato, no se le guarda lugar.
  const height = `calc(var(--head) + ${9 + 13 * Math.max(0, ...week.slots.map((s) => lines(s).length))}px)`;
  const marks = (["pending", "scheduled", "cancelled"] as const).filter((x) => shows.includes("status") && week.slots.some((s) => s.status === x));

  // Elegir varias: cada toque marca o desmarca la ficha en vez de abrirla.
  const pickable = week.slots.filter((s) => canUse(s.kind, week.can.edit) || canUse(s.kind, week.can.delete)), sel = pickable.filter((s) => picked.includes(s.id));
  const stopPicking = () => { setPicking(false); setPicked([]); };
  const run = (work: () => Promise<number>, done: string) => start(async () => {
    try { setMessage(`${done} ${await work()}.`); stopPicking(); } catch { setMessage(all.records.failed); }
    setAsking(false);
  });
  const ids = sel.map((s) => s.id);

  const card = (s: SlotView) => {
    const mine = pickable.includes(s), on = picking && picked.includes(s.id);
    const off = s.status === "cancelled", name = s.name[lang];
    return (
      <li key={s.id}>
        <button type="button" {...(picking && { "aria-pressed": on, disabled: !mine })} onClick={() => { setMessage(""); if (picking) return setPicked((p) => (p.includes(s.id) ? p.filter((x) => x !== s.id) : [...p, s.id])); if (canUse(s.kind, week.can.edit)) setOpen({ slot: s, date: s.date, kind: s.kind }); else setSeen(s); }}
          title={`${s.startTime} – ${s.endTime} ${name}`}
          className={cn("relative grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 overflow-hidden rounded-lg bg-card py-1.5 pr-3 pl-4 text-left text-sm text-card-foreground shadow-xs ring-1 ring-foreground/10 transition hover:shadow-md hover:ring-foreground/25 max-md:min-h-12 md:flex md:h-(--slot-h) md:flex-col md:items-stretch md:rounded-md md:py-1 md:pr-1.5 md:pl-2.5 md:text-[12px]", (off || (picking && !mine)) && "opacity-60", on && "ring-2 ring-primary hover:ring-primary")}>
          {on && <span aria-hidden className="absolute right-1 bottom-1 grid size-4 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-3" /></span>}
          <span aria-hidden className="absolute inset-y-0 left-0 w-1" style={{ background: s.kind === "night" ? "var(--primary)" : `var(--color-${s.color ?? "primary"})` }} />
          <span className="max-md:contents md:h-(--head) md:overflow-hidden md:leading-[14px]">
            <span className="flex items-center gap-1 max-md:order-3 md:float-right md:ml-1 md:h-[14px] md:gap-0.5">
              {shows.includes("attended") && attended(s) && <span className="flex items-center gap-0.5 text-xs text-muted-foreground tabular-nums md:text-[11px]"><Users aria-hidden className="size-3.5 md:size-2.5 md:max-xl:hidden" /><span aria-hidden>{parseInt(attended(s)!)}</span><span className="sr-only">{attended(s)}</span></span>}
              {shows.includes("notes") && s.internalNotes && <StickyNote role="img" aria-label={all.fields.internalNotes} className="size-4 text-muted-foreground md:size-3" />}
              {shows.includes("status") && <Mark status={s.status} label={t.status[s.status]} />}
            </span>
            <span className="font-bold tabular-nums max-md:order-1">{s.startTime}{shows.includes("endTime") && `–${s.endTime}`}</span>{" "}
            <span className="min-w-0 max-md:order-2"><span className={cn("font-semibold break-words", off && "line-through")}>{name}</span>{lines(s).length > 0 && <span className="block truncate text-xs text-muted-foreground md:hidden">{lines(s).join(" · ")}</span>}</span>
          </span>
          {lines(s).map((x) => <span key={x} className="truncate text-[11px] leading-[13px] text-muted-foreground max-md:hidden">{x}</span>)}
        </button>
      </li>
    );
  };

  return (
    <>
      <div className="my-2 flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-2 lg:min-h-9"><div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
        {marks.length > 0 && <ul className="flex flex-wrap gap-x-4 gap-y-1">{marks.map((x) => <li key={x} className="flex items-center gap-1.5"><span aria-hidden><Mark status={x} label={t.status[x]} /></span>{t.status[x]}</li>)}</ul>}
        <p role="status" className="font-medium text-foreground empty:hidden">{message}</p></div>
        <div className="flex flex-wrap gap-2">{week.can.manage && !picking && <ShownFields week={week} t={all} />}
        {pickable.length > 0 && <Button variant={picking ? "default" : "outline"} aria-pressed={picking} onClick={() => { setMessage(""); if (picking) stopPicking(); else setPicking(true); }}><ListChecks aria-hidden />{picking ? all.records.bulk.done : all.records.bulk.pick}</Button>}</div></div>
      <div className="relative md:overflow-x-auto md:pb-3" {...{ tabIndex: 0, role: "region", "aria-label": t.weekOf }}>
        <div className="md:grid md:min-w-[640px] md:[--head:42px] xl:[--head:28px] md:grid-cols-[2.75rem_repeat(7,minmax(0,1fr))] md:grid-rows-[auto_repeat(3,auto)] md:gap-1" style={{ "--slot-h": height } as React.CSSProperties}>
          <div aria-hidden className="hidden md:row-span-4 md:grid md:grid-rows-subgrid">
            <span />
            {DAY_PARTS.map((part) => { const Icon = partIcons[part]; return <span key={part} className="flex flex-col items-center gap-0.5 pt-2 text-muted-foreground"><Icon className="size-4" /><span className="text-[0.6875rem] leading-none">{t.parts[part]}</span></span>; })}
          </div>
          <ol className="contents">
            {week.days.map((date) => {
              const current = date === today, slots = week.slots.filter((s) => s.date === date).sort((a, b) => a.startTime.localeCompare(b.startTime) || a.order - b.order);
              const long = day(date, { weekday: "long", day: "numeric", month: "long" }), kind = (["activity", "night"] as const).find((k) => hasRoom(date, k));
              return (
                <li key={date} aria-current={current ? "date" : undefined} className="min-w-0 max-md:mb-4 md:row-span-4 md:grid md:grid-rows-subgrid">
                  <div className={cn("flex min-h-11 items-center gap-2 rounded-lg px-3 max-md:mb-1.5 md:min-h-8 md:rounded-md md:pr-1 md:pl-2", current ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground")}>
                    <h2 className="flex min-w-0 flex-1 items-baseline gap-1.5" aria-label={long}><span aria-hidden className="text-sm font-medium md:text-xs first-letter:uppercase">{day(date, { weekday: "short" })}</span><span aria-hidden className="font-heading text-xl font-bold md:text-base tabular-nums">{Number(date.slice(8))}</span></h2>
                    {kind && <Button variant="ghost" size="icon" className="hover:bg-foreground/10 hover:text-inherit max-md:-mr-2 md:size-7" title={t.add} aria-label={`${t.add}: ${long}`} onClick={() => add(date, kind)}><Plus aria-hidden /></Button>}
                  </div>
                  {DAY_PARTS.map((part) => {
                    const list = slots.filter((s) => dayPart(s) === part), to = part === "night" ? "night" : "activity";
                    return (
                      <section key={part} className={cn("rounded-lg md:min-h-[calc(var(--slot-h)+.25rem)] md:bg-muted/50 md:p-0.5", !list.length && "max-md:hidden", list.length && "max-md:mb-1.5")}>
                        <h3 className="sr-only">{t.parts[part]}</h3>
                        {list.length > 0 ? <ul className="flex flex-col gap-1 md:gap-0.5">{list.map(card)}</ul>
                          : hasRoom(date, to) && <button type="button" tabIndex={-1} aria-hidden onClick={() => add(date, to)} className="grid size-full min-h-(--slot-h) place-items-center rounded-lg text-muted-foreground opacity-0 transition hover:bg-card hover:opacity-100"><Plus className="size-5" /></button>}
                      </section>
                    );
                  })}
                  {!slots.length && <p className="px-3 py-2 text-sm text-muted-foreground md:hidden">{t.nothing}</p>}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      {picking && <BulkBar count={sel.length} total={pickable.length} t={all.records.bulk} onAll={() => setPicked(pickable.map((s) => s.id))} onClear={stopPicking}>
        {week.can.edit !== "none" && <label><span className="sr-only">{t.statusLabel}</span><select value="" disabled={busy || !sel.length} className={fieldClass} onChange={(e) => { const to = e.target.value; if (to) run(() => slotsStatusAction(ids, to), all.records.bulk.changed); }}><option value="">{t.statusLabel}…</option>{SLOT_STATUSES.map((x) => <option key={x} value={x}>{t.status[x]}</option>)}</select></label>}
        {week.can.delete !== "none" && <Button variant="destructive" disabled={busy || !sel.length} onClick={() => setAsking(true)}><Trash2 aria-hidden />{all.records.remove}</Button>}
      </BulkBar>}
      <Confirm open={asking} busy={busy} onClose={() => setAsking(false)} onConfirm={() => run(() => deleteSlotsAction(ids), all.records.bulk.removed)} title={`${all.records.bulk.confirm} (${sel.length})`} text={`${sel.slice(0, 8).map((s) => `${s.name[lang]} (${day(s.date, { weekday: "short", day: "numeric" })})`).join(", ")}${sel.length > 8 ? "…" : ""}. ${all.records.confirmText}`} action={all.records.remove} cancel={all.records.cancel} />
      {open && <SlotDialog key={open.slot?.id ?? `${open.date}${open.kind}`} {...open} week={week} lang={lang} t={all} onClose={(done) => { setOpen(null); if (done) setMessage(done); }} />}
      {seen && <Dialog open onOpenChange={() => setSeen(null)} title={seen.name[lang]} description={`${day(seen.date, { weekday: "long", day: "numeric", month: "long" })}, ${seen.startTime} – ${seen.endTime}`} closeLabel={all.close}>
        <div className="flex flex-col gap-2 text-sm">{[seen.description[lang], [seen.talentName, seen.warmUpName && `${seen.warmUpName} (warm up)`, ...seen.details].filter(Boolean).join(", "), price(seen), t.status[seen.status], attended(seen), seen.internalNotes].filter(Boolean).map((x, i) => <p key={i}>{x}</p>)}</div>
      </Dialog>}
    </>
  );
}
