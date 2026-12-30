"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { readNotifications } from "@/app/hub/web-actions";
import { Button } from "@/components/ui/button";
import { SidePanel } from "@/components/ui/side-panel";
import type { HubStrings } from "@/lib/i18n/hub";

export interface BellItem { id: string; text: string; path: string; when: string; unread: boolean }

export function NotificationBell({ items, t, closeLabel }: { items: BellItem[]; t: HubStrings["notifications"]; closeLabel: string }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const unread = items.filter((i) => i.unread).length;

  // Al volver a la pestaña busca avisos nuevos, sin consultar todo el tiempo.
  useEffect(() => {
    const check = () => { if (document.visibilityState === "visible") router.refresh(); };
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, [router]);

  return (
    <SidePanel side="right" title={t.title} closeLabel={closeLabel} open={open} onOpenChange={setOpen}
      trigger={
        <Button variant="ghost" size="icon" className="relative" aria-label={`${t.open}${unread ? `, ${unread} ${t.unread}` : ""}`} title={t.title}>
          <Bell aria-hidden />
          {unread > 0 && <span aria-hidden className="absolute top-0.5 right-0 min-w-4 rounded-full bg-atardecer px-1 text-center text-[0.65rem] leading-4 font-semibold text-noche">{unread > 9 ? "9+" : unread}</span>}
        </Button>
      }>
      {!items.length && <p className="text-muted-foreground">{t.empty}</p>}
      {unread > 0 && <Button variant="outline" className="mb-3 w-full" disabled={pending} onClick={() => start(() => readNotifications())}>{t.readAll}</Button>}
      <ul className="divide-y">
        {items.map((i) => (
          <li key={i.id}>
            <Link href={i.path} className="flex gap-3 rounded-lg px-2 py-3 hover:bg-muted"
              onClick={() => { setOpen(false); if (i.unread) start(() => readNotifications(i.id)); }}>
              <span aria-hidden className={`mt-2 size-2 shrink-0 rounded-full ${i.unread ? "bg-atardecer" : ""}`} />
              <span className="min-w-0">
                <span className={`block break-words ${i.unread ? "font-semibold" : ""}`}>{i.text}{i.unread && <span className="sr-only"> ({t.unread})</span>}</span>
                <span className="text-sm text-muted-foreground">{i.when}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </SidePanel>
  );
}
