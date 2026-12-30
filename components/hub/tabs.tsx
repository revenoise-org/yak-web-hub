import Link from "next/link";

/** Pestañas que viven en la dirección, para compartir el enlace. */
export function Tabs({ items, label }: { items: { href: string; label: string; active: boolean }[]; label: string }) {
  return (
    <nav aria-label={label} className="mb-5 flex w-fit max-w-full flex-wrap gap-0.5 rounded-xl bg-muted p-1">
      {items.map((i) => <Link key={i.href} href={i.href} aria-current={i.active ? "page" : undefined} className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-sm lg:min-h-8">{i.label}</Link>)}
    </nav>
  );
}
