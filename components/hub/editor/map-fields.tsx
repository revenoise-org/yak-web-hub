"use client";

import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { CLOSE, MAIN_ROADS, STREETS, VIEW, WATER } from "@/client/map";
import { Button } from "@/components/ui/button";
import type { WebBlock, WebItem } from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { WEB_LANGS } from "@/lib/web/langs";
import { pickText } from "@/lib/web/localized";
import { homeOf, mapCoord, pointKind, POINT_KINDS, type PointKind } from "@/lib/web/map";
import { Chips, PlainField, RowButtons, TextField, type EditorContext } from "./block-fields";

const HOUSE = "house";
/** Mapa de la web: se elige un punto y se toca el dibujo para moverlo. Con las flechas del teclado se mueve poco a poco. */
export function MapFields({ block, saved, onChange, ctx }: { block: WebBlock; saved?: WebBlock; onChange: (b: WebBlock) => void; ctx: EditorContext }) {
  const { t, hubLang } = ctx, m = t.map, items = block.items ?? [], svg = useRef<SVGSVGElement>(null);
  const [kind, setKind] = useState<PointKind | typeof HOUSE>(HOUSE);
  const [chosen, setChosen] = useState<string>();
  const [near, setNear] = useState(true);
  const zoom = near ? CLOSE.zoom : 1, w = VIEW.w / zoom, h = VIEW.h / zoom;
  const left = near ? CLOSE.x - w / 2 : VIEW.x, top = near ? CLOSE.y - h / 2 : VIEW.y;
  const shown = kind === HOUSE ? [] : items.filter((i) => pointKind(i.plain.kind) === kind), item = shown.find((i) => i.id === chosen);
  const home = homeOf(block), spot = (i: WebItem) => ({ x: mapCoord(i.plain.x) ?? home.x, y: mapCoord(i.plain.y) ?? home.y });
  const nameOf = (i: WebItem) => pickText(i.texts.name, hubLang) || t.untitled;

  const edit = (next: WebItem) => onChange({ ...block, items: items.map((i) => (i.id === next.id ? next : i)) });
  const move = (px: number, py: number) => {
    const x = mapCoord(px), y = mapCoord(py);
    if (x === null || y === null) return;
    if (kind === HOUSE) onChange({ ...block, facts: { ...block.facts, homeX: String(x), homeY: String(y) } });
    else if (item) edit({ ...item, plain: { ...item.plain, x: String(x), y: String(y) } });
  };
  const at = kind === HOUSE ? home : item && spot(item);
  const tap = (e: React.MouseEvent) => {
    const matrix = svg.current?.getScreenCTM();
    if (!matrix) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    move(p.x, p.y);
  };
  const nudge = (e: React.KeyboardEvent) => {
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!by || !at) return;
    e.preventDefault(); move(at.x + by[0] / zoom, at.y + by[1] / zoom);
  };
  const add = () => {
    const id = crypto.randomUUID();
    onChange({ ...block, items: [...items, { id, visible: true, texts: {}, plain: { kind, x: String(mapCoord(left + w / 2)), y: String(mapCoord(top + h / 2)) } }] });
    setChosen(id);
  };

  return (
    <div className="flex flex-col gap-4">
      <Chips label={m.what} options={[{ id: HOUSE, name: m.house }, ...POINT_KINDS.map((id) => ({ id, name: m.kinds[id] }))]} on={(k) => k === kind} onPick={(k) => { setKind(k); setChosen(undefined); setNear(k !== "sight"); }} />
      <p className="text-sm text-muted-foreground">{kind === HOUSE ? m.moveHouse : item ? m.move : m.choose}</p>
      <div className="relative overflow-hidden rounded-lg border bg-agua">
        <svg ref={svg} role="application" aria-label={m.label} tabIndex={0} viewBox={`${left} ${top} ${w} ${h}`} onClick={tap} onKeyDown={nudge} className={cn("h-[26rem] w-full outline-offset-[-3px]", at && "cursor-crosshair")}>
          <path d={WATER} fillRule="evenodd" className="fill-laguna" />
          <path d={STREETS} fill="none" className="stroke-espuma" strokeWidth="2.2" strokeLinecap="round" /><path d={MAIN_ROADS} fill="none" className="stroke-espuma" strokeWidth="4.5" strokeLinecap="round" />
          {shown.map((i) => { const { x, y } = spot(i), on = i.id === chosen; return (
            <g key={i.id} transform={`translate(${x} ${y}) scale(${1 / zoom})`} onClick={(e) => { e.stopPropagation(); setChosen(i.id); }} className={cn("cursor-pointer", !i.visible && "opacity-40")}>
              <title>{nameOf(i)}</title><circle r="13" fill="transparent" /><circle r={on ? 10 : 6} className={on ? "fill-arena stroke-noche" : "fill-noche stroke-espuma"} strokeWidth="2.5" />
              {on && <text x={i.plain.side === "left" ? -15 : 15} y="5" textAnchor={i.plain.side === "left" ? "end" : "start"} className="fill-noche stroke-espuma text-[17px] font-bold [paint-order:stroke]" strokeWidth="4" strokeLinejoin="round">{nameOf(i)}</text>}</g>); })}
          <g transform={`translate(${home.x} ${home.y}) scale(${1 / zoom})`} className="pointer-events-none"><path d="M0 0c-13-17-17-23-17-31a17 17 0 0 1 34 0c0 8-4 14-17 31z" className={cn("stroke-espuma", kind === HOUSE ? "fill-atardecer" : "fill-noche/50")} strokeWidth="3" /><circle cy="-31" r="6" className="fill-espuma" /></g>
        </svg>
        <Button type="button" variant="outline" className="absolute right-2 bottom-2 bg-background" onClick={() => setNear(!near)}>{near ? m.far : m.near}</Button>
      </div>
      {item && <div key={item.id} className="flex flex-col gap-4 rounded-lg border p-3">
        {/* Solo los puntos turísticos se traducen: un restaurante se llama igual en todos los idiomas. */}
        {kind === "sight" ? <TextField name="name" value={item.texts.name ?? { values: {} }} saved={saved?.items?.find((i) => i.id === item.id)?.texts.name} ctx={ctx} onChange={(name) => edit({ ...item, texts: { name } })} />
          : <PlainField field="name" t={t} type="text" label={t.fields.name} value={item.texts.name?.values[hubLang] ?? pickText(item.texts.name, hubLang)} invalid={false} onChange={(v) => edit({ ...item, texts: { name: { values: v.trim() ? Object.fromEntries(WEB_LANGS.map((l) => [l, v])) : {} } } })} />}
        {kind === "sight" && <Chips label={m.side} options={(["right", "left"] as const).map((id) => ({ id, name: t.badge.sides[id] }))} on={(s) => (item.plain.side === "left" ? "left" : "right") === s} onPick={(side) => edit({ ...item, plain: { ...item.plain, side } })} />}
        <RowButtons t={t} name={nameOf(item)} visible={item.visible} onVisible={() => edit({ ...item, visible: !item.visible })} onRemove={() => { onChange({ ...block, items: items.filter((i) => i.id !== item.id) }); setChosen(undefined); }} />
      </div>}
      {kind !== HOUSE && <>
        <div className="flex flex-wrap gap-1">{shown.map((i) => <button key={i.id} type="button" aria-pressed={i.id === chosen} onClick={() => setChosen(i.id)} className={cn("min-h-11 rounded-lg border border-input px-3 text-sm aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground lg:min-h-9", !i.visible && "line-through")}>{nameOf(i)}</button>)}</div>
        <Button type="button" variant="outline" className="self-start" onClick={add}><Plus aria-hidden />{m.add}</Button>
      </>}
      {kind === HOUSE && <><TextField name="mapAlt" value={block.texts.mapAlt ?? { values: {} }} saved={saved?.texts.mapAlt} ctx={ctx} onChange={(mapAlt) => onChange({ ...block, texts: { mapAlt } })} /><p className="-mt-2 text-sm text-muted-foreground">{m.altHint}</p></>}
    </div>
  );
}
