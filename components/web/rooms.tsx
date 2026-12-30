"use client";

import { useState } from "react";
import { ArrowUpRight, BedDouble, BedSingle } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import type { MediaFile, Scene } from "@/lib/data/types";
import type { WebStrings } from "@/lib/i18n/web";
import { bookingRange, bookingUrl } from "@/lib/web/booking";
import type { RoomFeature } from "@/lib/web/house";
import { track } from "@/lib/web/track";
import { cn } from "@/lib/utils";
import { StayFields } from "./booking-bar";
import { webButton } from "./button";
import { featureIcons } from "./icons";
import { Picture } from "./media";
import { Rail } from "./rail";

type Mark = { "data-edit"?: string };
export interface RoomCard { id: string; name: string; text: string; kind: "private" | "shared"; features: RoomFeature[]; photos: MediaFile[]; scene?: Scene; marks: { image: Mark; name: Mark; text: Mark } }

function Features({ list, t, names }: { list: RoomFeature[]; t: WebStrings["rooms"]; names?: boolean }) {
  return <ul className={cn("flex flex-wrap", names ? "gap-x-5 gap-y-2" : "gap-3")}>{list.map((f) => { const Icon = featureIcons[f]; return <li key={f} title={names ? undefined : t.features[f]} className="flex items-center gap-2"><Icon aria-hidden className="size-5" /><span className={names ? undefined : "sr-only"}>{t.features[f]}</span></li>; })}</ul>;
}

/** Galería de una habitación y sus fechas. El botón abre Cloudbeds con las fechas ya puestas; en la fase 7 se reserva aquí mismo. */
function RoomDialog({ room, close, url, t, booking, closeLabel }: { room: RoomCard; close: () => void; url: string; t: WebStrings["rooms"]; booking: WebStrings["booking"]; closeLabel: string }) {
  const [stay, setStay] = useState({ checkIn: "", checkOut: "" });
  return (
    <Dialog open onOpenChange={(o) => !o && close()} title={room.name} description={room.text} closeLabel={closeLabel} wide>
      <Rail label={`${t.photos} ${room.name}`} previous={t.previous} next={t.next} className="gap-3 pb-3">
        {(room.photos.length ? room.photos : [undefined]).map((p, i) => <li key={p?.id ?? i} className="w-full"><Picture file={p} scene={room.scene} alt={`${room.name} ${i + 1}`} sizes="(min-width:672px) 40rem, 100vw" className="h-[min(24rem,42dvh)] rounded-[22px]" /></li>)}
      </Rail>
      <div className="mt-4"><Features list={room.features} t={t} names /></div>
      <form className="mt-5 rounded-[22px] bg-agua p-4 sm:p-5" onSubmit={(e) => {
        e.preventDefault();
        track("begin_checkout");
        window.open(bookingUrl(url, bookingRange(stay.checkIn, stay.checkOut, "")), "_blank", "noopener");
      }}>
        <h3 className="mb-3 text-lg">{t.pick}</h3>
        <div className="grid grid-cols-2 gap-3"><StayFields t={booking} value={stay} onChange={setStay} /></div>
        <button className={webButton("primary", "mt-4 w-full gap-2")}>{t.book}<ArrowUpRight aria-hidden className="size-5" /></button>
        <p className="mt-3 text-sm">{t.note}</p>
      </form>
    </Dialog>
  );
}

/** Habitaciones privadas o compartidas, con su galería. `all`: en el editor se ven todas para poder elegirlas. */
export function RoomsBrowser({ rooms, t, booking, url, closeLabel, all, level: Name = "h3" }: { rooms: RoomCard[]; t: WebStrings["rooms"]; booking: WebStrings["booking"]; url: string; closeLabel: string; all?: boolean; level?: "h2" | "h3" }) {
  const kinds = (["private", "shared"] as const).filter((k) => rooms.some((r) => r.kind === k));
  const [kind, setKind] = useState(kinds[0]);
  const [open, setOpen] = useState<RoomCard | null>(null);
  return (
    <div>
      {kinds.length > 1 && <div role="group" aria-label={t.filter} className="mx-auto flex w-fit max-w-full rounded-full bg-espuma p-1.5 shadow-yak">
        {kinds.map((k) => { const Icon = k === "private" ? BedDouble : BedSingle; return (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className="flex min-h-11 items-center gap-2 rounded-full px-4 font-heading text-sm font-bold uppercase transition-colors aria-pressed:bg-noche aria-pressed:text-espuma sm:px-6 sm:tracking-[0.1em]">
            <Icon aria-hidden className="size-5 max-sm:hidden" />{t[k]} ({rooms.filter((r) => r.kind === k).length})</button>); })}
      </div>}
      <ul className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-10">
        {rooms.map((room, i) => (
          <li key={room.id} hidden={!all && room.kind !== kind} className={cn("w-full max-w-md md:w-[calc(50%-1rem)]", i % 2 ? "rotate-1" : "-rotate-1", "transition-transform duration-300 hover:rotate-0")}>
            <article className="relative flex min-h-[34rem] flex-col justify-end overflow-hidden rounded-[22px] shadow-yak">
              <Picture {...room.marks.image} file={room.photos[0]} scene={room.scene} sizes="(min-width:768px) 28rem, 100vw" className="!absolute inset-0" />
              <p className="absolute top-4 left-4 rounded-full bg-espuma px-4 py-1.5 font-heading text-sm font-bold uppercase">{t.kinds[room.kind]}</p>
              <div className="relative m-3 rounded-[18px] border border-white/45 bg-white/80 p-5 backdrop-blur-lg">
                <Name className="text-2xl leading-tight sm:text-3xl" {...room.marks.name}>{room.name}</Name>
                <p className="mt-1" {...room.marks.text}>{room.text}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-noche/20 pt-4"><Features list={room.features} t={t} />
                  {/* El botón cubre la tarjeta: se puede tocar en cualquier parte. */}
                  <button type="button" onClick={() => setOpen(room)} className={webButton("dark", cn("min-h-11 px-5", !all && "after:absolute after:inset-[-60rem_-1rem_-1rem]"))}>{t.view}<span className="sr-only">: {room.name}</span></button></div>
              </div>
            </article>
          </li>
        ))}
      </ul>
      {open && <RoomDialog room={open} close={() => setOpen(null)} url={url} t={t} booking={booking} closeLabel={closeLabel} />}
    </div>
  );
}
