import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Tabla del Hub. En celular cada fila se vuelve una ficha con el nombre de cada dato, sin desplazarse de lado.
 * Los `role` conservan la tabla para lectores de pantalla aunque cambie el acomodo.
 */
export function Table({ head, label, children, className }: { head: { label: string; className?: string; /** Encabezado solo para lectores de pantalla. */ quiet?: boolean; /** Si viene, el encabezado ordena la tabla. */ onSort?: () => void; sorted?: "ascending" | "descending" }[]; label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("relative rounded-xl md:overflow-x-auto md:bg-card md:ring-1 md:ring-foreground/10", className)}>
      <table role="table" aria-label={label} className="w-full text-left text-sm max-md:block">
        <thead role="rowgroup" className="max-md:sr-only"><tr role="row" className="border-b">{head.map((h) => <th key={h.label} role="columnheader" scope="col" aria-sort={h.sorted} className={cn("h-10 px-3 font-medium whitespace-nowrap text-muted-foreground first:pl-4 last:pr-4", h.className)}>{h.quiet ? <span className="sr-only">{h.label}</span> : h.onSort ? <button type="button" onClick={h.onSort} className="-mx-1 inline-flex min-h-9 items-center gap-1 rounded-md px-1 hover:text-foreground">{h.label}{h.sorted === "ascending" ? <ArrowUp aria-hidden className="size-3.5" /> : h.sorted ? <ArrowDown aria-hidden className="size-3.5" /> : <ArrowUpDown aria-hidden className="size-3.5 opacity-40" />}</button> : h.label}</th>)}</tr></thead>
        <tbody role="rowgroup" className="max-md:flex max-md:flex-col max-md:gap-3">{children}</tbody>
      </table>
    </div>
  );
}
export function Row({ className, ...props }: React.ComponentProps<"tr">) {
  return <tr role="row" className={cn("transition-colors hover:bg-muted/50 max-md:block max-md:rounded-xl max-md:bg-card max-md:p-4 max-md:ring-1 max-md:ring-foreground/10 md:border-b md:last:border-0", className)} {...props} />;
}
/** `label`: nombre del dato en celular. Sin valor muestra una raya. */
export function Cell({ label, className, children, ...props }: React.ComponentProps<"td"> & { label?: string }) {
  const empty = children === undefined || children === null || children === "";
  return (
    <td role="cell" className={cn("px-3 py-2.5 align-middle first:pl-4 last:pr-4 max-md:block max-md:px-0 max-md:py-1 max-md:first:pl-0 max-md:last:pr-0", empty && "max-md:hidden", className)} {...props}>
      {label && <span aria-hidden className="mr-2 text-muted-foreground md:hidden">{label}:</span>}
      {empty ? <span className="text-muted-foreground">—</span> : children}
    </td>
  );
}
