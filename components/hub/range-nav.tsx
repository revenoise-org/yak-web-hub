import Link from "next/link";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";

/** Atajos de fechas más un periodo personalizado. Todo vive en la dirección. */
export function RangeNav({ path, param, items, current, from, to, min, max, labels }: {
  path: string; param: string; items: { value: string; label: string }[]; current: string; from: string; to: string; min?: string; max?: string; labels: { nav: string; from: string; to: string; apply: string };
}) {
  return (
    <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
      <nav aria-label={labels.nav} className="flex flex-wrap gap-1">{items.map((i) => <Button key={i.value} asChild variant={i.value === current ? "default" : "outline"}><Link href={`${path}?${param}=${i.value}`} aria-current={i.value === current ? "true" : undefined}>{i.label}</Link></Button>)}</nav>
      <form action={path} className="flex flex-wrap items-end gap-2"><input type="hidden" name={param} value="custom" />
        {([["from", from], ["to", to]] as const).map(([name, value]) => <label key={name} className="text-xs text-muted-foreground">{labels[name]}<input key={value} type="date" name={name} required defaultValue={value} min={min} max={max} className={`mt-0.5 block text-foreground ${fieldClass}`} /></label>)}
        <Button variant={current === "custom" ? "default" : "outline"}>{labels.apply}</Button></form>
    </div>
  );
}
