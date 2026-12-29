"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { SidePanel } from "@/components/ui/side-panel";

export function MobileNav({ items, title, closeLabel }: { items: { href: string; label: string }[]; title: string; closeLabel: string }) {
  const [open, setOpen] = useState(false);
  return (
    <SidePanel side="left" title={title} closeLabel={closeLabel} open={open} onOpenChange={setOpen}
      trigger={<button aria-label={title} className="flex size-11 items-center justify-center rounded-lg hover:bg-agua xl:hidden"><Menu aria-hidden /></button>}>
      <nav aria-label={title}>
        {items.map((i) => <Link key={i.href} href={i.href} onClick={() => setOpen(false)} className="block py-2.5 font-heading text-2xl font-bold">{i.label}</Link>)}
      </nav>
    </SidePanel>
  );
}
