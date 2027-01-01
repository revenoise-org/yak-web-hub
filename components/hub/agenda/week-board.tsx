"use client";

import { useState } from "react";
import { Ban, CalendarClock, CircleAlert, Moon, Plus, StickyNote, Sun, Sunset, type LucideIcon } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DAY_LIMIT, dayPart, DAY_PARTS, daySlots, type DayPart } from "@/lib/agenda/week";
import type { SlotView, WeekView } from "@/lib/data/agenda";
import type { HubLang, Slot } from "@/lib/data/types";
import { formatMoney } from "@/lib/hub/format";
import type { HubStrings } from "@/lib/i18n/hub";
import { cn } from "@/lib/utils";
import { SlotDialog } from "./slot-dialog";

const partIcons: Record<DayPart, LucideIcon> = { morning: Sun, afternoon: Sunset, night: Moon };
/** Lo aprobado es lo normal y no lleva señal: solo se marca lo que falta atender. */
const statusIcons: Partial<Record<Slot["status"], { Icon: LucideIcon; tone: string }>> = {
  pending: { Icon: CircleAlert, tone: "bg-arena text-noche" }, scheduled: { Icon: CalendarClock, tone: "bg-laguna text-noche" }, cancelled: { Icon: Ban, tone: "bg-muted text-muted-foreground" },
};
function Mark({ status, label }: { status: Slot["status"]; label: string }) {
  const mark = statusIcons[status];
  return mark && <span title={label} className={cn("grid size-5 shrink-0 place-items-center rounded-full", mark.tone)}><mark.Icon role="img" aria-label={label} className="size-3.5" /></span>;
}

/**
 * La semana como un horario: un renglón para la mañana, otro para la tarde y otro para la noche, alineados en los 7 días.
 * Todas las fichas miden lo mismo y dicen lo mismo en el mismo lugar: hora, nombre y un dato. En celular es una lista por día.
 */
