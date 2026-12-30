"use client";

import { useState } from "react";
import { BedDouble, Users } from "lucide-react";
import { Stats } from "@/components/hub/charts/bars";
import { fieldClass } from "@/components/ui/field";
import { Badge, Card, EmptyState } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
import { ViewToggle, type ViewMode } from "@/components/ui/view-toggle";
import type { HubStrings } from "@/lib/i18n/hub";

export interface RoomRow { id: string; name: string; shared: boolean; units: number; people: number; price: string; /** Libres todas las noches del periodo. */ free: number; average: number }

/** Cuartos con lo que queda libre en las fechas elegidas. Los filtros se combinan y las cifras de arriba los siguen. */
export function RoomsView({ rooms, nights, t }: { rooms: RoomRow[]; nights: number; t: HubStrings }) {
  const [view, setView] = useState<ViewMode>("cards"), [kind, setKind] = useState(""), [space, setSpace] = useState("");
  const o = t.ops, k = t.columns;
  const shown = rooms.filter((r) => (!kind || r.shared === (kind === "shared")) && (!space || r.free > 0 === (space === "free")));
  const sum = (shared: boolean) => { const list = shown.filter((r) => r.shared === shared); return { free: list.reduce((n, r) => n + r.free, 0), units: list.reduce((n, r) => n + r.units, 0) }; };
  const priv = sum(false), beds = sum(true), note = nights > 1 ? o.allNights : undefined;
  const free = (r: RoomRow) => <Badge tone={r.free === 0 ? "outline" : r.free <= r.units * 0.25 ? "arena" : "laguna"}>{r.free ? `${r.free} ${o.ofTotal} ${r.units}` : o.full}</Badge>;
  const average = (r: RoomRow) => nights > 1 && <span className="text-sm text-muted-foreground">{r.average} {o.average}</span>;
  return (
    <div>
      <Stats items={[...(kind !== "shared" ? [{ label: o.freeRooms, value: `${priv.free} ${o.ofTotal} ${priv.units}`, note }] : []), ...(kind !== "private" ? [{ label: o.freeBeds, value: `${beds.free} ${o.ofTotal} ${beds.units}`, note }] : [])]} />
      <div className="my-5 flex flex-wrap items-center gap-2">
        <label className="min-w-0 flex-1 basis-40 sm:max-w-56"><span className="sr-only">{k.type}</span><select value={kind} onChange={(e) => setKind(e.target.value)} className={fieldClass}><option value="">{k.type}: {t.shell.all.toLowerCase()}</option><option value="private">{o.private}</option><option value="shared">{o.shared}</option></select></label>
        <label className="min-w-0 flex-1 basis-40 sm:max-w-56"><span className="sr-only">{k.free}</span><select value={space} onChange={(e) => setSpace(e.target.value)} className={fieldClass}><option value="">{k.free}: {t.shell.all.toLowerCase()}</option><option value="free">{o.onlyFree}</option><option value="full">{o.isFull}</option></select></label>
        <ViewToggle value={view} labels={t.shell} onChange={setView} />
      </div>
      {!shown.length ? <EmptyState icon={BedDouble} title={t.records.noMatch} /> : view === "cards" ? (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{shown.map((r) => (
          <li key={r.id}><Card className="flex h-full flex-col gap-3 p-4">
            <div className="flex items-start justify-between gap-3"><h2 className="text-base">{r.name}</h2><Badge>{r.shared ? o.shared : o.private}</Badge></div>
            <div aria-hidden className="flex h-2 overflow-hidden rounded-full bg-muted"><span className="bg-chart-1" style={{ width: `${(100 * r.free) / Math.max(1, r.units)}%` }} /></div>
            <p className="flex flex-wrap items-center gap-2"><span className="text-sm">{k.free}:</span>{free(r)}{average(r)}</p>
            <div className="mt-auto flex flex-wrap items-end justify-between gap-2 border-t pt-3 text-sm"><span className="inline-flex items-center gap-1.5 text-muted-foreground">{r.shared ? <><BedDouble aria-hidden className="size-4" />{r.units} {o.beds}</> : <><Users aria-hidden className="size-4" />{r.people} {o.people}</>}</span>
              <span><strong className="text-base tabular-nums">{r.price}</strong> <span className="text-muted-foreground">{r.shared ? o.perBed : ""} {o.perNight}</span></span></div>
          </Card></li>))}</ul>
      ) : (
        <Table label={t.pages.ops_rooms} head={[{ label: k.name }, { label: k.type }, { label: k.free }, { label: k.people }, { label: k.from, className: "text-right" }]}>
          {shown.map((r) => <Row key={r.id}><Cell className="font-medium">{r.name}</Cell><Cell label={k.type}>{r.shared ? o.shared : o.private}</Cell><Cell label={k.free}><span className="inline-flex flex-wrap items-center gap-2">{free(r)}{average(r)}</span></Cell><Cell label={k.people}>{r.shared ? undefined : r.people}</Cell>
            <Cell label={k.from} className="md:text-right"><strong className="tabular-nums">{r.price}</strong> <span className="text-muted-foreground">{r.shared ? o.perBed : ""} {o.perNight}</span></Cell></Row>)}
        </Table>
      )}
    </div>
  );
}
