"use client";

import { ChevronDown } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { codeOf, COUNTRIES, HOME_COUNTRY, joinPhone, splitPhone, type PhoneParts } from "@/lib/phone";
import { cn } from "@/lib/utils";

const never = () => () => {};
/** Primero el país de la casa y luego los demás, por nombre. */
function countriesIn(lang: string) {
  const names = new Intl.DisplayNames([lang], { type: "region" }), by = new Intl.Collator(lang);
  return COUNTRIES.map((c) => ({ ...c, name: names.of(c.iso) ?? c.iso })).sort((a, b) => Number(b.iso === HOME_COUNTRY) - Number(a.iso === HOME_COUNTRY) || by.compare(a.name, b.name));
}

/** Teléfono con su código de país desplegable. Lo usan el Hub y la web. Entrega "+52 984…"; al pegar un número con "+", el país se elige solo. */
export function PhoneField({ id, name, value, defaultValue = "", onChange, lang, codeLabel, className, invalid, describedBy, autoComplete = "off" }: {
  id: string; /** Para un formulario que se envía: manda el número completo. */ name?: string; value?: string; defaultValue?: string; onChange?: (value: string) => void; lang: string; codeLabel: string; /** Estilo del campo. */ className: string; invalid?: boolean; describedBy?: string; autoComplete?: string;
}) {
  const given = value ?? defaultValue;
  const [now, setNow] = useState(() => ({ ...splitPhone(given), from: given }));
  // Si el valor cambia desde fuera, se vuelve a leer.
  if (value !== undefined && value !== now.from) setNow({ ...splitPhone(value, now.iso), from: value });
  // Los nombres de país pueden variar entre el servidor y el navegador: la lista se arma ya en el navegador.
  const ready = useSyncExternalStore(never, () => true, () => false), code = codeOf(now.iso);
  const put = (next: PhoneParts) => { const full = joinPhone(next); setNow({ ...next, from: full }); onChange?.(full); };
  return (
    <div className="flex gap-2">
      <div className={cn(className, "relative flex w-auto shrink-0 items-center gap-1 tabular-nums has-[select:focus-visible]:outline-2 has-[select:focus-visible]:outline-offset-2 has-[select:focus-visible]:outline-ring")}>
        <span aria-hidden>+{code}</span><ChevronDown aria-hidden className="size-4 opacity-70" />
        <select aria-label={codeLabel} value={now.iso} onChange={(e) => put({ iso: e.target.value, number: now.number })} className="absolute inset-0 size-full cursor-pointer bg-background text-base text-foreground opacity-0">
          {ready ? countriesIn(lang).map((c) => <option key={c.iso} value={c.iso}>{c.name} (+{c.code})</option>) : <option value={now.iso}>+{code}</option>}
        </select>
      </div>
      <input id={id} type="tel" inputMode="tel" autoComplete={autoComplete} maxLength={30} value={now.number} aria-invalid={invalid || undefined} aria-describedby={describedBy} onChange={(e) => put(splitPhone(e.target.value, now.iso))} className={cn(className, "min-w-0 flex-1")} />
      {name && <input type="hidden" name={name} value={joinPhone(now)} />}
    </div>
  );
}
