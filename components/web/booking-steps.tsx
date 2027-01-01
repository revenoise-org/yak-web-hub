import { Check } from "lucide-react";
import type { WebStrings } from "@/lib/i18n/web";
import { cn } from "@/lib/utils";

/** Fechas, habitación y datos: dónde va la reserva. */
export function Steps({ now, t }: { now: number; t: WebStrings["flow"] }) {
  return (
    <ol className="flex items-center gap-1.5 text-sm sm:gap-4 sm:text-base">
      {[t.dates, t.room, t.confirm].map((name, i) => (
        <li key={name} aria-current={i === now ? "step" : undefined} className={cn("flex items-center gap-1.5 font-medium not-last:flex-1 sm:gap-3", i > now && "opacity-60")}>
          <span className={cn("grid size-7 shrink-0 place-items-center rounded-full font-heading text-sm font-bold", i <= now ? "bg-noche text-espuma" : "ring-1 ring-noche")}>{i < now ? <Check aria-hidden className="size-4" /> : i + 1}</span>{name}
          {i < 2 && <span aria-hidden className="h-px min-w-1 flex-1 bg-noche/25" />}
        </li>))}
    </ol>
  );
}
