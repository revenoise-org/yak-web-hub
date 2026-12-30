"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

/** Aviso breve abajo a la derecha: "Guardado", "Borrado". */
let current: { text: string; bad?: boolean; key: number } | null = null;
let timer: ReturnType<typeof setTimeout>;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
export function toast(text: string, bad?: boolean) {
  clearTimeout(timer);
  current = { text, bad, key: Date.now() };
  emit();
  timer = setTimeout(() => { current = null; emit(); }, bad ? 8000 : 3500);
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function Toaster() {
  const t = useSyncExternalStore(subscribe, () => current, () => null);
  return <div role="status" className="pointer-events-none fixed right-4 bottom-4 z-[60] max-w-[calc(100vw-2rem)]">{t && <p key={t.key} className={cn("animate-in rounded-xl px-4 py-3 text-sm font-medium shadow-lg duration-200 fade-in-0 slide-in-from-bottom-2", t.bad ? "bg-destructive text-background" : "bg-primary text-primary-foreground")}>{t.text}</p>}</div>;
}
