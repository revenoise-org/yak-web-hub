"use client";

import { ChevronDown } from "lucide-react";
import { useSyncExternalStore } from "react";

const KEY = "hub-flyers-closed", waiting = new Set<() => void>();
let here: string | undefined;
const read = () => { if (here === undefined) { try { here = localStorage.getItem(KEY) ?? ""; } catch { here = ""; } } return here; };
const subscribe = (f: () => void) => { waiting.add(f); return () => { waiting.delete(f); }; };
const split = (v: string) => v.split(",").filter(Boolean);
/** Parte de lo último guardado, no de lo dibujado: así dos toques seguidos cuentan los dos. */
function toggle(id: string) { const ids = split(read()); here = (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]).join(","); try { localStorage.setItem(KEY, here); } catch { /* No se recuerda. */ } waiting.forEach((f) => f()); }

/** Grupo de flyers que se oculta con su título. Este navegador recuerda cuáles quedaron cerrados; lo cerrado no se dibuja. */
export function FlyerSection({ id, title, count, children }: { id: string; title: string; count: number; children: React.ReactNode }) {
  const open = !split(useSyncExternalStore(subscribe, read, () => "")).includes(id);
  return (
    <section aria-label={title}>
      <h2 className="text-lg"><button type="button" aria-expanded={open} aria-controls={`flyers-${id}`} onClick={() => toggle(id)} className="flex min-h-11 w-full items-center gap-2 border-b text-left hover:text-primary">
        <ChevronDown aria-hidden className={`size-5 shrink-0 transition-transform ${open ? "" : "-rotate-90"}`} />{title}<span className="text-sm font-normal text-muted-foreground tabular-nums">({count})</span>
      </button></h2>
      <div id={`flyers-${id}`} hidden={!open} className="mt-3">{open && children}</div>
    </section>
  );
}
