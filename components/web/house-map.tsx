"use client";

import { useState } from "react";
import type { WebStrings } from "@/lib/i18n/web";
import { client } from "@/client";
import { CLOSE, VIEW } from "@/client/map";
import type { MapPoint } from "@/lib/web/map";
import { cn } from "@/lib/utils";

const TABS = ["sights", "restaurants", "bars"] as const;
function Label({ x, text, strong }: { x: number; text: string; strong?: boolean }) {
  return <text x={x} y="5" textAnchor={x < 0 ? "end" : "start"} className={cn("fill-noche stroke-espuma font-heading [paint-order:stroke]", strong ? "text-[21px] font-extrabold" : "text-[17px] font-bold")} strokeWidth="4" strokeLinejoin="round">{text}</text>;
}

/** Mapa propio, sin servicios de terceros: no rastrea a nadie ni hace lenta la página. `children` es el dibujo de calles y agua. */
export function HouseMap({ t, alt, home, points, children }: { t: WebStrings["map"]; alt: string; home: { x: number; y: number }; points: MapPoint[]; children: React.ReactNode }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("sights");
  const [chosen, setChosen] = useState<string | null>(null);
  const zoom = tab === "sights" ? 1 : CLOSE.zoom;
  const cx = VIEW.x + VIEW.w / 2, cy = VIEW.y + VIEW.h / 2;
  const move = zoom === 1 ? "translate(0px, 0px) scale(1)" : `translate(${cx - CLOSE.x * zoom}px, ${cy - CLOSE.y * zoom}px) scale(${zoom})`;
  const at = (x: number, y: number) => `translate(${x} ${y}) scale(${1 / zoom})`;
  const of = (k: MapPoint["kind"]) => points.filter((p) => p.kind === k);
  const places = tab === "restaurants" ? of("restaurant") : tab === "bars" ? of("bar") : [];
  const picked = places.find((p) => p.id === chosen);
  // Sin restaurantes o sin bares, su botón no sale.
  const tabs = TABS.filter((k) => k === "sights" || of(k === "bars" ? "bar" : "restaurant").length);
  return (
    <div className="absolute inset-0">
      <svg role="group" aria-label={`${t.label}. ${alt}`} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className="absolute inset-x-0 top-14 bottom-2 h-[calc(100%-4rem)] w-full overflow-visible lg:left-[36%] lg:w-[64%]">
        <g className="transition-transform duration-300" style={{ transform: move }}>
          {children}
          {tab === "sights" && points.filter((p) => p.kind !== "sight").map((p) => <circle key={p.id} cx={p.x} cy={p.y} r="1.8" className="fill-noche/45" />)}
          {tab === "sights" && of("sight").map((s) => <g key={s.id} transform={at(s.x, s.y)}><circle r="7" className="fill-atardecer stroke-espuma" strokeWidth="3" /><Label x={s.left ? -13 : 13} text={s.name} /></g>)}
          {places.map(({ id, name, x, y }) => (
            <g key={id} transform={at(x, y)} role="button" tabIndex={0} aria-label={name} aria-pressed={chosen === id} onClick={() => setChosen(id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setChosen(id); } }} className="cursor-pointer outline-none [&:focus-visible>circle]:stroke-noche">
              <circle r="13" fill="transparent" /><circle r="6" className={cn("stroke-espuma", tab === "bars" ? "fill-atardecer" : "fill-noche")} strokeWidth="2" /></g>))}
          <g transform={at(home.x, home.y)} className="pointer-events-none">
            <circle r="24" className="fill-atardecer/35" /><path d="M0 0c-13-17-17-23-17-31a17 17 0 0 1 34 0c0 8-4 14-17 31z" className="fill-noche stroke-espuma" strokeWidth="3" /><circle cy="-31" r="6" className="fill-arena" />
            <g transform="translate(0 -26)"><Label x={23} text={client.short} strong /></g>
          </g>
          {picked && <g transform={at(picked.x, picked.y)} className="pointer-events-none"><circle r="9" className="fill-arena stroke-noche" strokeWidth="3" /><Label x={-15} text={picked.name} /></g>}
        </g>
      </svg>
      <div role="group" aria-label={t.label} className="absolute top-3 right-3 left-3 flex w-fit max-w-[calc(100%-1.5rem)] justify-self-center rounded-full bg-espuma p-1 shadow-lift max-sm:mx-auto lg:left-auto">
        {tabs.map((k) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => { setTab(k); setChosen(null); }} className="min-h-11 rounded-full px-3 text-sm font-bold transition-colors aria-pressed:bg-noche aria-pressed:text-espuma sm:px-5">{t[k]}</button>)}
      </div>
      <p aria-live="polite" className="absolute bottom-2 left-3 max-w-[55%] rounded-md bg-espuma/85 px-2 py-0.5 text-sm lg:left-[36%]">{tab === "sights" ? `${client.short}: ${t.here}` : picked?.name ?? t.hint}</p>
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" className="absolute right-2 bottom-2 rounded-md bg-espuma/85 px-2 py-0.5 text-xs underline-offset-2 hover:underline">© OpenStreetMap</a>
    </div>
  );
}
