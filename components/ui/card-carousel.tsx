"use client";

import "swiper/css";
import "swiper/css/effect-coverflow";
import { useId, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { A11y, EffectCoverflow, Keyboard, Mousewheel, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { cn } from "@/lib/utils";

export interface Slide { id: string; content: React.ReactNode; /** Fondo de la sección (que va `relative`) mientras esta tarjeta está al frente. */ backdrop?: React.ReactNode }

/**
 * Fila sin fin con flechas a los lados, que se notan más al pasar el mouse. Se avanza con flechas, dedo, trackpad o teclado;
 * no avanza sola: el brandbook lo prohíbe. Con `depth`, la tarjeta del centro va al frente y las demás atrás.
 */
export function CardCarousel({ slides, label, previous, next, depth, slideClass, gap = 28 }: { slides: Slide[]; label: string; previous: string; next: string; depth?: boolean; slideClass: string; gap?: number }) {
  const id = `c${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [at, setAt] = useState(0);
  // Para dar la vuelta sin huecos en pantallas anchas hacen falta tarjetas de sobra.
  const times = slides.length > 1 ? Math.max(1, Math.ceil((depth ? 10 : 18) / slides.length)) : 1;
  const all = Array.from({ length: times }, (_, n) => slides.map((s) => ({ ...s, key: `${s.id}-${n}` }))).flat();
  const arrow = "absolute top-1/2 z-20 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-espuma text-noche opacity-75 shadow-lift ring-1 ring-noche/10 transition duration-300 group-hover/row:opacity-100 hover:scale-110 hover:bg-arena focus-visible:opacity-100 sm:size-14 sm:group-hover/row:scale-110 sm:hover:!scale-125 [@media(hover:none)]:opacity-100";
  return (
    <div id={id} role="group" aria-label={label} className={cn("card-carousel group/row", depth && "card-depth")}>
      {slides.some((s) => s.backdrop) && <div aria-hidden className="card-backdrop">{slides.map((s, i) => <div key={s.id} data-on={i === at || undefined}>{s.backdrop}</div>)}</div>}
      <div className="relative">
      <Swiper modules={[EffectCoverflow, Navigation, Keyboard, Mousewheel, A11y]} loop={slides.length > 1} grabCursor slidesPerView="auto" spaceBetween={gap} centeredSlides slideToClickedSlide={depth} speed={600}
        // Dos dedos de lado en el trackpad también avanzan; hacia abajo, la página sigue su camino.
        mousewheel={{ forceToAxis: true, sensitivity: 0.6, thresholdDelta: 8 }}
        {...(depth && { effect: "coverflow", coverflowEffect: { rotate: 18, stretch: 0, depth: 140, modifier: 1.4, slideShadows: false } })}
        onRealIndexChange={(s) => setAt(s.realIndex % slides.length)} keyboard={{ enabled: true, onlyInViewport: true }} navigation={{ prevEl: `#${id} .prev`, nextEl: `#${id} .next` }} a11y={{ prevSlideMessage: previous, nextSlideMessage: next }}>
        {all.map((s) => <SwiperSlide key={s.key} className={cn("!h-auto", slideClass)}>{s.content}</SwiperSlide>)}
      </Swiper>
      {slides.length > 1 && <>
        <button type="button" aria-label={previous} className={cn("prev left-2 sm:left-6", arrow)}><ChevronLeft aria-hidden className="size-7" /></button>
        <button type="button" aria-label={next} className={cn("next right-2 sm:right-6", arrow)}><ChevronRight aria-hidden className="size-7" /></button>
      </>}
      </div>
    </div>
  );
}
