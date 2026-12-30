"use client";

import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";
import { useId } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { A11y, EffectCoverflow, Keyboard, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

/** Carrusel con profundidad: la tarjeta del centro al frente y las demás atrás. No avanza solo: el brandbook lo prohíbe. */
export function CardCarousel({ slides, label, previous, next }: { slides: { id: string; content: React.ReactNode }[]; label: string; previous: string; next: string }) {
  const id = `c${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const arrow = "grid size-12 place-items-center rounded-full bg-espuma text-noche shadow-yak transition-colors hover:bg-arena disabled:opacity-40";
  return (
    <div role="group" aria-label={label} className="card-carousel">
      <Swiper modules={[EffectCoverflow, Pagination, Navigation, Keyboard, A11y]} effect="coverflow" grabCursor centeredSlides rewind slidesPerView="auto" spaceBetween={50} initialSlide={Math.floor((slides.length - 1) / 2)}
        coverflowEffect={{ rotate: 0, stretch: 0, depth: 100, modifier: 2.5, slideShadows: false }} keyboard={{ enabled: true, onlyInViewport: true }} pagination={{ el: `#${id} .dots`, clickable: true }}
        navigation={{ prevEl: `#${id} .prev`, nextEl: `#${id} .next` }} a11y={{ prevSlideMessage: previous, nextSlideMessage: next, paginationBulletMessage: `${label} {{index}}` }}>
        {slides.map((s) => <SwiperSlide key={s.id} className="!h-auto !w-[min(20rem,80vw)]">{s.content}</SwiperSlide>)}
      </Swiper>
      <div id={id} className="mt-6 flex items-center justify-center gap-5">
        <button type="button" aria-label={previous} className={`prev ${arrow}`}><ArrowLeft aria-hidden className="size-5" /></button>
        <div className="dots !w-auto" />
        <button type="button" aria-label={next} className={`next ${arrow}`}><ArrowRight aria-hidden className="size-5" /></button>
      </div>
    </div>
  );
}
