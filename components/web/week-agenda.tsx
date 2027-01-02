"use client";

import { useState, useSyncExternalStore } from "react";
import { openingDay, upcoming } from "@/lib/agenda/public";
import { houseNow } from "@/lib/agenda/week";
import type { WebLang } from "@/lib/data/types";
import { LOCALES } from "@/lib/web/langs";
import { cn } from "@/lib/utils";

/** Una actividad ya con sus textos en el idioma de la página. */
export interface AgendaRow { id: string; night: boolean; startTime: string; endTime: string; endHidden?: boolean; name: string; text: string; talent: string; /** Talento, género, temática y dresscode. */ who: string; price: string; status: string }
export interface AgendaDay { date: string; slots: AgendaRow[] }

const noop = () => () => {};
/** La página se prepara antes de la visita: la hora se pone hasta que abre en el navegador. */
const useNow = () => useSyncExternalStore(noop, () => { const { date, time } = houseNow(); return `${date} ${time}`; }, () => "");
const format = (date: string, lang: WebLang, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(LOCALES[lang], { ...options, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
const todayWord = (lang: WebLang, days = 0) => new Intl.RelativeTimeFormat(LOCALES[lang], { numeric: "auto" }).format(days, "day");

/** La semana, un día a la vez. Abre en hoy. */
export function WeekAgenda({ days, lang, label, empty }: { days: AgendaDay[]; lang: WebLang; label: string; empty: string }) {
  const now = useNow(), today = now.slice(0, 10);
  const [picked, setPicked] = useState("");
  const open = picked || openingDay(days, now);
  return (
    <>
      <div role="group" aria-label={label} className="mt-6 grid grid-cols-7 gap-1 sm:gap-2">
        {days.map(({ date, slots }) => (
          <button key={date} type="button" aria-pressed={date === open} aria-label={format(date, lang, { weekday: "long", day: "numeric", month: "long" })} onClick={() => setPicked(date)}
            className={cn("flex min-h-14 flex-col items-center justify-center rounded-xl border border-espuma/30 leading-tight transition-colors hover:bg-espuma/10 aria-pressed:border-arena aria-pressed:bg-arena aria-pressed:text-noche", !slots.length && "border-dashed")}>
            <span className="max-w-full truncate text-xs first-letter:uppercase sm:text-sm">{date === today ? todayWord(lang) : format(date, lang, { weekday: "short" })}</span>
            <span className="font-heading text-lg font-bold sm:text-xl">{Number(date.slice(8))}</span>
          </button>
        ))}
      </div>
      {days.map(({ date, slots }) => (
        <section key={date} hidden={date !== open} className="mt-4">
          <h3 className="sr-only">{format(date, lang, { weekday: "long", day: "numeric", month: "long" })}</h3>
          {!slots.length && <p className="border-t border-espuma/25 py-4">{empty}</p>}
          <ul className="divide-y divide-espuma/25 border-y border-espuma/25 empty:hidden">
            {slots.map((s) => (
              <li key={s.id} className="grid gap-x-6 gap-y-0.5 py-3 sm:grid-cols-[9rem_1fr_auto] sm:items-baseline">
                <p className="flex items-center gap-2 font-medium whitespace-nowrap text-arena tabular-nums"><span aria-hidden className={cn("size-2 shrink-0 rounded-full", s.night ? "bg-atardecer" : "bg-laguna")} />{s.startTime}{!s.endHidden && ` – ${s.endTime}`}</p>
                <div className="min-w-0"><h4 className="font-heading text-lg leading-snug font-bold sm:text-xl">{s.name}{s.who && <span className="ml-2 font-sans text-base font-medium text-arena">{s.who}</span>}</h4>
                  {s.text && <p className="text-pretty">{s.text}</p>}</div>
                {(s.price || s.status) && <p className="text-sm sm:max-w-60 sm:text-right sm:text-balance">{[s.price, s.status].filter(Boolean).join(" · ")}</p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

/** Resumen de Inicio: lo siguiente que pasa en la casa. Si ya no queda nada en la semana, la sección no sale. */
export function ComingUp({ days, lang, children }: { days: AgendaDay[]; lang: WebLang; /** Título y botón. */ children: React.ReactNode }) {
  const now = useNow(), today = now.slice(0, 10), next = upcoming(days, now, 3);
  if (!next.length) return null;
  const when = (date: string) => (date === today ? todayWord(lang) : format(date, lang, { weekday: "long", day: "numeric" }));
  return (
    <section className="bg-noche text-espuma">
      <div className="mx-auto grid w-full max-w-6xl gap-x-12 gap-y-5 px-4 py-8 sm:px-8 lg:grid-cols-[auto_1fr] lg:items-center">
        {children}
        <ul className="grid gap-x-6 max-sm:divide-y max-sm:divide-espuma/25 sm:grid-cols-3">
          {next.map((s) => (
            <li key={s.id} className="max-sm:py-3 sm:border-l sm:border-espuma/25 sm:pl-5">
              <p className="text-sm font-medium text-arena"><span className="inline-block first-letter:uppercase">{when(s.date)}</span>, {s.startTime}</p>
              <h3 className="text-xl leading-tight">{s.name}</h3>
              {s.talent && <p className="text-sm">{s.talent}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
