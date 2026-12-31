"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { Popover } from "radix-ui";
import type { WebLang } from "@/lib/data/types";
import type { WebStrings } from "@/lib/i18n/web";
import { addDays, addMonths, monthGrid } from "@/lib/web/booking";
import { LOCALES } from "@/lib/web/langs";
import { cn } from "@/lib/utils";

const utc = (date: string) => new Date(`${date}T00:00:00Z`);
const format = (lang: WebLang, date: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(LOCALES[lang], { timeZone: "UTC", ...o }).format(utc(date));

/** Calendario con el diseño de la web. `range` pinta las noches elegidas. */
export function DatePicker({ name, label, value, min, range, open, onOpenChange, onChange, lang, t }: {
  name: string; label: string; value: string; min: string; range: { checkIn: string; checkOut: string }; open: boolean; onOpenChange: (open: boolean) => void; onChange: (date: string) => void; lang: WebLang; t: WebStrings["booking"];
}) {
  return (
    <div className="min-w-0 text-sm">
      <input type="hidden" name={name} value={value} />
      <Popover.Root open={open} onOpenChange={onOpenChange}>
        <span aria-hidden className="mb-0.5 block">{label}</span>
        <Popover.Trigger type="button" aria-label={`${label}: ${value ? format(lang, value, { dateStyle: "long" }) : t.pick}`}
          className="flex h-11 w-full min-w-0 items-center gap-2 rounded-full bg-espuma px-3 text-left text-base font-medium text-noche transition-shadow hover:shadow-lift data-[state=open]:ring-2 data-[state=open]:ring-noche sm:px-4">
          <CalendarDays aria-hidden className="size-4 shrink-0 max-sm:hidden" /><span className={cn("truncate", !value && "font-normal text-noche/80")}>{value ? format(lang, value, { day: "numeric", month: "short" }) : t.pick}</span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content sideOffset={10} collisionPadding={12} aria-label={label} className="z-50 w-[min(21rem,calc(100vw-1.5rem))] rounded-[22px] bg-espuma p-4 text-noche shadow-lift ring-1 ring-noche/10">
            {min && <Month key={`${value}${min}`} {...{ value, min, range, onChange, lang, t }} />}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}

function Month({ value, min, range, onChange, lang, t }: Pick<Parameters<typeof DatePicker>[0], "value" | "min" | "range" | "onChange" | "lang" | "t">) {
  const [day, setDay] = useState(value && value >= min ? value : min);
  const [moved, setMoved] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const first = `${day.slice(0, 7)}-01`;
  useEffect(() => { if (moved) grid.current?.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus(); }, [day, moved]);
  const go = (to: string, focus: boolean) => { setMoved(focus); setDay(to < min ? min : to); };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const to = { ArrowLeft: () => addDays(day, -1), ArrowRight: () => addDays(day, 1), ArrowUp: () => addDays(day, -7), ArrowDown: () => addDays(day, 7), PageUp: () => addMonths(day, -1), PageDown: () => addMonths(day, 1) }[e.key];
    if (to) { e.preventDefault(); go(to(), true); }
  };
  const nav = "grid size-11 place-items-center rounded-full transition-colors hover:bg-agua disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <>
      <div className="flex items-center justify-between">
        <button type="button" aria-label={t.previousMonth} disabled={first <= min} onClick={() => go(addMonths(first, -1), false)} className={nav}><ChevronLeft aria-hidden className="size-5" /></button>
        <p aria-live="polite" className="font-heading text-lg font-bold first-letter:uppercase">{format(lang, first, { month: "long", year: "numeric" })}</p>
        <button type="button" aria-label={t.nextMonth} onClick={() => go(addMonths(first, 1), false)} className={nav}><ChevronRight aria-hidden className="size-5" /></button>
      </div>
      <div aria-hidden className="mt-2 grid grid-cols-7 text-center text-xs font-bold text-noche/75 uppercase">{monthGrid("2024-01-01").slice(0, 7).map((d) => <span key={d} className="py-1.5">{format(lang, d!, { weekday: "short" }).slice(0, 2)}</span>)}</div>
      <div ref={grid} onKeyDown={onKeyDown} className="grid grid-cols-7 gap-y-1">
        {monthGrid(first).map((d, i) => {
          if (!d) return <span key={`x${i}`} />;
          const end = d === range.checkIn || d === range.checkOut, inside = d > range.checkIn && d < range.checkOut && !!range.checkIn;
          return <button key={d} type="button" data-day={d} disabled={d < min} tabIndex={d === day ? 0 : -1} aria-pressed={d === value} aria-label={format(lang, d, { dateStyle: "full" })} onClick={() => onChange(d)}
            className={cn("h-11 text-base tabular-nums transition-colors disabled:text-noche/35", end ? "rounded-full bg-noche font-bold text-espuma" : inside ? "bg-arena hover:bg-atardecer" : "rounded-full enabled:hover:bg-agua")}>{Number(d.slice(8))}</button>;
        })}
      </div>
    </>
  );
}
