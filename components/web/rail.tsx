"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const round = "grid size-11 place-items-center rounded-full border-2 border-current transition-colors hover:bg-noche hover:text-espuma disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-current";

/** Una sola fila que avanza con el dedo, el teclado o las flechas. `children` son <li>. */
export function Rail({ label, previous, next, className, children }: { label: string; previous: string; next: string; className?: string; children: React.ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState({ start: true, end: false });
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const read = () => setAt({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    read();
    el.addEventListener("scroll", read, { passive: true });
    const size = new ResizeObserver(read);
    size.observe(el);
    return () => { el.removeEventListener("scroll", read); size.disconnect(); };
  }, []);
  const move = (by: 1 | -1) => {
    const el = list.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const step = card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
    el.scrollBy({ left: by * Math.max(step, Math.floor((el.clientWidth * 0.8) / step) * step), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <div role="group" aria-label={label}>
      <ul ref={list} tabIndex={0} className={cn("flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] *:shrink-0 *:snap-start", className)}>{children}</ul>
      {!(at.start && at.end) && <div className="mx-auto flex w-full max-w-6xl justify-end gap-2 px-4 sm:px-8">
        <button type="button" aria-label={previous} disabled={at.start} onClick={() => move(-1)} className={round}><ArrowLeft aria-hidden className="size-5" /></button>
        <button type="button" aria-label={next} disabled={at.end} onClick={() => move(1)} className={round}><ArrowRight aria-hidden className="size-5" /></button>
      </div>}
    </div>
  );
}
