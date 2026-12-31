import Link from "next/link";
import { PageIcon, StarButton } from "@/components/hub/nav";
import type { HubPage } from "@/lib/hub/pages";
import type { HubStrings } from "@/lib/i18n/hub";
import { cn } from "@/lib/utils";

/** Fichas para entrar a cada pantalla, con su estrella de favoritos. Recibe solo las permitidas. */
export function PageCards({ pages, stars, t, group = true }: { pages: HubPage[]; stars: string[]; t: HubStrings; /** Dice a qué sección pertenece. */ group?: boolean }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {pages.map((p) => (
        <li key={p.id} className="group relative flex items-start gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-shadow hover:shadow-md hover:ring-primary/50">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground"><PageIcon id={p.id} /></span>
          <div className="min-w-0 flex-1 pr-6">{group && <p className="text-xs text-muted-foreground">{p.group && t.groups[p.group]}</p>}<h3 className="text-base leading-snug"><Link href={p.path} className="after:absolute after:inset-0 after:rounded-xl">{t.pages[p.id]}</Link></h3><p className="mt-0.5 text-sm text-pretty text-muted-foreground">{t.about[p.id]}</p></div>
          <StarButton id={p.id} name={t.pages[p.id]} on={stars.includes(p.id)} t={t.shell} className={cn("absolute top-1.5 right-1.5 z-10", !stars.includes(p.id) && "lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100")} />
        </li>
      ))}
    </ul>
  );
}
