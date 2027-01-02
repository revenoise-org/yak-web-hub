"use client";

import { useEffect, useOptimistic, useState, useSyncExternalStore, useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard,
  Activity, BadgePercent, BarChart3, BedDouble, Blocks, CalendarCheck, CalendarDays, Check, ChevronsUpDown, ChartNoAxesCombined, CircleGauge, ClipboardList, ConciergeBell, Contact, FileText, FolderOpen, Globe, Home, KeyRound, LayoutGrid,
  Lightbulb, Link2, ListChecks, type LucideIcon, Megaphone, MessageSquareText, MoonStar, Music, Palette, PencilRuler, Send, Settings, Share2, ShieldCheck, Sparkles, Star, Sun, SwatchBook, Trophy, UserCog, Users, Utensils, Wine,
} from "lucide-react";
import { toggleFavorite } from "@/app/hub/actions";
import { HubMark } from "@/components/hub/hub-mark";
import { Menu, MenuContent, MenuItem, MenuLabel, MenuTrigger } from "@/components/ui/menu";
import type { HubBrand } from "@/lib/data/types";
import { HUB_NAME } from "@/lib/hub/appearance";
import type { GroupId, HubPageId } from "@/lib/hub/pages";
import type { HubStrings } from "@/lib/i18n/hub";
import { publicPath } from "@/lib/routing";
import { cn } from "@/lib/utils";

const pageIcons: Record<HubPageId, LucideIcon> = {
  home: Home, branding: Palette, links: Link2, messages: MessageSquareText, contacts: Contact, minutes: FileText,
  agenda_week: CalendarDays, agenda_activities: Sun, agenda_events: MoonStar, agenda_talent: Music, agenda_promos: Wine, agenda_results: Trophy, agenda_flyers: Clapperboard,
  ops_promotions: BadgePercent, ops_rooms: BedDouble, ops_availability: CalendarCheck, table_reservations: Utensils,
  metrics_web: BarChart3, metrics_ads: Megaphone, metrics_organic: Share2, metrics_operation: CircleGauge, metrics_reports: Sparkles,
  request_new: Send, request_status: ClipboardList, web_info: ConciergeBell, web_editor: PencilRuler,
  settings_users: Users, settings_levels: ShieldCheck, settings_lists: ListChecks, settings_account: UserCog, settings_appearance: SwatchBook, settings_modules: Blocks, settings_innovation: Lightbulb, settings_keys: KeyRound, settings_tracking: ChartNoAxesCombined, settings_monitoring: Activity,
};
const sectionIcons: Record<GroupId, LucideIcon> = { docs: FolderOpen, metrics: BarChart3, agenda: CalendarDays, operations: BedDouble, web: Globe, settings: Settings };

export interface NavItem { id: HubPageId; href: string; label: string }
export interface NavSection { id: GroupId; href: string; label: string; items: NavItem[] }

export function PageIcon({ id, className }: { id: HubPageId; className?: string }) {
  const Icon = pageIcons[id];
  return <Icon aria-hidden className={cn("size-4.5 shrink-0", className)} />;
}

const isOpen = (current: string, href: string) => current === href || current.startsWith(`${href}/`);
/** La pantalla abierta. Entre "/web/request" y "/web/requests" gana la que coincide completa. */
function useCurrent(sections: NavSection[]) {
  const path = publicPath(usePathname());
  const section = sections.find((s) => path === s.href || s.items.some((i) => isOpen(path, i.href)));
  return { path, section, item: section?.items.find((i) => isOpen(path, i.href)) };
}

/** Nombre de la pantalla en la barra de arriba. Si la persona no puede abrirla, no dice nada. */
export function PageTitle({ sections, home }: { sections: NavSection[]; home: string }) {
  const { path, section, item } = useCurrent(sections);
  const title = path === "/" ? home : item?.label ?? (path === section?.href ? section.label : undefined);
  return title ? <h1 className="min-w-0 flex-1 truncate text-lg">{title}</h1> : <span className="flex-1" />;
}

const KEY = "yak-hub-section", noop = () => () => {};
const stored = () => { try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; } };
const remember = (id: string) => { try { localStorage.setItem(KEY, id); } catch { /* No se recuerda. */ } };

