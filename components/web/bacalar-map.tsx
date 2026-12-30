"use client";

import { useState } from "react";
import type { WebStrings } from "@/lib/i18n/web";
import { BARS, RESTAURANTS, SIGHTS, YAK, type Place } from "@/lib/web/map-data";
import { cn } from "@/lib/utils";

const TABS = ["sights", "restaurants", "bars"] as const;
/** Lo que siempre cabe en pantalla. El resto del mapa se desborda hacia los lados. */
const VIEW = { x: 328, y: 360, w: 410, h: 560 };
/** Al ver restaurantes y bares se acerca al centro. */
const CLOSE = { x: 588, y: 525, zoom: 3 };
/** De qué lado va el nombre, para que no se encimen. */
const LEFT = ["fort", "black", "ado", "pirates"];

function Label({ x, text, strong }: { x: number; text: string; strong?: boolean }) {
  return <text x={x} y="5" textAnchor={x < 0 ? "end" : "start"} className={cn("fill-noche stroke-espuma font-heading [paint-order:stroke]", strong ? "text-[21px] font-extrabold" : "text-[17px] font-bold")} strokeWidth="4" strokeLinejoin="round">{text}</text>;
}

/** Mapa propio, sin servicios de terceros: no rastrea a nadie ni hace lenta la página. `children` es el dibujo de calles y agua. */
export function BacalarMap({ t, alt, children }: { t: WebStrings["map"]; alt: string; children: React.ReactNode }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("sights");
  const [chosen, setChosen] = useState<string | null>(null);
  const zoom = tab === "sights" ? 1 : CLOSE.zoom;
  const cx = VIEW.x + VIEW.w / 2, cy = VIEW.y + VIEW.h / 2;
  const move = zoom === 1 ? "translate(0px, 0px) scale(1)" : `translate(${cx - CLOSE.x * zoom}px, ${cy - CLOSE.y * zoom}px) scale(${zoom})`;
  const at = (x: number, y: number) => `translate(${x} ${y}) scale(${1 / zoom})`;
  const places: Place[] = tab === "restaurants" ? RESTAURANTS : tab === "bars" ? BARS : [];
  const picked = places.find(([name]) => name === chosen);
  return (
    <div className="absolute inset-0">
      <svg role="group" aria-label={`${t.label}. ${alt}`} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="absolute inset-x-0 top-14 bottom-2 h-[calc(100%-4rem)] w-full overflow-visible lg:left-[36%] lg:w-[64%]">
        <g className="transition-transform duration-300" style={{ transform: move }}>
          {children}
          {tab === "sights" && [...RESTAURANTS, ...BARS].map(([name, x, y]) => <circle key={name} cx={x} cy={y} r="1.8" className="fill-noche/45" />)}
          {tab === "sights" && SIGHTS.map((s) => <g key={s.id} transform={at(s.x, s.y)}><circle r="7" className="fill-atardecer stroke-espuma" strokeWidth="3" /><Label x={LEFT.includes(s.id) ? -13 : 13} text={t.places[s.id]} /></g>)}
          {places.map(([name, x, y]) => (
            <g key={name} transform={at(x, y)} role="button" tabIndex={0} aria-label={name} aria-pressed={chosen === name} onClick={() => setChosen(name)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setChosen(name); } }} className="cursor-pointer outline-none [&:focus-visible>circle]:stroke-noche">
              <circle r="13" fill="transparent" /><circle r="6" className={cn("stroke-espuma", tab === "bars" ? "fill-atardecer" : "fill-noche")} strokeWidth="2" /></g>))}
          <g transform={at(YAK.x, YAK.y)} className="pointer-events-none">
            <circle r="24" className="fill-atardecer/35" /><path d="M0 0c-13-17-17-23-17-31a17 17 0 0 1 34 0c0 8-4 14-17 31z" className="fill-noche stroke-espuma" strokeWidth="3" /><circle cy="-31" r="6" className="fill-arena" />
            <g transform="translate(0 -26)"><Label x={23} text="The Yak" strong /></g>
          </g>
          {picked && <g transform={at(picked[1], picked[2])} className="pointer-events-none"><circle r="9" className="fill-arena stroke-noche" strokeWidth="3" /><Label x={-15} text={picked[0]} /></g>}
        </g>
      </svg>
      <div role="group" aria-label={t.label} className="absolute top-3 right-3 left-3 flex w-fit max-w-[calc(100%-1.5rem)] justify-self-center rounded-full bg-espuma p-1 shadow-yak max-sm:mx-auto lg:left-auto">
        {TABS.map((k) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => { setTab(k); setChosen(null); }} className="min-h-11 rounded-full px-3 text-sm font-bold transition-colors aria-pressed:bg-noche aria-pressed:text-espuma sm:px-5">{t[k]}</button>)}
      </div>
      <p aria-live="polite" className="absolute bottom-2 left-3 max-w-[55%] rounded-md bg-espuma/85 px-2 py-0.5 text-sm lg:left-[36%]">{tab === "sights" ? `The Yak: ${t.here}` : chosen ?? t.hint}</p>
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" className="absolute right-2 bottom-2 rounded-md bg-espuma/85 px-2 py-0.5 text-xs underline-offset-2 hover:underline">© OpenStreetMap</a>
    </div>
  );
}
