"use client";

import { useState } from "react";
import { isTime, timeOptions } from "@/lib/time";

/** Hora en 24 horas, de una lista cada 15 minutos: no se puede escribir otra cosa. El campo de hora del navegador no sirve: pone AM/PM si el equipo está en inglés. */
export function TimeField({ value, defaultValue = "", onChange, from, until, ...props }: Omit<React.ComponentProps<"select">, "value" | "defaultValue" | "onChange" | "children"> & { value?: string; defaultValue?: string; onChange?: (value: string) => void; /** Solo entre estas horas. */ from?: string; until?: string }) {
  const [own, setOwn] = useState(defaultValue), now = value ?? own;
  return (
    <select {...props} value={isTime(now) ? now : ""} onChange={(e) => { setOwn(e.target.value); onChange?.(e.target.value); }}>
      <option value="">--:--</option>
      {timeOptions({ from, until, keep: now }).map((h) => <option key={h}>{h}</option>)}
    </select>
  );
}
