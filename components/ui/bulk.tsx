import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export interface BulkText { chosen: string; all: string; clear: string; pick: string }

/** Casilla para elegir un renglón o una ficha. */
export function PickBox({ checked, onChange, label, className }: { checked: boolean; onChange: () => void; label: string; className?: string }) {
  return <label className={cn("relative z-10 grid size-11 shrink-0 cursor-pointer place-items-center lg:size-8", className)}><span className="sr-only">{label}</span><input type="checkbox" checked={checked} onChange={onChange} className="size-5 cursor-pointer accent-primary lg:size-4" /></label>;
}

/** Barra que aparece al elegir varios. Se queda a la vista aunque la lista sea larga. */
export function BulkBar({ count, total, onAll, onClear, t, children, className }: { count: number; total: number; onAll: () => void; onClear: () => void; t: BulkText; children: React.ReactNode; className?: string }) {
  return (
    <div role="region" aria-label={t.pick} className={cn("sticky bottom-3 z-20 mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-popover p-2 pl-4 text-popover-foreground shadow-xl ring-1 ring-foreground/15", className)}>
      <p role="status" className="mr-auto text-sm font-semibold tabular-nums">{t.chosen}: {count}</p>
      {count < total && <Button type="button" variant="ghost" onClick={onAll}>{t.all} ({total})</Button>}
      {children}
      <Button type="button" variant="ghost" size="icon" aria-label={t.clear} title={t.clear} onClick={onClear}><X aria-hidden /></Button>
    </div>
  );
}
