"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

/** Pestañas en un renglón. En celular se recorren: la abierta siempre queda a la vista. */
export function WebTabs({ label, tabs, current }: { label: string; tabs: { id: string; name: string }[]; current: string }) {
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = nav.current, open = el?.querySelector<HTMLElement>("[aria-current]");
    if (el && open) el.scrollLeft = open.offsetLeft - el.offsetLeft - (el.clientWidth - open.offsetWidth) / 2;
  }, [current]);
  return (
    <nav ref={nav} aria-label={label} className="mb-6 flex gap-1 overflow-x-auto overflow-y-hidden border-b [scrollbar-width:none]">
      {tabs.map(({ id, name }) => <Link key={id} href={`/web/info/${id}`} aria-current={id === current ? "page" : undefined} className="flex min-h-11 shrink-0 items-center border-b-2 border-transparent px-3 text-sm font-medium text-muted-foreground hover:text-foreground aria-[current=page]:border-primary aria-[current=page]:text-foreground">{name}</Link>)}
    </nav>
  );
}
