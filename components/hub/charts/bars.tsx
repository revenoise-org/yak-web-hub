import { cn } from "@/lib/utils";

/** Colores de series, validados en modo claro y oscuro. El texto nunca los usa. */
const fills = ["bg-chart-1", "bg-chart-2"] as const;

export interface BarRow { key: string; label: string; parts: number[]; text: string; tip?: string[]; note?: React.ReactNode }

export function Legend({ items }: { items: string[] }) {
  return <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">{items.map((x, i) => <li key={x} className="flex items-center gap-2"><span aria-hidden className={cn("size-3 rounded-sm", fills[i])} />{x}</li>)}</ul>;
}

/** Barras horizontales, de una o dos partes apiladas. El detalle aparece al pasar el cursor o con el teclado. */
export function Bars({ rows, legend }: { rows: BarRow[]; legend?: string[] }) {
  const max = Math.max(1, ...rows.map((r) => r.parts.reduce((a, b) => a + b, 0)));
  return (
    <div>
      {legend && legend.length > 1 && <Legend items={legend} />}
      <ul className="flex flex-col gap-1">
        {rows.map((r) => (
          <li key={r.key} tabIndex={r.tip ? 0 : undefined} className="group relative rounded-lg px-1 py-1.5 hover:bg-muted">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3"><span className="min-w-0 break-words first-letter:uppercase">{r.label}</span><span className="font-semibold tabular-nums">{r.text}</span></div>
            <div aria-hidden className="mt-1 flex h-3 gap-0.5">
              {r.parts.map((v, i) => v > 0 && <span key={i} className={cn("h-full last:rounded-r", fills[i])} style={{ width: `${(100 * v) / max}%` }} />)}
            </div>
            {r.note && <div className="mt-1 text-sm">{r.note}</div>}
            {r.tip && <div role="tooltip" className="pointer-events-none absolute right-0 bottom-full z-10 hidden max-w-full rounded-lg border bg-popover p-3 text-sm text-popover-foreground shadow-lg group-hover:block group-focus:block"><strong className="block">{r.label}</strong>{r.tip.map((x) => <span key={x} className="block">{x}</span>)}</div>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** La misma información en tabla, para leerla sin la gráfica. */
export function DataTable({ head, rows, caption }: { head: string[]; rows: (string | React.ReactNode)[][]; caption: string }) {
  return (
    <div className="overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full text-left text-sm"><caption className="sr-only">{caption}</caption>
        <thead><tr className="border-b">{head.map((h) => <th key={h} scope="col" className="px-4 py-2.5 font-medium whitespace-nowrap text-muted-foreground">{h}</th>)}</tr></thead>
        <tbody className="divide-y">{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={cn("px-4 py-2.5 align-top tabular-nums", j === 0 && "min-w-32 font-medium first-letter:uppercase")}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
export function TableToggle({ label, children }: { label: string; children: React.ReactNode }) {
  return <details className="mt-3"><summary className="flex min-h-11 w-fit cursor-pointer items-center text-sm font-medium underline underline-offset-4">{label}</summary>{children}</details>;
}

/** Cifras de cabecera, en una sola rejilla. */
export function Stats({ items }: { items: { label: string; value: string; note?: React.ReactNode }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
      {items.map((i) => <div key={i.label} className="min-w-0 rounded-xl bg-card p-4 ring-1 ring-foreground/10"><dt className="text-sm text-muted-foreground">{i.label}</dt><dd><span className="block font-heading text-2xl font-extrabold break-words tabular-nums sm:text-3xl">{i.value}</span>{i.note && <span className="mt-1 block text-sm">{i.note}</span>}</dd></div>)}
    </dl>
  );
}
