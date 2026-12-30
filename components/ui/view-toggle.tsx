"use client";

import { LayoutGrid, List } from "lucide-react";

export type ViewMode = "cards" | "table";
/** Cambia entre tarjetas y tabla. */
export function ViewToggle({ value, onChange, labels }: { value: ViewMode; onChange: (v: ViewMode) => void; labels: Record<ViewMode, string> }) {
  return (
    <div className="inline-flex shrink-0 rounded-lg border bg-card p-0.5">
      {([["cards", LayoutGrid], ["table", List]] as const).map(([mode, Icon]) => (
        <button key={mode} type="button" onClick={() => onChange(mode)} aria-label={labels[mode]} title={labels[mode]} aria-pressed={value === mode}
          className="flex size-10 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground lg:size-8"><Icon aria-hidden className="size-4" /></button>
      ))}
    </div>
  );
}
