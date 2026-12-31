"use client";

import { useSyncExternalStore } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MENU_COOKIE } from "@/lib/hub/menu";
import { cn } from "@/lib/utils";

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const isHidden = () => document.cookie.split("; ").includes(`${MENU_COOKIE}=hidden`);
/** `initial` lo lee el servidor, para que el menú no aparezca y desaparezca al cargar. */
const useHidden = (initial: boolean) => useSyncExternalStore(subscribe, isHidden, () => initial);

/** El menú fijo de computadora. En celular y tableta se usa `MobileMenu`. */
export function SideNav({ initial, children }: { initial: boolean; children: React.ReactNode }) {
  return <aside id="side-nav" className={cn("sticky top-0 hidden h-dvh w-64 shrink-0 overflow-y-auto border-r bg-card px-4 py-6", !useHidden(initial) && "lg:block")}>{children}</aside>;
}

export function SideNavToggle({ initial, labels }: { initial: boolean; labels: { show: string; hide: string } }) {
  const hidden = useHidden(initial), label = hidden ? labels.show : labels.hide, Icon = hidden ? PanelLeftOpen : PanelLeftClose;
  const toggle = () => { document.cookie = `${MENU_COOKIE}=${hidden ? "shown" : "hidden"}; path=/; max-age=31536000; samesite=lax`; listeners.forEach((fn) => fn()); };
  return <Button variant="ghost" size="icon" className="max-lg:hidden lg:-ml-4" aria-label={label} title={label} aria-expanded={!hidden} aria-controls="side-nav" onClick={toggle}><Icon aria-hidden /></Button>;
}