export function WeekBoard({ week, today, lang, t: all }: { week: WeekView; today: string; lang: HubLang; t: HubStrings }) {
  const t = all.agenda;
  const [open, setOpen] = useState<{ slot?: SlotView; date: string; kind: Slot["kind"] } | null>(null);
  const [seen, setSeen] = useState<SlotView | null>(null);
  const [message, setMessage] = useState("");
  const canUse = (kind: Slot["kind"], access: string) => access === "all" || (access === "night" && kind === "night");
  const day = (date: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang === "es" ? "es-MX" : "en-US", { ...o, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
  const hasRoom = (date: string, kind: Slot["kind"]) => canUse(kind, week.can.create) && daySlots(week.slots, date, kind).length < DAY_LIMIT[kind];
  const add = (date: string, kind: Slot["kind"]) => { setMessage(""); setOpen({ date, kind }); };
  const amount = (n: number) => (n ? formatMoney(n, lang) : t.free);
  const price = (s: SlotView) => (s.guestPrice === s.externalPrice ? amount(s.guestPrice) : `${amount(s.guestPrice)} / ${amount(s.externalPrice)}`);
  const attended = (s: SlotView) => s.result && `${(s.result.guestPax ?? 0) + (s.result.externalPax ?? 0)} ${t.attended}`;
  const marks = (["pending", "scheduled", "cancelled"] as const).filter((x) => week.slots.some((s) => s.status === x));

  const card = (s: SlotView) => {
    const off = s.status === "cancelled", name = s.name[lang];
    return (
      <li key={s.id}>
        <button type="button" onClick={() => { setMessage(""); if (canUse(s.kind, week.can.edit)) setOpen({ slot: s, date: s.date, kind: s.kind }); else setSeen(s); }}
          className={cn("relative grid w-full grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-x-3 overflow-hidden rounded-lg bg-card py-2.5 pr-3 pl-4 text-left text-card-foreground shadow-xs ring-1 ring-foreground/10 transition hover:shadow-md hover:ring-foreground/25 max-lg:min-h-16 lg:flex lg:h-[6.25rem] lg:flex-col lg:items-stretch lg:gap-0 lg:py-2 lg:pr-2 lg:pl-3", off && "opacity-60")}>
          <span aria-hidden className="absolute inset-y-0 left-0 w-1" style={{ background: s.kind === "night" ? "var(--primary)" : `var(--color-${s.color ?? "primary"})` }} />
          <span className="text-base font-bold tabular-nums lg:flex lg:h-5 lg:items-center lg:gap-1 lg:text-sm"><span className="lg:flex-1">{s.startTime}</span><span className="flex gap-1 max-lg:hidden">{s.internalNotes && <StickyNote role="img" aria-label={all.fields.internalNotes} className="size-4 text-muted-foreground" />}<Mark status={s.status} label={t.status[s.status]} /></span></span>
          <span className="min-w-0 lg:mt-1 lg:flex lg:flex-1 lg:flex-col">
            <span className={cn("line-clamp-2 text-base leading-tight font-semibold lg:text-sm lg:leading-[1.2]", off && "line-through")}>{name}</span>
            <span className="block truncate text-sm text-muted-foreground lg:mt-auto lg:text-xs">{attended(s) || s.talentName || price(s)}</span>
          </span>
          <span aria-hidden className="lg:hidden"><Mark status={s.status} label={t.status[s.status]} /></span>
        </button>
      </li>
    );
  };

  return (
    <>
      <p role="status" className="min-h-6 text-sm font-medium">{message}</p>
      <div className="relative lg:overflow-x-auto lg:pb-3" {...{ tabIndex: 0, role: "region", "aria-label": t.weekOf }}>
        <div className="lg:grid lg:min-w-[56rem] lg:grid-cols-[2.5rem_repeat(7,minmax(0,1fr))] lg:grid-rows-[auto_repeat(3,auto)] lg:gap-1.5">
          <div aria-hidden className="hidden lg:row-span-4 lg:grid lg:grid-rows-subgrid">
            <span />
            {DAY_PARTS.map((part) => { const Icon = partIcons[part]; return <span key={part} className="flex flex-col items-center gap-1 pt-3 text-muted-foreground"><Icon className="size-4.5" /><span className="text-xs [writing-mode:vertical-rl]">{t.parts[part]}</span></span>; })}
          </div>
          <ol className="contents">
            {week.days.map((date) => {
              const current = date === today, slots = week.slots.filter((s) => s.date === date).sort((a, b) => a.startTime.localeCompare(b.startTime) || a.order - b.order);
              const long = day(date, { weekday: "long", day: "numeric", month: "long" }), kind = (["activity", "night"] as const).find((k) => hasRoom(date, k));
              return (
                <li key={date} aria-current={current ? "date" : undefined} className="min-w-0 max-lg:mb-6 lg:row-span-4 lg:grid lg:grid-rows-subgrid">
                  <div className={cn("flex min-h-12 items-center gap-2 rounded-lg px-3 max-lg:mb-2", current ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground")}>
                    <h2 className="flex min-w-0 flex-1 items-baseline gap-1.5" aria-label={long}><span aria-hidden className="text-sm font-medium first-letter:uppercase">{day(date, { weekday: "short" })}</span><span aria-hidden className="font-heading text-xl font-bold tabular-nums">{Number(date.slice(8))}</span></h2>
                    {kind && <Button variant="ghost" size="icon" className="-mr-2 hover:bg-foreground/10 hover:text-inherit lg:size-8" title={t.add} aria-label={`${t.add}: ${long}`} onClick={() => add(date, kind)}><Plus aria-hidden /></Button>}
                  </div>
                  {DAY_PARTS.map((part) => {
                    const list = slots.filter((s) => dayPart(s) === part), to = part === "night" ? "night" : "activity";
                    return (
                      <section key={part} className={cn("rounded-lg lg:min-h-[7rem] lg:bg-muted/50 lg:p-1", !list.length && "max-lg:hidden", list.length && "max-lg:mb-1.5")}>
                        <h3 className="sr-only">{t.parts[part]}</h3>
                        {list.length > 0 ? <ul className="flex flex-col gap-1.5 lg:gap-1">{list.map(card)}</ul>
                          : hasRoom(date, to) && <button type="button" tabIndex={-1} aria-hidden onClick={() => add(date, to)} className="grid size-full min-h-[6.25rem] place-items-center rounded-lg text-muted-foreground opacity-0 transition hover:bg-card hover:opacity-100"><Plus className="size-5" /></button>}
                      </section>
                    );
                  })}
                  {!slots.length && <p className="px-3 py-2 text-sm text-muted-foreground lg:hidden">{t.nothing}</p>}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      {marks.length > 0 && <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">{marks.map((x) => <li key={x} className="flex items-center gap-1.5"><span aria-hidden><Mark status={x} label={t.status[x]} /></span>{t.status[x]}</li>)}</ul>}
      {open && <SlotDialog key={open.slot?.id ?? `${open.date}${open.kind}`} {...open} week={week} lang={lang} t={all} onClose={(done) => { setOpen(null); if (done) setMessage(done); }} />}
      {seen && <Dialog open onOpenChange={() => setSeen(null)} title={seen.name[lang]} description={`${day(seen.date, { weekday: "long", day: "numeric", month: "long" })}, ${seen.startTime} – ${seen.endTime}`} closeLabel={all.close}>
        <div className="flex flex-col gap-2 text-sm">{[seen.description[lang], [seen.talentName, seen.warmUpName && `${seen.warmUpName} (warm up)`, ...seen.details].filter(Boolean).join(", "), price(seen), t.status[seen.status], attended(seen), seen.internalNotes].filter(Boolean).map((x, i) => <p key={i}>{x}</p>)}</div>
      </Dialog>}
    </>
  );
}
