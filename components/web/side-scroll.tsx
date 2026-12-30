"use client";

import { useRef } from "react";

/** En computadora la lista avanza de lado mientras se baja (globals.css, "fx-side"). En celular es una rejilla normal. */
export function SideScroll({ className, children }: { className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  /** Con el teclado, baja la página hasta donde la ficha elegida queda a la vista. */
  const follow = (e: React.FocusEvent) => {
    const section = ref.current, track = section?.querySelector<HTMLElement>(".fx-side-track"), card = (e.target as Element).closest("li");
    if (!section || !track || !card || !e.target.matches(":focus-visible") || getComputedStyle(track).display !== "flex") return;
    const travel = track.offsetWidth - window.innerWidth;
    if (travel <= 0) return;
    const part = Math.min(1, Math.max(0, (card.offsetLeft - window.innerWidth / 3) / travel));
    window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY + part * (section.offsetHeight - window.innerHeight) });
  };
  return <section ref={ref} onFocus={follow} className={`fx-side ${className}`}><div className="fx-side-view">{children}</div></section>;
}
