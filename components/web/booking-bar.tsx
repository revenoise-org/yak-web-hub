"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus } from "lucide-react";
import type { WebLang } from "@/lib/data/types";
import type { WebStrings } from "@/lib/i18n/web";
import { addDays, houseToday } from "@/lib/web/booking";
import { MAX_ADULTS, MAX_CHILDREN } from "@/lib/web/stay";
import { track } from "@/lib/web/track";
import { webButton } from "./button";
import { DatePicker } from "./date-picker";

const noop = () => () => {};
/** La página se prepara antes de la visita: la fecha de hoy se pone hasta que abre en el navegador. */
export const useToday = () => useSyncExternalStore(noop, () => houseToday(), () => "");

/** Fechas elegidas y qué calendario está abierto. Al elegir la llegada se abre la salida. */
export function useStay(first = { checkIn: "", checkOut: "" }) {
  const [stay, setStay] = useState({ checkIn: first.checkIn, checkOut: first.checkOut });
  const [open, setOpen] = useState<"in" | "out" | null>(null);
  /** Si falta una fecha, abre su calendario y avisa que aún no se puede seguir. */
  const ready = () => { const missing = !stay.checkIn ? "in" : !stay.checkOut ? "out" : null; if (missing) setOpen(missing); return !missing; };
  return { stay, setStay, open, setOpen, ready };
}

export function StayFields({ t, lang, state: { stay, setStay, open, setOpen } }: { t: WebStrings["booking"]; lang: WebLang; state: ReturnType<typeof useStay> }) {
  const today = useToday(), { checkIn, checkOut } = stay;
  const toggle = (which: "in" | "out") => (o: boolean) => setOpen((now) => (o ? which : now === which ? null : now));
  return (
    <>
      <DatePicker name="checkin" label={t.checkIn} value={checkIn} min={today} range={stay} open={open === "in"} onOpenChange={toggle("in")} lang={lang} t={t}
        onChange={(d) => { setStay({ checkIn: d, checkOut: checkOut > d ? checkOut : "" }); setOpen("out"); }} />
      <DatePicker name="checkout" label={t.checkOut} value={checkOut} min={checkIn ? addDays(checkIn, 1) : today && addDays(today, 1)} range={stay} open={open === "out"} onOpenChange={toggle("out")} lang={lang} t={t}
        onChange={(d) => { setStay({ checkIn, checkOut: d }); setOpen(checkIn ? null : "in"); }} />
    </>
  );
}

/** Barra de reserva: queda fija arriba al bajar y lleva a nuestra página de reserva. */
export function BookingBar({ action, lang, t, offer }: { action: string; lang: WebLang; t: WebStrings["booking"]; /** Por qué reservar aquí. Sin ella, el aviso de pago. */ offer?: React.ReactNode }) {
  const state = useStay();
  return (
    <form action={action} aria-label={t.label} onSubmit={(e) => { if (state.ready()) track("search", { checkin: state.stay.checkIn, checkout: state.stay.checkOut }); else e.preventDefault(); }}
      className="sticky top-0 z-30 bg-laguna text-noche shadow-lift">
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_1fr_auto] items-end gap-2 px-4 py-2.5 sm:gap-4 sm:px-8 lg:grid-cols-[1fr_12rem_12rem_auto] lg:items-center">
        <div className="hidden min-w-0 lg:block">{offer ?? <p className="font-medium text-pretty">{t.payOnArrival}</p>}</div>
        <StayFields t={t} lang={lang} state={state} />
        <button className="h-11 self-end rounded-full bg-noche px-4 font-heading text-sm font-bold text-espuma uppercase transition-colors hover:bg-[#55407f] sm:px-7 sm:tracking-[0.14em]">
          <span className="sm:hidden">{t.submitShort}</span><span className="hidden sm:inline">{t.submit}</span>
        </button>
      </div>
    </form>
  );
}

/** Cuántas personas. En las compartidas, cada una ocupa una cama. */
export function Guests({ value, onChange, t }: { value: { adults: number; children: number }; onChange: (v: { adults: number; children: number }) => void; t: WebStrings["flow"] }) {
  const button = "grid size-9 place-items-center rounded-full transition-colors hover:bg-agua disabled:opacity-35";
  return (
    <div className="flex gap-3">
      {([["adults", 1, MAX_ADULTS], ["children", 0, MAX_CHILDREN]] as const).filter(([, , max]) => max > 0).map(([k, min, max]) => (
        <div key={k} role="group" aria-label={t[k]} className="min-w-0 flex-1 text-sm"><span aria-hidden className="mb-0.5 block">{t[k]}</span>
          <div className="flex h-11 items-center justify-between rounded-full bg-espuma px-1 text-base font-medium text-noche">
            <button type="button" aria-label={`${t.less}: ${t[k]}`} disabled={value[k] <= min} onClick={() => onChange({ ...value, [k]: value[k] - 1 })} className={button}><Minus aria-hidden className="size-4" /></button>
            <span aria-live="polite" className="min-w-6 text-center tabular-nums">{value[k]}</span>
            <button type="button" aria-label={`${t.more}: ${t[k]}`} disabled={value[k] >= max} onClick={() => onChange({ ...value, [k]: value[k] + 1 })} className={button}><Plus aria-hidden className="size-4" /></button>
          </div></div>))}
    </div>
  );
}

/** Fechas en la página de una habitación. Sigue en nuestra página de reserva, con la habitación ya elegida. */
export function RoomBooking({ action, room, lang, t: all }: { action: string; room: string; lang: WebLang; t: WebStrings }) {
  const state = useStay(), t = all.booking, router = useRouter();
  const [people, setPeople] = useState({ adults: 2, children: 0 });
  return (
    <form className="rounded-[22px] bg-laguna p-5 shadow-lift sm:p-6" onSubmit={(e) => {
      e.preventDefault();
      if (!state.ready()) return;
      track("search", { checkin: state.stay.checkIn, checkout: state.stay.checkOut });
      router.push(`${action}?${new URLSearchParams({ checkin: state.stay.checkIn, checkout: state.stay.checkOut, adults: String(people.adults), children: String(people.children), room })}`);
    }}>
      <h2 className="mb-3 text-2xl">{all.rooms.pick}</h2>
      <div className="grid grid-cols-2 gap-3"><StayFields t={t} lang={lang} state={state} /></div>
      <div className="mt-3"><Guests value={people} onChange={setPeople} t={all.flow} /></div>
      <button className={webButton("dark", "mt-4 w-full px-4")}>{all.rooms.book}</button>
      <p className="mt-3 font-bold">{t.payOnArrival}</p><p className="mt-1 text-sm">{all.rooms.note}</p>
    </form>
  );
}
