"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Languages, LogOut, Menu as MenuIcon, Moon, Newspaper, Settings, Sun, X } from "lucide-react";
import { setLang, setTheme, signOut, switchUser } from "@/app/hub/actions";
import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuLabel, MenuLine, MenuTrigger } from "@/components/ui/menu";
import { SidePanel } from "@/components/ui/side-panel";
import type { HubBrand, HubLang, Theme } from "@/lib/data/types";
import type { HubStrings } from "@/lib/i18n/hub";
import { cn } from "@/lib/utils";
import { Sidebar, type NavSection } from "./nav";

const selectClass = "h-11 lg:h-8 min-w-0 rounded-lg border border-input bg-background px-2 text-base text-foreground disabled:opacity-60 lg:text-sm";

/** Muestra el idioma al que cambia. Se usa en la entrada. */
export function LangButton({ lang }: { lang: HubLang }) {
  const [pending, start] = useTransition();
  const next = lang === "es" ? "en" : "es";
  const label = next === "es" ? "Cambiar a español" : "Switch to English";
  return <Button variant="ghost" size="icon" lang={next} aria-label={`${next.toUpperCase()}: ${label}`} title={label} disabled={pending} onClick={() => start(() => setLang(next))}>{next.toUpperCase()}</Button>;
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

export function MobileMenu({ brand, sections, favorites, t }: { brand?: HubBrand; sections: NavSection[]; favorites: string[]; t: HubStrings }) {
  const [open, setOpen] = useState(false);
  return (
    <SidePanel side="left" title={t.menu} closeLabel={t.close} open={open} onOpenChange={setOpen}
      trigger={<Button variant="ghost" size="icon" className="lg:hidden" aria-label={t.openMenu}><MenuIcon aria-hidden /></Button>}>
      <Sidebar brand={brand} sections={sections} favorites={favorites} t={t} onNavigate={() => setOpen(false)} />
    </SidePanel>
  );
}

/** Iniciales con la cuenta, el idioma y la salida. */
export function UserMenu({ name, email, level, settings, lang, t }: { name: string; email: string; level: string; settings?: string; lang: HubLang; t: HubStrings }) {
  const [pending, start] = useTransition();
  const initials = name.split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase();
  return (
    <Menu>
      <MenuTrigger aria-label={`${t.shell.account}: ${name}`} className="ml-1 flex size-11 items-center justify-center rounded-full lg:size-9"><span className="flex size-9 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground lg:size-8">{initials}</span></MenuTrigger>
      <MenuContent align="end" className="min-w-60">
        <div className="px-2 py-1.5"><p className="text-sm font-medium">{name}</p><p className="text-xs break-all text-muted-foreground">{email}</p><p className="text-xs text-muted-foreground">{level}</p></div>
        <MenuLine />
        {settings && <><MenuItem asChild><Link href={settings}><Settings aria-hidden />{t.groups.settings}</Link></MenuItem><MenuLine /></>}
        <MenuLabel className="flex items-center gap-2"><Languages aria-hidden className="size-3.5" />{t.shell.language}</MenuLabel>
        {([["es", "Español"], ["en", "English"]] as const).map(([id, label]) => <MenuItem key={id} lang={id} disabled={pending} onSelect={() => start(() => setLang(id))}><span className="flex-1">{label}</span>{lang === id && <Check aria-hidden className="size-3.5" />}</MenuItem>)}
        <MenuLine />
        <MenuItem onSelect={() => start(() => signOut())} className="text-destructive"><LogOut aria-hidden />{t.signOut}</MenuItem>
      </MenuContent>
    </Menu>
  );
}

/** Cajón del lado derecho. En computadora se abre con la pestaña pegada al borde; en celular, con el botón de arriba. */
export function WallDrawer({ t, children }: { t: HubStrings; children: React.ReactNode }) {
  const asked = useSearchParams().get("wall") === "1";
  const [open, setOpen] = useState(asked);
  const [seen, setSeen] = useState(asked);
  // Un aviso del Wall llega con ?wall=1.
  if (asked !== seen) { setSeen(asked); if (asked) setOpen(true); }
  const tab = useRef<HTMLButtonElement>(null), panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("open-wall", show);
    return () => window.removeEventListener("open-wall", show);
  }, []);
  useEffect(() => {
    if (!open) return;
    panel.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) { setOpen(false); tab.current?.focus({ preventScroll: true }); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <>
      {open && <div aria-hidden onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-noche/50 lg:hidden" />}
      <div className={cn("fixed top-0 right-0 z-40 h-dvh w-[min(26rem,92vw)] transition-[translate] duration-200 ease-out", open ? "translate-x-0" : "translate-x-full")}>
        <button ref={tab} type="button" aria-expanded={open} aria-controls="wall" aria-label={open ? t.shell.closeWall : t.wall.open} onClick={() => setOpen(!open)}
          className="absolute top-1/2 -left-9 hidden -translate-y-1/2 flex-col items-center gap-2 rounded-l-xl border border-r-0 bg-card px-2 py-4 text-xs font-medium text-muted-foreground shadow-md transition-colors hover:text-foreground lg:flex"><Newspaper aria-hidden className="size-4" /><span className="[writing-mode:vertical-rl]">{t.wall.title}</span></button>
        <aside ref={panel} id="wall" tabIndex={-1} aria-label={t.wall.title} inert={!open} className={cn("flex h-full flex-col border-l bg-card outline-none", open && "shadow-2xl")}>
          <div className="flex h-16 shrink-0 items-center gap-2 border-b pr-2 pl-5"><Newspaper aria-hidden className="size-4 text-muted-foreground" /><h2 className="flex-1 text-base">{t.wall.title}</h2><Button variant="ghost" size="icon" aria-label={t.shell.closeWall} onClick={() => { setOpen(false); tab.current?.focus({ preventScroll: true }); }}><X aria-hidden /></Button></div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5">{children}</div>
        </aside>
      </div>
    </>
  );
}
export function WallButton({ label }: { label: string }) {
  return <Button variant="ghost" size="icon" className="lg:hidden" aria-label={label} title={label} onClick={() => window.dispatchEvent(new Event("open-wall"))}><Newspaper aria-hidden /></Button>;
}
