"use client";

import { useState, useSyncExternalStore } from "react";
import { addDays, todayInCancun } from "@/lib/web/booking";
import { track } from "@/lib/web/track";
import type { WebStrings } from "@/lib/i18n/web";

const noop = () => () => {};
/** La página se prepara antes de la visita: la fecha de hoy se pone hasta que abre en el navegador. */
export const useToday = () => useSyncExternalStore(noop, () => todayInCancun(), () => "");

export interface Stay { checkIn: string; checkOut: string }
const field = "h-11 w-full min-w-0 appearance-none rounded-lg border-0 bg-espuma px-2 text-base text-noche sm:px-3 max-sm:[&::-webkit-calendar-picker-indicator]:absolute max-sm:[&::-webkit-calendar-picker-indicator]:inset-0 max-sm:[&::-webkit-calendar-picker-indicator]:size-full max-sm:[&::-webkit-calendar-picker-indicator]:opacity-0 relative";

/** Llegada y salida. La usan la barra y la ventana de cada habitación. */
export function StayFields({ t, value: { checkIn, checkOut }, onChange }: { t: WebStrings["booking"]; value: Stay; onChange: (v: Stay) => void }) {
  const today = useToday();
  const minOut = checkIn ? addDays(checkIn, 1) : today && addDays(today, 1);
  return (
    <>
      <label className="min-w-0 text-sm">
        <span className="mb-0.5 block">{t.checkIn}</span>
        <input type="date" name="checkin" required min={today || undefined} value={checkIn} className={field}
          onChange={(e) => onChange({ checkIn: e.target.value, checkOut: checkOut && checkOut <= e.target.value ? "" : checkOut })} />
      </label>
      <label className="min-w-0 text-sm">
        <span className="mb-0.5 block">{t.checkOut}</span>
        <input type="date" name="checkout" required min={minOut || undefined} value={checkOut} className={field} onChange={(e) => onChange({ checkIn, checkOut: e.target.value })} />
      </label>
    </>
  );
}

/** Barra de reserva: queda fija arriba al bajar. En la fase 7 usa el selector de fechas de Cloudbeds. */
export function BookingBar({ action, t }: { action: string; t: WebStrings["booking"] }) {
  const [stay, setStay] = useState<Stay>({ checkIn: "", checkOut: "" });
  return (
    <form action={action} aria-label={t.label} onSubmit={() => track("search", { checkin: stay.checkIn, checkout: stay.checkOut })}
      className="sticky top-0 z-30 bg-laguna text-noche shadow-yak">
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_1fr_auto] items-end gap-2 px-4 py-2.5 sm:gap-4 sm:px-8 lg:grid-cols-[1fr_12rem_12rem_auto] lg:items-center">
        <p className="hidden font-medium text-pretty lg:block">{t.payOnArrival}</p>
        <StayFields t={t} value={stay} onChange={setStay} />
        <button className="h-11 self-end rounded-full bg-noche px-4 font-heading text-sm font-bold text-espuma uppercase transition-colors hover:bg-[#55407f] sm:px-7 sm:tracking-[0.14em]">
          <span className="sm:hidden">{t.submitShort}</span><span className="hidden sm:inline">{t.submit}</span>
        </button>
      </div>
    </form>
  );
}
