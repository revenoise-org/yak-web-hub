"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/** Una línea por día. El valor de cada día sale con el cursor, el dedo o las flechas del teclado. */
export function LineChart({ points, label, help, className }: { points: { label: string; value: number; text: string; /** Lleva un punto a la vista, con su valor. */ mark?: "focus" | "peak" }[]; label: string; help: string; className?: string }) {
  const [at, setAt] = useState<number | null>(null);
  const top = Math.max(1, ...points.map((p) => p.value)) * 1.08, last = points.length - 1;
  const x = (i: number) => (last ? (100 * i) / last : 50), y = (v: number) => 100 - (100 * v) / top;
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(2)},${y(p.value).toFixed(2)}`).join("");
  const point = at === null ? undefined : points[at];
  return (
    <div className={cn("flex flex-col", className)}>
      <div role="slider" aria-label={`${label}. ${help}`} aria-valuemin={1} aria-valuemax={points.length} aria-valuenow={(at ?? last) + 1} aria-valuetext={`${points[at ?? last].label}: ${points[at ?? last].text}`} tabIndex={0}
        className={cn("relative touch-pan-y", className ? "min-h-0 flex-1" : "h-52")}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setAt(Math.min(last, Math.max(0, Math.round(((e.clientX - r.left) / r.width) * last)))); }} onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)}
        onKeyDown={(e) => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) { e.preventDefault(); setAt((i) => Math.min(last, Math.max(0, (i ?? last) + by))); } }}>
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          {[0, 50, 100].map((g) => <line key={g} x1="0" x2="100" y1={g} y2={g} className="stroke-border" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
          <path d={line} fill="none" className="stroke-chart-1" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {points.map((p, i) => p.mark && <span key={i} aria-hidden className="absolute size-3 -translate-1/2 rounded-full bg-chart-1 ring-2 ring-card data-[mark=focus]:bg-chart-2" data-mark={p.mark} style={{ left: `${x(i)}%`, top: `${y(p.value)}%` }}><span className={cn("absolute bottom-full mb-1 rounded bg-card px-1 text-xs font-semibold whitespace-nowrap", x(i) > 70 ? "right-0" : "left-0")}>{p.text}</span></span>)}
        {point && <>
          <span aria-hidden className="absolute inset-y-0 w-px bg-input" style={{ left: `${x(at!)}%` }} />
          <span aria-hidden className="absolute size-3 -translate-1/2 rounded-full bg-chart-1 ring-2 ring-background" style={{ left: `${x(at!)}%`, top: `${y(point.value)}%` }} />
          <span aria-hidden className="pointer-events-none absolute top-0 z-10 rounded-lg border bg-popover px-3 py-2 text-sm whitespace-nowrap text-popover-foreground shadow-lg" style={x(at!) > 50 ? { right: `calc(${100 - x(at!)}% + 0.75rem)` } : { left: `calc(${x(at!)}% + 0.75rem)` }}><strong className="block text-base tabular-nums">{point.text}</strong>{point.label}</span>
        </>}
      </div>
      <div aria-hidden className="mt-2 flex justify-between text-sm text-muted-foreground"><span>{points[0].label}</span><span>{points[last].label}</span></div>
    </div>
  );
}
