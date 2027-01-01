"use client";

import { useRef } from "react";
import { X } from "lucide-react";
import type { WebStrings } from "@/lib/i18n/web";
import { payable, type RoomOffer, type RoomRate } from "@/lib/web/stay";
import { cn } from "@/lib/utils";
import { webButton } from "./button";

/** Precio normal tachado, solo si Cloudbeds lo manda y de verdad es más alto. */
export const regularOver = (offer: RoomOffer, total: number | undefined) => (offer.was !== undefined && total !== undefined && offer.was > total ? offer.was : undefined);

/** Las tarifas de una habitación, de la más baja a la más alta. */
export function RateRows({ room, offer, money, onPick, t }: { room: string; offer: RoomOffer; money: (n: number, currency: string) => string; onPick: (rate: RoomRate) => void; t: WebStrings["flow"] }) {
  return (
    <ul className="divide-y divide-noche/15">
      {offer.rates.map((rate) => {
        const was = regularOver(offer, payable(rate)), name = rate.name || t.normal;
        return (
          <li key={name} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
            <span className="min-w-0 flex-1 basis-full font-medium sm:basis-40 break-words">{name}</span>
            <span className="mr-auto sm:mr-0 sm:text-right">{was && <s className="mr-2 text-sm"><span className="sr-only">{t.normal}: </span>{money(was, offer.currency)}</s>}<strong className="font-heading text-lg font-bold">{money(payable(rate), offer.currency)}</strong></span>
            <button type="button" aria-label={`${t.choose}: ${room}, ${name}`} onClick={() => onPick(rate)} className={webButton("line", "min-h-11 px-4")}>{t.choose}</button>
          </li>);
      })}
    </ul>
  );
}

/** Todas las habitaciones y sus tarifas juntas. Sin enlaces hacia afuera: el huésped no sale de la reserva. */
export function CompareRates({ rooms, money, onPick, t, className }: { rooms: { id: string; name: string; offer: RoomOffer }[]; money: (n: number, currency: string) => string; onPick: (room: string, rate: RoomRate) => void; t: WebStrings["flow"]; className?: string }) {
  const box = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" onClick={() => box.current?.showModal()} className={webButton("line", cn("min-h-11", className))}>{t.compare}</button>
      <dialog ref={box} aria-labelledby="comparar" onClick={(e) => { if (e.target === box.current) box.current.close(); }} className="m-auto w-[min(44rem,calc(100%-2rem))] overflow-hidden rounded-[22px] bg-espuma text-noche shadow-lift backdrop:bg-noche/60">
        <div className="max-h-[88dvh] overflow-y-auto p-5 [scrollbar-width:thin] sm:p-8">
          <div className="flex items-start justify-between gap-4"><h2 id="comparar" className="text-3xl">{t.compare}</h2>
            <button type="button" aria-label={t.close} onClick={() => box.current?.close()} className="-mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-noche/10"><X aria-hidden /></button></div>
          <p className="mt-1">{t.compareText} {rooms.every((r) => r.offer.tax !== undefined) ? t.taxIn : t.taxOut}</p>
          {rooms.map((r) => <section key={r.id} className="mt-6"><h3 className="text-xl">{r.name}</h3><RateRows room={r.name} offer={r.offer} money={money} onPick={(rate) => { box.current?.close(); onPick(r.id, rate); }} t={t} /></section>)}
        </div>
      </dialog>
    </>
  );
}
