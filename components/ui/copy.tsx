"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

/** Copia un dato. Si el navegador no deja, el dato sigue a la vista. */
export function CopyValue({ value, label, done, className }: { value: string; label: string; done: string; className?: string }) {
  const [ok, setOk] = useState(false);
  return <button type="button" aria-label={ok ? done : `${label}: ${value}`} title={ok ? done : label} onClick={async () => { try { await navigator.clipboard.writeText(value); setOk(true); setTimeout(() => setOk(false), 1800); } catch { /* Se copia a mano. */ } }}
    className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground lg:size-7", className)}>{ok ? <Check aria-hidden className="size-3.5" /> : <Copy aria-hidden className="size-3.5" />}</button>;
}
