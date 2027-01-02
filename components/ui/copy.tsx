"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

/** Copia un dato. Si el navegador no deja, el dato sigue a la vista. `button`: con la palabra, para textos largos; `name` dice qué se copia. */
export function CopyValue({ value, label, done, className, name = value, button, failed }: { value: string; label: string; done: string; className?: string; name?: string; button?: boolean; /** Aviso si no se pudo. */ failed?: string }) {
  const [ok, setOk] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(value); setOk(true); setTimeout(() => setOk(false), 1800); } catch { if (failed) toast(failed, true); } };
  if (button) return <Button type="button" variant="outline" className={className} aria-label={`${ok ? done : label}: ${name}`} onClick={copy}>{ok ? <Check aria-hidden /> : <Copy aria-hidden />}{ok ? done : label}</Button>;
  return <button type="button" aria-label={ok ? done : `${label}: ${name}`} title={ok ? done : label} onClick={copy}
    className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground lg:size-7", className)}>{ok ? <Check aria-hidden className="size-3.5" /> : <Copy aria-hidden className="size-3.5" />}</button>;
}
