"use client";

import { useEffect, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { LogOut, Menu, MessagesSquare, Moon, Sun } from "lucide-react";
import { setLang, setTheme, signOut, switchUser } from "@/app/hub/actions";
import { Button } from "@/components/ui/button";
import { SidePanel } from "@/components/ui/side-panel";
import type { HubLang, Theme } from "@/lib/data/types";
import type { HubStrings } from "@/lib/i18n/hub";
import { HubNav, type NavGroup } from "./nav";

const selectClass = "h-11 min-w-0 rounded-lg border border-input bg-background px-2 text-base text-foreground disabled:opacity-60 lg:text-sm";

/** Muestra el idioma al que cambia. */
export function LangButton({ lang }: { lang: HubLang }) {
  const [pending, start] = useTransition();
  const next = lang === "es" ? "en" : "es";
  const label = next === "es" ? "Cambiar a español" : "Switch to English";
  return (
    <Button variant="ghost" size="icon" lang={next} aria-label={`${next.toUpperCase()}: ${label}`} title={label} disabled={pending}
      onClick={() => start(() => setLang(next))}>
      {next}
    </Button>
  );
}

export function ThemeButton({ theme, t }: { theme: Theme; t: HubStrings }) {
  const [pending, start] = useTransition();
  const next = theme === "dark" ? "light" : "dark";
  const label = next === "dark" ? t.darkMode : t.lightMode;
  return (
    <Button variant="ghost" size="icon" aria-label={label} title={label} disabled={pending} onClick={() => start(() => setTheme(next))}>
      {next === "dark" ? <Moon aria-hidden /> : <Sun aria-hidden />}
    </Button>
  );
}

export function SignOutButton({ label }: { label: string }) {
  return (
    <form action={signOut}>
      <Button variant="ghost" size="icon" aria-label={label} title={label}><LogOut aria-hidden /></Button>
    </form>
  );
}

export function DemoUserSelect({ current, options, label }: { current: string; options: { id: string; label: string }[]; label: string }) {
  const [pending, start] = useTransition();
  return (
    <label className="flex min-w-0 flex-1 items-center gap-2 font-medium sm:flex-none">
      <span className="shrink-0">{label}</span>
      <select value={current} disabled={pending} className={`${selectClass} flex-1`}
        onChange={(e) => { const next = e.target.value; start(() => switchUser(next)); }}>
        {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
    </label>
  );
}

/** `children`: idioma, modo y salir, que en celular no caben arriba. */
export function MobileMenu({ groups, t, children }: { groups: NavGroup[]; t: HubStrings; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <SidePanel side="left" title={t.menu} closeLabel={t.close} open={open} onOpenChange={setOpen}
      trigger={<Button variant="ghost" size="icon" className="lg:hidden" aria-label={t.openMenu}><Menu aria-hidden /></Button>}>
      <div className="mb-3 flex gap-1 border-b pb-3 sm:hidden">{children}</div>
      <HubNav groups={groups} label={t.menu} onNavigate={() => setOpen(false)} />
    </SidePanel>
  );
}

export function MobileWall({ t, children }: { t: HubStrings; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  // Un aviso del Wall llega con ?wall=1. En pantallas grandes ya está a la vista.
  const asked = useSearchParams().get("wall") === "1";
  useEffect(() => { if (asked && !window.matchMedia("(min-width: 80rem)").matches) setOpen(true); }, [asked]);
  return (
    <SidePanel side="right" title={t.wall.title} closeLabel={t.close} open={open} onOpenChange={setOpen}
      trigger={<Button variant="ghost" size="icon" className="xl:hidden" aria-label={t.wall.open}><MessagesSquare aria-hidden /></Button>}>
      {children}
    </SidePanel>
  );
}
