"use client";

import { useEffect, useRef, useState } from "react";
import { GripVertical, RotateCcw, SlidersHorizontal } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { saveBoardAction } from "@/app/hub/actions";
import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuLabel, MenuLine, MenuTrigger } from "@/components/ui/menu";
import { toast } from "@/components/ui/toast";
import type { BoardItem, HubLang } from "@/lib/data/types";
import { cleanSize, GRID, layoutOf, moveItem, typesFor, type BoardId, type ChartModule, type TableModule } from "@/lib/hub/charts";
import type { HubStrings } from "@/lib/i18n/hub";
import { cn } from "@/lib/utils";
import { DataTable } from "./bars";
import { Chart, ChartTable } from "./chart";

export type NodeModule = { id: string; title: string; node: React.ReactNode; w: number; h: number };
export type BoardModule = ChartModule | TableModule | NodeModule;
const ROW = 56, GAP = 16;

/** Tablero: los módulos se mueven y cambian de tamaño arrastrando, o desde su menú con el teclado. Cada quien guarda el suyo. */
export function Board({ id, modules, saved, lang, t }: { id: BoardId; modules: BoardModule[]; saved?: BoardItem[]; lang: HubLang; t: HubStrings }) {
  const b = t.board;
  const [items, setItems] = useState(() => layoutOf(modules, saved));
  const [active, setActive] = useState<{ id: string; mode: "move" | "size" } | null>(null);
  const grid = useRef<HTMLDivElement>(null), latest = useRef(items), stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  const layout = layoutOf(modules, items);

  const put = (next: BoardItem[]) => { latest.current = next; setItems(next); };
  const save = (next: BoardItem[]) => { saveBoardAction(id, next).catch(() => toast(b.failed, true)); };
  const change = (next: BoardItem[]) => { put(next); if (next.length) save(next); };
  const edit = (key: string, part: Partial<BoardItem>) => change(layout.map((x) => (x.id === key ? { ...x, ...part, ...cleanSize(part.w ?? x.w, part.h ?? x.h) } : x)));

  const drag = (e: React.PointerEvent, item: BoardItem, mode: "move" | "size") => {
    if (e.button !== 0 || !grid.current) return;
    e.preventDefault();
    const start = { x: e.clientX, y: e.clientY, scroll: window.scrollY, items: layout }, column = (grid.current.clientWidth + GAP) / GRID.cols;
    latest.current = layout;
    setActive({ id: item.id, mode });
    let over = item.id;
    const onMove = (ev: PointerEvent) => {
      const edge = ev.clientY < 90 ? -12 : ev.clientY > window.innerHeight - 60 ? 12 : 0;
      if (edge) window.scrollBy(0, edge);
      if (mode === "size") {
        const size = cleanSize(item.w + (ev.clientX - start.x) / column, item.h + (ev.clientY - start.y + window.scrollY - start.scroll) / (ROW + GAP));
        const old = latest.current.find((x) => x.id === item.id)!;
        if (old.w !== size.w || old.h !== size.h) put(latest.current.map((x) => (x.id === item.id ? { ...x, ...size } : x)));
        return;
      }
      const target = document.elementsFromPoint(ev.clientX, ev.clientY).map((el) => el.closest<HTMLElement>("[data-module]")?.dataset.module).find((x) => x);
      // Solo se mueve al entrar a otro módulo, para que dos de distinto tamaño no se cambien sin parar.
      if (!target || target === over) return;
      over = target;
      if (target !== item.id) put(moveItem(latest.current, item.id, latest.current.findIndex((x) => x.id === target)));
    };
    const finish = (keep: boolean) => { stop.current?.(); setActive(null); if (!keep) put(start.items); else if (latest.current !== start.items) save(latest.current); };
    const onUp = () => finish(true), onCancel = () => finish(false), onKey = (ev: KeyboardEvent) => { if (ev.key === "Escape") finish(false); };
    window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp); window.addEventListener("pointercancel", onCancel); window.addEventListener("keydown", onKey);
    stop.current = () => { window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); window.removeEventListener("pointercancel", onCancel); window.removeEventListener("keydown", onKey); stop.current = null; };
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><p className="hidden text-sm text-muted-foreground lg:block">{b.hint}</p>
        <Button variant="ghost" size="sm" className="ml-auto text-muted-foreground" onClick={() => { put([]); save([]); }}><RotateCcw aria-hidden />{b.reset}</Button></div>
      <div ref={grid} className={cn("grid grid-flow-dense grid-cols-1 gap-4 lg:grid-cols-12", active && "select-none")} style={{ gridAutoRows: ROW }}>
        {layout.map((item, at) => {
          const m = modules.find((x) => x.id === item.id)!, chart = "nature" in m ? m : undefined;
          const types = chart ? typesFor(chart) : [], type = types.find((x) => x === item.type) ?? chart?.type ?? "bar";
          return (
            <section key={item.id} data-module={item.id} aria-label={m.title} style={{ "--w": item.w, gridRow: `span ${item.h}` } as React.CSSProperties}
              className={cn("relative flex min-w-0 flex-col rounded-xl bg-card p-4 ring-1 ring-foreground/10 lg:[grid-column:span_var(--w)]", active?.id === item.id && "z-10 opacity-90 shadow-xl ring-2 ring-primary")}>
              <div className="mb-3 flex items-start gap-1">
                <button type="button" title={b.move} aria-hidden tabIndex={-1} onPointerDown={(e) => drag(e, item, "move")} className="-ml-2 hidden h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground hover:bg-muted active:cursor-grabbing lg:flex"><GripVertical aria-hidden className="size-4" /></button>
                <div className="min-w-0 flex-1 pt-1"><h2 className="text-base leading-snug">{m.title}</h2>{chart?.note && <p className="text-xs text-muted-foreground">{chart.note}</p>}</div>
                <Menu>
                  <MenuTrigger asChild><Button variant="ghost" size="icon-sm" className="-mt-1 -mr-2 text-muted-foreground lg:mt-0" aria-label={`${b.options} ${m.title}`} title={chart ? b.chartType : b.place}><SlidersHorizontal aria-hidden /></Button></MenuTrigger>
                  <MenuContent align="end" className="max-h-[min(28rem,var(--radix-dropdown-menu-content-available-height))] overflow-y-auto">
                    {chart && <><MenuLabel>{b.chartType}</MenuLabel><DropdownMenu.RadioGroup value={type} onValueChange={(v) => edit(item.id, { type: types.find((x) => x === v) })}>{types.map((x) => <DropdownMenu.RadioItem key={x} value={x} className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-sm outline-none data-[highlighted]:bg-muted data-[state=checked]:font-semibold lg:min-h-9"><span className="flex size-4 items-center justify-center rounded-full border border-input"><DropdownMenu.ItemIndicator className="size-2 rounded-full bg-primary" /></span>{b.types[x]}</DropdownMenu.RadioItem>)}</DropdownMenu.RadioGroup><MenuLine /></>}
                    <MenuLabel>{b.place}</MenuLabel>
                    <MenuItem disabled={at === 0} onSelect={() => change(moveItem(layout, item.id, at - 1))}>{b.before}</MenuItem><MenuItem disabled={at === layout.length - 1} onSelect={() => change(moveItem(layout, item.id, at + 1))}>{b.after}</MenuItem>
                    <div className="hidden lg:block"><MenuItem disabled={item.w >= GRID.cols} onSelect={(e) => { e.preventDefault(); edit(item.id, { w: item.w + 1 }); }}>{b.wider}</MenuItem><MenuItem disabled={item.w <= GRID.minW} onSelect={(e) => { e.preventDefault(); edit(item.id, { w: item.w - 1 }); }}>{b.narrower}</MenuItem></div>
                    <MenuItem disabled={item.h >= GRID.maxH} onSelect={(e) => { e.preventDefault(); edit(item.id, { h: item.h + 1 }); }}>{b.taller}</MenuItem><MenuItem disabled={item.h <= GRID.minH} onSelect={(e) => { e.preventDefault(); edit(item.id, { h: item.h - 1 }); }}>{b.shorter}</MenuItem>
                  </MenuContent>
                </Menu>
              </div>
              <div className={cn("flex min-h-0 flex-1 flex-col", active && "pointer-events-none")}>
                {chart ? <><Chart module={chart} type={type} lang={lang} t={t} /><ChartTable module={chart} lang={lang} t={t} /></> : "table" in m ? <div className="min-h-0 flex-1 overflow-y-auto"><DataTable caption={m.title} head={m.head} rows={m.table} /></div> : "node" in m ? <div className="min-h-0 flex-1 overflow-y-auto">{m.node}</div> : null}
              </div>
              <span aria-hidden title={b.resize} onPointerDown={(e) => drag(e, item, "size")} className="absolute right-0 bottom-0 hidden size-6 cursor-nwse-resize touch-none items-end justify-end p-1.5 text-muted-foreground lg:flex"><svg viewBox="0 0 10 10" className="size-2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M9 1 1 9M9 5.5 5.5 9" /></svg></span>
            </section>
          );
        })}
      </div>
    </div>
  );
}
