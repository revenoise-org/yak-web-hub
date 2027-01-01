"use client";

import { useState } from "react";
import Link from "next/link";
import { BedDouble, BedSingle } from "lucide-react";
import type { MediaFile, Scene } from "@/lib/data/types";
import type { WebStrings } from "@/lib/i18n/web";
import type { RoomFeature } from "@/lib/web/house";
import { cn } from "@/lib/utils";
import { webButton } from "./button";
import { featureIcons } from "./icons";
import { Picture } from "./media";

type Mark = { "data-edit"?: string };
export interface RoomCard { id: string; href: string; name: string; text: string; kind: "private" | "shared"; features: RoomFeature[]; photos: MediaFile[]; scene?: Scene; marks: { image: Mark; name: Mark; text: Mark } }

export function Features({ list, t, names }: { list: RoomFeature[]; t: WebStrings["rooms"]; names?: boolean }) {
  return <ul className={"flex flex-wrap gap-3"}>{list.map((f) => { const Icon = featureIcons[f]; return <li key={f} title={names ? undefined : t.features[f]} className={cn("flex items-center gap-2", names && "rounded-full bg-agua px-4 py-2 font-medium")}><Icon aria-hidden className="size-5" /><span className={names ? undefined : "sr-only"}>{t.features[f]}</span></li>; })}</ul>;
}

export function RoomTile({ room, t, level: Name = "h3", still, className }: { room: RoomCard; t: WebStrings["rooms"]; level?: "h2" | "h3"; /** En el editor solo el botón es enlace. */ still?: boolean; className?: string }) {
  return (
    <article className={cn("relative flex min-h-[34rem] flex-col justify-end overflow-hidden rounded-[22px] shadow-lift", className)}>
      <Picture {...room.marks.image} file={room.photos[0]} scene={room.scene} alt={room.name} sizes="(min-width:768px) 28rem, 100vw" className="!absolute inset-0" />
      <p className="absolute top-4 left-4 rounded-full bg-espuma px-4 py-1.5 font-heading text-sm font-bold uppercase">{t.kinds[room.kind]}</p>
      <div className="relative m-3 rounded-[18px] border border-white/45 bg-white/92 p-5 lg:p-4">
        <Name className="text-2xl leading-tight sm:text-3xl lg:text-2xl" {...room.marks.name}>{room.name}</Name>
        <p className="mt-1" {...room.marks.text}>{room.text}</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-noche/20 pt-4 lg:mt-3 lg:pt-3"><Features list={room.features} t={t} />
          {/* El enlace cubre la tarjeta: se puede tocar en cualquier parte. */}
          <Link href={room.href} className={webButton("dark", cn("min-h-11 px-5", !still && "after:absolute after:inset-[-60rem_-1rem_-1rem]"))}>{t.view}<span className="sr-only">: {room.name}</span></Link></div>
      </div>
    </article>
  );
}

/** Habitaciones privadas o compartidas; cada una abre su propia página. `all`: en el editor se ven todas para poder elegirlas. */
export function RoomsBrowser({ rooms, t, all, level, tile }: { /** Alto de las tarjetas según el espacio de la página. */ tile?: string; rooms: RoomCard[]; t: WebStrings["rooms"]; all?: boolean; level?: "h2" | "h3" }) {
  const kinds = (["private", "shared"] as const).filter((k) => rooms.some((r) => r.kind === k));
  const [kind, setKind] = useState(kinds[0]);
  return (
    <div>
      {kinds.length > 1 && <div role="group" aria-label={t.filter} className="mx-auto flex w-fit max-w-full rounded-full bg-espuma p-1.5 shadow-lift">
        {kinds.map((k) => { const Icon = k === "private" ? BedDouble : BedSingle; return (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className="flex min-h-11 items-center gap-2 rounded-full px-4 font-heading text-sm font-bold uppercase transition-colors aria-pressed:bg-noche aria-pressed:text-espuma sm:px-6 sm:tracking-[0.1em]">
            <Icon aria-hidden className="size-5 max-sm:hidden" />{t[k]} ({rooms.filter((r) => r.kind === k).length})</button>); })}
      </div>}
      <ul className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-10 lg:mt-[clamp(0.75rem,2.5svh,2rem)]">
        {rooms.map((room, i) => (
          <li key={room.id} hidden={!all && room.kind !== kind} className={cn("w-full max-w-md md:w-[calc(50%-1rem)]", i % 2 ? "rotate-1" : "-rotate-1", "transition-transform duration-300 hover:rotate-0")}><RoomTile room={room} t={t} level={level} still={all} className={tile} /></li>
        ))}
      </ul>
    </div>
  );
}
