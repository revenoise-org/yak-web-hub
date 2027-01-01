"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Hace aparecer una vez cada `.fx-rise` que está más abajo de la pantalla. Lo que ya se ve al abrir nunca se esconde. */
export function Reveal() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const below = [...document.querySelectorAll<HTMLElement>(".fx .fx-rise")].filter((el) => el.getBoundingClientRect().top > innerHeight);
    for (const el of below) el.dataset.reveal = "wait";
    const observer = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((e, i) => {
        const el = e.target as HTMLElement;
        el.style.setProperty("--wait", `${Math.min(i, 4) * 70}ms`);
        el.dataset.reveal = "in";
        observer.unobserve(el);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    below.forEach((el) => observer.observe(el));
    return () => { observer.disconnect(); for (const el of below) delete el.dataset.reveal; };
  }, [path]);
  return null;
}
