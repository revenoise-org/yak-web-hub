import Link from "next/link";

/** Pestañas que viven en la dirección, para compartir el enlace. */
export function Tabs({ items, label }: { items: { href: string; label: string; active: boolean }[]; label: string }) {
  return (
    <nav aria-label={label} className="my-5 flex flex-wrap gap-1">
      {items.map((i) => <Link key={i.href} href={i.href} aria-current={i.active ? "page" : undefined} className="flex min-h-11 items-center rounded-lg px-3 font-medium hover:bg-muted aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground">{i.label}</Link>)}
    </nav>
  );
}
