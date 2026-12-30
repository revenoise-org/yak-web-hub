"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { fieldClass } from "./field";

/** Etiquetas libres. Se agregan con Enter o coma, y sugiere las que ya existen. */
export function TagInput({ id, value, onChange, suggestions = [], removeLabel, placeholder }: { id: string; value: string[]; onChange: (tags: string[]) => void; suggestions?: string[]; removeLabel: string; placeholder: string }) {
  const [text, setText] = useState("");
  const add = (raw: string) => {
    const next = raw.split(",").map((x) => x.trim()).filter((x) => x && !value.some((v) => v.toLowerCase() === x.toLowerCase()));
    if (next.length) onChange([...value, ...next]);
    setText("");
  };
  return (
    <div className="mt-1">
      {value.length > 0 && <ul className="mb-2 flex flex-wrap gap-1.5">{value.map((x) => <li key={x} className="inline-flex items-center gap-1 rounded-full bg-secondary py-0.5 pr-0.5 pl-3 text-sm">{x}<button type="button" aria-label={`${removeLabel}: ${x}`} onClick={() => onChange(value.filter((v) => v !== x))} className="flex size-8 items-center justify-center rounded-full hover:bg-muted-foreground/20 lg:size-6"><X aria-hidden className="size-3.5" /></button></li>)}</ul>}
      <input id={id} value={text} maxLength={60} placeholder={placeholder} list={`${id}-list`} autoComplete="off" onChange={(e) => (e.target.value.includes(",") || (suggestions.includes(e.target.value) && !(e.nativeEvent as InputEvent).data) ? add(e.target.value) : setText(e.target.value))}
        onKeyDown={(e) => { if (e.key === "Enter" && text.trim()) { e.preventDefault(); add(text); } else if (e.key === "Backspace" && !text && value.length) onChange(value.slice(0, -1)); }} onBlur={() => text.trim() && add(text)} className={fieldClass} />
      <datalist id={`${id}-list`}>{suggestions.filter((s) => !value.includes(s)).map((s) => <option key={s} value={s} />)}</datalist>
    </div>
  );
}
