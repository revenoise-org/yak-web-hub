"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import { reorderSlotAction } from "@/app/hub/hub-actions";
import { StatusTag } from "@/components/hub/status";
import { Button } from "@/components/ui/button";
import { DAY_LIMIT, daySlots } from "@/lib/agenda/week";
import type { SlotView, WeekView } from "@/lib/data/agenda";
import type { HubLang, Slot } from "@/lib/data/types";
import { formatMoney } from "@/lib/hub/format";
import type { HubStrings } from "@/lib/i18n/hub";
import { cn } from "@/lib/utils";
import { SlotDialog } from "./slot-dialog";

/** Tablero de 7 días: columnas en pantallas grandes y lista en celular. */
export function WeekBoard({ week, today, lang, t: all }: { week: WeekView; today: string; lang: HubLang; t: HubStrings }) {
  const t = all.agenda;
  const [open, setOpen] = useState<{ slot?: SlotView; date: string; kind: Slot["kind"] } | null>(null);
  const [drag, setDrag] = useState<SlotView | null>(null);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const canUse = (kind: Slot["kind"], access: string) => access === "all" || (access === "night" && kind === "night");
  const head = (date: string) => { const d = new Date(`${date}T00:00:00Z`), f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang === "es" ? "es-MX" : "en-US", { ...o, timeZone: "UTC" }).format(d); return { name: f({ weekday: "long" }), number: f({ day: "numeric", month: "short" }) }; };
  const move = (id: string, to: number) => start(() => reorderSlotAction(id, to));

  const card = (s: SlotView, i: number, count: number) => {
    const editable = canUse(s.kind, week.can.edit);
    const name = s.name[lang];
    const content = <>
      <span className="block text-sm tabular-nums">{s.startTime} – {s.endTime}</span>
      <span className={cn("block font-semibold break-words", s.status === "cancelled" && "line-through")}>{name}</span>
      {s.description[lang] && <span className="line-clamp-2 text-sm break-words text-muted-foreground">{s.description[lang]}</span>}
      {(s.talentName || s.warmUpName || s.details.length > 0) && <span className="block text-sm break-words">{[s.talentName, s.warmUpName && `${s.warmUpName} (warm up)`, ...s.details].filter(Boolean).join(", ")}</span>}
      <span className="block text-sm text-muted-foreground">{s.guestPrice === 0 && s.externalPrice === 0 ? t.free : `${t.guests}: ${s.guestPrice ? formatMoney(s.guestPrice, lang) : t.free}. ${t.visitors}: ${s.externalPrice ? formatMoney(s.externalPrice, lang) : t.free}`}</span>
      {s.internalNotes && <span className="mt-1 block text-sm break-words text-muted-foreground">{s.internalNotes}</span>}
      <span className="mt-1.5 flex flex-wrap items-center gap-2"><StatusTag status={s.status} label={t.status[s.status]} />{s.result && <span className="text-sm">{(s.result.guestPax ?? 0) + (s.result.externalPax ?? 0)} {t.attended}</span>}</span>
    </>;
    return (
      <li key={s.id} draggable={editable && count > 1} title={editable && count > 1 ? t.drag : undefined}
        onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; setDrag(s); }} onDragEnd={() => setDrag(null)}
        onDragOver={(e) => { if (drag && drag.id !== s.id && drag.date === s.date && drag.kind === s.kind) e.preventDefault(); }}
        onDrop={(e) => { e.preventDefault(); if (drag) move(drag.id, i); setDrag(null); }}
        style={{ borderLeftColor: `var(--color-${s.color ?? "primary"})` }}
        className={cn("rounded-lg border-l-4 bg-secondary text-secondary-foreground", drag?.id === s.id && "opacity-50", s.status === "cancelled" && "bg-transparent outline outline-border")}>
        {editable ? <button type="button" onClick={() => { setMessage(""); setOpen({ slot: s, date: s.date, kind: s.kind }); }} className="block w-full rounded-lg p-3 text-left hover:bg-accent">{content}</button> : <div className="p-3">{content}</div>}
        {editable && count > 1 && <div className="flex justify-end">
          <Button variant="ghost" size="icon" disabled={pending || i === 0} aria-label={`${t.up}: ${name}`} onClick={() => move(s.id, i - 1)}><ArrowUp aria-hidden /></Button>
          <Button variant="ghost" size="icon" disabled={pending || i === count - 1} aria-label={`${t.down}: ${name}`} onClick={() => move(s.id, i + 1)}><ArrowDown aria-hidden /></Button></div>}
      </li>
    );
  };

  return (
    <>
      <p role="status" className="min-h-6 text-sm font-medium">{message}</p>
      <div className="relative lg:overflow-x-auto lg:pb-3" {...{ tabIndex: 0, role: "region", "aria-label": t.weekOf }}>
        <ol className="flex flex-col gap-8 lg:grid lg:min-w-[74rem] lg:grid-cols-7 lg:gap-3">
          {week.days.map((date) => {
            const { name, number } = head(date);
            return (
              <li key={date} aria-current={date === today ? "date" : undefined} className="min-w-0">
                <h2 className={cn("mb-3 flex items-baseline justify-between gap-2 rounded-lg px-3 py-1.5 text-lg lg:px-2 first-letter:uppercase", date === today ? "bg-laguna text-noche" : "bg-muted")}><span className="inline-block first-letter:uppercase">{name}</span><span className="text-sm font-medium">{number}</span></h2>
                {(["activity", "night"] as const).map((kind) => {
                  const slots = daySlots(week.slots, date, kind);
                  const canAdd = canUse(kind, week.can.create) && slots.length < DAY_LIMIT[kind];
                  if (!slots.length && !canAdd) return null;
                  return (
                    <section key={kind} className="mb-4"><h3 className="mb-1.5 text-sm text-muted-foreground">{kind === "activity" ? t.activities : t.nights}</h3>
                      <ul className="flex flex-col gap-2">{slots.map((s, i) => card(s, i, slots.length))}</ul>
                      {canAdd && <button type="button" onClick={() => { setMessage(""); setOpen({ date, kind }); }} aria-label={`${kind === "activity" ? t.addActivity : t.addNight}: ${name} ${number}`} className="mt-2 flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"><Plus aria-hidden className="size-4" />{t.add}</button>}
                    </section>
                  );
                })}
                {!week.slots.some((s) => s.date === date) && week.can.create === "none" && <p className="px-1 text-sm text-muted-foreground">{t.nothing}</p>}
              </li>
            );
          })}
        </ol>
      </div>
      {open && <SlotDialog key={open.slot?.id ?? `${open.date}${open.kind}`} {...open} week={week} lang={lang} t={all} onClose={(done) => { setOpen(null); if (done) setMessage(done); }} />}
    </>
  );
}
