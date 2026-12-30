import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("rounded-xl bg-card text-card-foreground ring-1 ring-foreground/10", className)} {...props} />;
}

const tones = {
  neutral: "bg-secondary text-secondary-foreground", outline: "border border-input text-muted-foreground",
  strong: "bg-primary text-primary-foreground", laguna: "bg-laguna text-noche", arena: "bg-arena text-noche",
};
export type BadgeTone = keyof typeof tones;
/** Etiqueta corta. El texto siempre dice el estado; el color solo ayuda. */
export function Badge({ tone = "neutral", className, ...props }: React.ComponentProps<"span"> & { tone?: BadgeTone }) {
  return <span className={cn("inline-flex min-h-5.5 w-fit shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium", tones[tone], className)} {...props} />;
}

export function EmptyState({ icon: Icon, title, children }: { icon?: LucideIcon; title: string; children?: React.ReactNode }) {
  return <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-input px-4 py-12 text-center text-muted-foreground">{Icon && <Icon aria-hidden className="size-6 opacity-60" />}<p>{title}</p>{children}</div>;
}

/** Título de un bloque dentro de una pantalla, con sus acciones a la derecha. */
export function SectionHead({ title, note, id, children }: { title: string; note?: React.ReactNode; id?: string; children?: React.ReactNode }) {
  return <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2"><div className="min-w-0"><h2 id={id} className="text-lg">{title}</h2>{note && <p className="text-sm text-pretty text-muted-foreground">{note}</p>}</div>{children}</div>;
}
