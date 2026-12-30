import { CircleCheck, CircleX, TriangleAlert } from "lucide-react";

const icons = { good: CircleCheck, warn: TriangleAlert, bad: CircleX };
/** Semáforo: siempre icono y texto, no solo color. */
export function Light({ state, label }: { state: keyof typeof icons; label: string }) {
  const Icon = icons[state];
  return <span className="inline-flex items-center gap-1.5 font-medium"><Icon aria-hidden className={`size-4 shrink-0 ${{ good: "text-good", warn: "text-warn", bad: "text-destructive" }[state]}`} />{label}</span>;
}
