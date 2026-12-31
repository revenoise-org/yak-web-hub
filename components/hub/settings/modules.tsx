"use client";

import { useOptimistic, useTransition } from "react";
import { saveModulesAction } from "@/app/hub/settings-actions";
import { PageIcon } from "@/components/hub/nav";
import { Card } from "@/components/ui/surface";
import { toast } from "@/components/ui/toast";
import { MODULE_GROUPS, MODULES } from "@/lib/hub/modules";
import type { HubStrings } from "@/lib/i18n/hub";
import { cn } from "@/lib/utils";

/** Prende y apaga secciones y pantallas del Hub. Guarda al momento. */
export function ModulesForm({ off: saved, t: all }: { off: string[]; t: HubStrings }) {
  const t = all.modules;
  const [off, show] = useOptimistic(saved);
  const [pending, start] = useTransition();
  const set = (id: string, on: boolean) => start(async () => {
    const next = on ? off.filter((x) => x !== id) : [...off, id];
    show(next);
    try { await saveModulesAction(next); toast(all.records.saved); } catch { toast(all.records.failed, true); }
  });
  const toggle = (id: string, label: string, locked = false) => (
    <input type="checkbox" role="switch" aria-label={label} checked={!off.includes(id)} disabled={pending || locked} onChange={(e) => set(id, e.target.checked)} className="size-5 shrink-0 accent-primary disabled:opacity-50" />
  );
  return (
    <div className="flex flex-col gap-6">
      <p className="max-w-prose text-sm text-muted-foreground">{t.intro}</p>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {MODULE_GROUPS.map((g) => {
          const closed = off.includes(g);
          return (
            <li key={g}><Card className="h-full p-4">
              <label className="flex min-h-11 items-center gap-3 border-b pb-3"><span className="min-w-0 flex-1"><span className="block font-heading font-bold">{all.groups[g]}</span><span className="block text-sm text-muted-foreground">{closed ? t.off : t.on}</span></span>{toggle(g, all.groups[g])}</label>
              <ul className={cn("mt-2", closed && "opacity-60")}>{MODULES[g].map((id) => (
                <li key={id}><label className="flex min-h-11 items-center gap-3 text-sm lg:min-h-9"><PageIcon id={id} className="text-muted-foreground" /><span className="min-w-0 flex-1">{all.pages[id]}</span>{toggle(id, `${all.groups[g]}: ${all.pages[id]}`, closed)}</label></li>
              ))}</ul>
            </Card></li>
          );
        })}
        <li><Card className="p-4"><label className="flex min-h-11 items-center gap-3"><span className="min-w-0 flex-1"><span className="block font-heading font-bold">Wall</span><span className="block text-sm text-muted-foreground">{t.wall}</span></span>{toggle("wall", "Wall")}</label></Card></li>
      </ul>
      <p className="max-w-prose text-sm text-muted-foreground">{t.note}</p>
    </div>
  );
}
