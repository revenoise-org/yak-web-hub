"use client";

import { useRef, useState, useTransition } from "react";
import { Check, ChevronDown, Plus } from "lucide-react";
import { Popover } from "radix-ui";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { fieldClass } from "./field";

export interface PickerOption { value: string; label: string }
/** Lista desplegable. Con `onAdd`, termina con un "+" para crear una opción sin salir del menú. */
export function Picker({ id, label, options, value, onChange, onAdd, none, clearable, text, invalid, describedBy }: {
  id: string; label: string; options: PickerOption[]; value?: string; onChange: (value: string | undefined) => void;
  onAdd?: (name: string) => Promise<PickerOption | null>; none: string; clearable?: boolean; text: { add: string; name: string; save: string; failed: string }; invalid?: boolean; describedBy?: string;
}) {
  const [open, setOpen] = useState(false), [adding, setAdding] = useState(false), [name, setName] = useState(""), [failed, setFailed] = useState(false);
  const [extra, setExtra] = useState<PickerOption[]>([]);
  const [pending, start] = useTransition();
  const list = useRef<HTMLDivElement>(null);
  const all = [...options, ...extra.filter((x) => !options.some((o) => o.value === x.value))];
  const current = all.find((o) => o.value === value);
  const show = (next: boolean) => { setOpen(next); if (!next) { setAdding(false); setName(""); setFailed(false); } };
  const pick = (v?: string) => { onChange(v); show(false); };
  const add = () => name.trim() && start(async () => {
    setFailed(false);
    try { const made = await onAdd!(name); if (!made) return setFailed(true); setExtra((x) => [...x, made]); pick(made.value); } catch { setFailed(true); }
  });
  const move = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step || !list.current) return;
    e.preventDefault();
    const items = [...list.current.querySelectorAll<HTMLElement>("button")], at = items.indexOf(document.activeElement as HTMLElement);
    items[(at + step + items.length) % items.length]?.focus();
  };
  const row = "flex min-h-11 w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm outline-none hover:bg-muted focus-visible:bg-muted lg:min-h-9";
  return (
    <Popover.Root open={open} onOpenChange={show} modal>
      <Popover.Trigger id={id} type="button" aria-label={`${label}: ${current?.label ?? none}`} aria-invalid={invalid} aria-describedby={describedBy} className={cn(fieldClass, "mt-1 flex items-center justify-between gap-2 text-left")}>
        <span className={cn("truncate", !current && "text-muted-foreground")}>{current?.label ?? none}</span><ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="start" sideOffset={4} collisionPadding={12} aria-label={label} onKeyDown={move} className="z-[60] flex max-h-[min(22rem,var(--radix-popover-content-available-height))] w-[max(14rem,var(--radix-popover-trigger-width))] flex-col rounded-xl bg-popover text-popover-foreground shadow-lg ring-1 ring-foreground/10">
          <div ref={list} className="min-h-0 overflow-y-auto p-1.5">
            {clearable && <button type="button" className={cn(row, "text-muted-foreground")} onClick={() => pick(undefined)}>{none}</button>}
            {all.map((o) => <button key={o.value} type="button" aria-pressed={o.value === value} className={row} onClick={() => pick(o.value)}><span className="min-w-0 flex-1 break-words">{o.label}</span>{o.value === value && <Check aria-hidden className="size-4 shrink-0" />}</button>)}
          </div>
          {onAdd && <div className="border-t p-1.5">
            {adding ? (
              <div className="flex gap-1.5 p-1"><input autoFocus value={name} maxLength={60} aria-label={text.name} placeholder={text.name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} className={cn(fieldClass, "min-w-0 flex-1")} /><Button type="button" disabled={pending || !name.trim()} onClick={add}>{text.save}</Button></div>
            ) : <button type="button" className={cn(row, "font-medium")} onClick={() => setAdding(true)}><Plus aria-hidden className="size-4" />{text.add}</button>}
            {failed && <p role="alert" className="px-2 pb-1 text-sm text-destructive">{text.failed}</p>}
          </div>}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
