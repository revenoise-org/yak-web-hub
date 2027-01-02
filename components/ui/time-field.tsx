"use client";

import { useState } from "react";
import { cleanTime } from "@/lib/time";

/** Hora en 24 horas. El campo de hora del navegador no sirve: pone AM/PM si el equipo está en inglés. Los dos puntos se ponen solos. */
export function TimeField({ value, defaultValue = "", onChange, onBlur, ...props }: Omit<React.ComponentProps<"input">, "type" | "value" | "defaultValue" | "onChange"> & { value?: string; defaultValue?: string; onChange?: (value: string) => void }) {
  const [own, setOwn] = useState(defaultValue), now = value ?? own;
  const put = (v: string) => { setOwn(v); onChange?.(v); };
  return <input placeholder="hh:mm" inputMode="numeric" autoComplete="off" maxLength={10} {...props} type="text" value={now}
    onChange={(e) => put(e.target.value.replace(/^(\d{2})(\d{2})$/, "$1:$2"))} onBlur={(e) => { const clean = cleanTime(now); if (clean !== now) put(clean); onBlur?.(e); }} />;
}