/** El selector sigue a la página abierta; en Home se queda en la última sección usada. */
function useSection(sections: NavSection[]) {
  const { path, section, item } = useCurrent(sections);
  const last = useSyncExternalStore(noop, stored, () => "");
  const [picked, setPicked] = useState<{ id: string; path: string } | null>(null);
  const id = picked?.path === path ? picked.id : (section?.id ?? picked?.id ?? last);
  useEffect(() => { if (section) remember(section.id); }, [section]);
  return { active: sections.find((s) => s.id === id) ?? sections[0], current: item, path, pick: (next: string) => { setPicked({ id: next, path }); remember(next); } };
}

export function StarButton({ id, name, on, t, className }: { id: string; name: string; on: boolean; t: HubStrings["shell"]; className?: string }) {
  const [, start] = useTransition();
  const [shown, setShown] = useOptimistic(on);
  const label = shown ? t.removeFavorite : t.addFavorite;
  return <button type="button" aria-pressed={shown} aria-label={`${label}: ${name}`} title={label} onClick={() => start(async () => { setShown(!shown); await toggleFavorite(id, !shown); })}
    className={cn("flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-opacity hover:text-foreground lg:size-8", shown && "text-foreground", className)}><Star aria-hidden className={cn("size-4", shown && "fill-atardecer text-atardecer")} /></button>;
}

/** Logo, selector de sección y solo las páginas de esa sección. */
export function Sidebar({ brand, sections, favorites, t, onNavigate }: { brand?: HubBrand; sections: NavSection[]; favorites: string[]; t: HubStrings; onNavigate?: () => void }) {
  const { active, current, path, pick } = useSection(sections);
  const name = brand?.name ?? HUB_NAME;
  const starred = sections.flatMap((s) => s.items).filter((i) => favorites.includes(i.id));
  if (!active) return null;
  const Icon = sectionIcons[active.id];
  const link = "flex min-h-11 items-center gap-3 rounded-xl py-2 pr-9 pl-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground lg:min-h-9";
  const row = (item: NavItem) => (
    <li key={item.id} className="group relative">
      <Link href={item.href} onClick={onNavigate} aria-current={current?.id === item.id ? "page" : undefined} className={link}><PageIcon id={item.id} />{item.label}</Link>
      <StarButton id={item.id} name={item.label} on={favorites.includes(item.id)} t={t.shell} className={cn("absolute top-1/2 right-0.5 -translate-y-1/2", !favorites.includes(item.id) && "lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100")} />
    </li>
  );
  const heading = "mb-1 px-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase";
  return (
    <div className="flex flex-col gap-4">
      <Link href="/" onClick={onNavigate} aria-label={`${name}, Home`} className="flex min-h-11 items-center gap-2.5 px-2"><HubMark brand={brand} className="h-8" />{!brand?.hideName && <span className="min-w-0 truncate font-heading text-lg font-extrabold">{name}</span>}</Link>
      {sections.length > 1 && (
        <Menu>
          <MenuTrigger aria-label={`${t.shell.changeSection}: ${active.label}`} className="flex h-11 w-full items-center gap-2.5 rounded-lg px-2 text-left ring-1 ring-border transition-colors hover:bg-muted data-[state=open]:bg-muted lg:h-9">
            <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" /><span className="min-w-0 flex-1 truncate text-sm font-semibold">{active.label}</span><ChevronsUpDown aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
          </MenuTrigger>
          <MenuContent align="start" className="w-56"><MenuLabel>{t.shell.sections}</MenuLabel>
            {sections.map((s) => { const SIcon = sectionIcons[s.id], on = s.id === active.id; return <MenuItem key={s.id} asChild onSelect={() => { pick(s.id); onNavigate?.(); }} className={cn(on && "font-medium")}><Link href={s.href} aria-current={on || undefined}><SIcon aria-hidden /><span className="flex-1">{s.label}</span>{on && <Check aria-hidden className="size-3.5" />}</Link></MenuItem>; })}
          </MenuContent>
        </Menu>
      )}
      <nav aria-label={`${t.menu}: ${active.label}`}><ul className="flex flex-col gap-0.5"><li><Link href={active.href} onClick={onNavigate} aria-current={path === active.href ? "page" : undefined} className={link}><LayoutGrid aria-hidden className="size-4.5 shrink-0" />{t.shell.overview}</Link></li>{active.items.map(row)}</ul></nav>
      {starred.length > 0 && <nav aria-label={t.shell.favorites} className="border-t pt-4"><p className={heading}>{t.shell.favorites}</p><ul className="flex flex-col gap-0.5">{starred.map(row)}</ul></nav>}
    </div>
  );
}
