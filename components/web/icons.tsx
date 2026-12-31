import { AirVent, Bath, CalendarHeart, ConciergeBell, Sailboat, ShipWheel, ShowerHead, Sparkles, Venus, Waves, Wifi, Wine, type LucideIcon } from "lucide-react";
import { client } from "@/client";
import { areaColors, areaDrawings, type Area } from "@/client/areas";
import type { Amenity, RoomFeature } from "@/lib/web/house";
import { cn } from "@/lib/utils";

/** Sticker de la submarca, pegado sobre la orilla de arriba de su sección: no ocupa renglón. El contenedor va `relative`. Es un nombre de marca: no se traduce. */
export function SubBrand({ name, className }: { name: Area; className?: string }) {
  return (
    <p translate="no" className={cn("pointer-events-none absolute top-0 right-4 z-10 flex size-20 -translate-y-1/2 flex-col items-center justify-center rounded-full border-4 border-espuma font-heading text-xs leading-none font-extrabold text-noche lowercase shadow-lift sm:right-8 sm:size-28 sm:text-base xl:right-[calc((100vw-72rem)/2)]", areaColors[name], ["rooms", "dock", "nights", "tours"].includes(name) ? "-rotate-8" : "rotate-8", className)}>
      <svg aria-hidden viewBox="0 0 100 92" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="mb-1 size-8 sm:size-12">{areaDrawings[name]}</svg>
      {`${client.areaPrefix} ${name}`}
    </p>
  );
}

export const amenityIcons: Record<Amenity, LucideIcon> = { bar: Wine, dock: Waves, activities: CalendarHeart, tours: ShipWheel, rental: Sailboat, ac: AirVent, wifi: Wifi, reception: ConciergeBell, cleaning: Sparkles };
export const featureIcons: Record<RoomFeature, LucideIcon> = { lagoon: Waves, private_bath: Bath, shared_bath: ShowerHead, women: Venus, ac: AirVent, cleaning: Sparkles };
