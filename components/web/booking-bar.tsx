"use client";

import { useState, useSyncExternalStore } from "react";
import { ArrowUpRight } from "lucide-react";
import type { WebLang } from "@/lib/data/types";
import type { WebStrings } from "@/lib/i18n/web";
import { addDays, bookingRange, bookingUrl, todayInCancun } from "@/lib/web/booking";
import { track } from "@/lib/web/track";
import { webButton } from "./button";
import { DatePicker } from "./date-picker";

const noop = () => () => {};
/** La página se prepara antes de la visita: la fecha de hoy se pone hasta que abre en el navegador. */
export const useToday = () => useSyncExternalStore(noop, () => todayInCancun(), () => "");

/** Fechas elegidas y qué calendario está abierto. Al elegir la llegada se abre la salida. */
function useStay() {
  const [stay, setStay] = useState({ checkIn: "", checkOut: "" });
  const [open, setOpen] = useState<"in" | "out" | null>(null);
  /** Si falta una fecha, abre su calendario y avisa que aún no se puede seguir. */
  const ready = () => { const missing = !stay.checkIn ? "in" : !stay.checkOut ? "out" : null; if (missing) setOpen(missing); return !missing; };
  return { stay, setStay, open, setOpen, ready };
}

function StayFields({ t, lang, state: { stay, setStay, open, setOpen } }: { t: WebStrings["booking"]; lang: WebLang; state: ReturnType<typeof useStay> }) {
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

/** Barra de reserva: queda fija arriba al bajar. En la fase 7 usa el selector de fechas de Cloudbeds. */
export function BookingBar({ action, lang, t }: { action: string; lang: WebLang; t: WebStrings["booking"] }) {
  const state = useStay();
  return (
    <form action={action} aria-label={t.label} onSubmit={(e) => { if (state.ready()) track("search", { checkin: state.stay.checkIn, checkout: state.stay.checkOut }); else e.preventDefault(); }}
      className="sticky top-0 z-30 bg-laguna text-noche shadow-yak">
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_1fr_auto] items-end gap-2 px-4 py-2.5 sm:gap-4 sm:px-8 lg:grid-cols-[1fr_12rem_12rem_auto] lg:items-center">
        <p className="hidden font-medium text-pretty lg:block">{t.payOnArrival}</p>
        <StayFields t={t} lang={lang} state={state} />
        <button className="h-11 self-end rounded-full bg-noche px-4 font-heading text-sm font-bold text-espuma uppercase transition-colors hover:bg-[#55407f] sm:px-7 sm:tracking-[0.14em]">
          <span className="sm:hidden">{t.submitShort}</span><span className="hidden sm:inline">{t.submit}</span>
        </button>
      </div>
    </form>
  );
}

/** Fechas en la página de una habitación. Abre Cloudbeds con las fechas ya puestas; en la fase 7 se reserva aquí mismo. */
export function RoomBooking({ url, lang, t, rooms }: { url: string; lang: WebLang; t: WebStrings["booking"]; rooms: WebStrings["rooms"] }) {
  const state = useStay();
  return (
    <form className="rounded-[22px] bg-laguna p-5 shadow-yak sm:p-6" onSubmit={(e) => {
      e.preventDefault();
      if (!state.ready()) return;
      track("begin_checkout");
      window.open(bookingUrl(url, bookingRange(state.stay.checkIn, state.stay.checkOut, "")), "_blank", "noopener");
    }}>
      <h2 className="mb-3 text-2xl">{rooms.pick}</h2>
      <div className="grid grid-cols-2 gap-3"><StayFields t={t} lang={lang} state={state} /></div>
      <button className={webButton("dark", "mt-4 w-full gap-2 px-4")}>{rooms.book}<ArrowUpRight aria-hidden className="size-5 shrink-0" /></button>
      <p className="mt-3 font-bold">{t.payOnArrival}</p><p className="mt-1 text-sm">{rooms.note}</p>
    </form>
  );
}
