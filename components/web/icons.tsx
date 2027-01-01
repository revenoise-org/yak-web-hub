import { AirVent, Bath, Bike, Bus, CalendarHeart, Coffee, EggFried, ConciergeBell, Sailboat, ShipWheel, ShowerHead, Sparkles, Laptop, Lock, Music, PawPrint, SquareParking, Star, TreePalm, Utensils, Venus, WashingMachine, Waves, Wifi, Wine, type LucideIcon } from "lucide-react";
import { client } from "@/client";
import { areaColors, areaDrawings, type Area } from "@/client/areas";
import type { BlockBadge, WebBlock } from "@/lib/data/types";
import { badgeOf } from "@/lib/web/blocks";
import type { RoomFeature, ServiceIcon } from "@/lib/web/house";
import { cn } from "@/lib/utils";

const stickerSizes = { s: "size-14 text-[0.55rem] sm:size-16 sm:text-[0.6rem]", m: "size-18 text-[0.65rem] sm:size-24 sm:text-sm", l: "size-20 text-xs sm:size-32 sm:text-lg" };
/** Sticker de la submarca: va dentro de su sección, a un lado del título. Es un nombre de marca: no se traduce. */
export function SubBrand({ name, size = "m", className }: { name: Area; size?: BlockBadge["size"]; className?: string }) {
  return (
    <p translate="no" className={cn("flex shrink-0 flex-col items-center justify-center rounded-full border-[3px] border-espuma font-heading leading-none font-extrabold text-noche lowercase shadow-lift sm:border-4", stickerSizes[size], areaColors[name], ["rooms", "dock", "nights", "tours"].includes(name) ? "-rotate-8" : "rotate-8", className)}>
      <svg aria-hidden viewBox="0 0 100 92" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="mb-[4%] h-auto w-[42%]">{areaDrawings[name]}</svg>
      {`${client.areaPrefix} ${name}`}
    </p>
  );
}
/** Un título con el sticker de su sección, si lleva. */
export function WithBadge({ block, className, children }: { block: WebBlock; className?: string; children: React.ReactNode }) {
  const badge = badgeOf(block);
  return <div className={cn("flex items-center gap-4 sm:gap-6", badge?.side === "right" && "flex-row-reverse justify-end", className)}>{badge && <SubBrand name={badge.area} size={badge.size} />}<div className="min-w-0">{children}</div></div>;
}

export const serviceIcons: Record<ServiceIcon, LucideIcon> = {
  breakfast: EggFried, coffee: Coffee, kitchen: Utensils, garden: TreePalm, music: Music, laptop: Laptop, bikes: Bike, parking: SquareParking, transport: Bus, lockers: Lock, laundry: WashingMachine, pets: PawPrint, star: Star,
  bar: Wine, dock: Waves, activities: CalendarHeart, tours: ShipWheel, rental: Sailboat, ac: AirVent, wifi: Wifi, reception: ConciergeBell, cleaning: Sparkles,
};
export const featureIcons: Record<RoomFeature, LucideIcon> = { lagoon: Waves, private_bath: Bath, shared_bath: ShowerHead, women: Venus, ac: AirVent, cleaning: Sparkles };
