"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity, BadgePercent, BarChart3, BedDouble, CalendarCheck, CalendarDays, CircleGauge, ClipboardList, Contact, FileText, Home, KeyRound,
  Link2, type LucideIcon, Megaphone, MoonStar, Palette, PencilRuler, Send, Share2, ShieldCheck, Sun, Trophy, Users, Utensils, Wine,
} from "lucide-react";
import type { HubPageId } from "@/lib/hub/pages";
import { publicPath } from "@/lib/routing";
import { cn } from "@/lib/utils";

export const pageIcons: Record<HubPageId, LucideIcon> = {
  home: Home, branding: Palette, links: Link2, contacts: Contact, minutes: FileText,
  agenda_week: CalendarDays, agenda_activities: Sun, agenda_events: MoonStar, agenda_promos: Wine, agenda_results: Trophy,
  ops_promotions: BadgePercent, ops_rooms: BedDouble, ops_availability: CalendarCheck, table_reservations: Utensils,
  metrics_web: BarChart3, metrics_ads: Megaphone, metrics_organic: Share2, metrics_operation: CircleGauge,
  request_new: Send, request_status: ClipboardList, web_editor: PencilRuler,
  settings_users: Users, settings_levels: ShieldCheck, settings_keys: KeyRound, settings_monitoring: Activity,
};

export interface NavGroup {
  id: string;
  label?: string;
  items: { id: HubPageId; href: string; label: string }[];
}

export function PageIcon({ id, className }: { id: HubPageId; className?: string }) {
  const Icon = pageIcons[id];
  return <Icon aria-hidden className={cn("size-5 shrink-0", className)} />;
}

export function HubNav({ groups, label, onNavigate }: { groups: NavGroup[]; label: string; onNavigate?: () => void }) {
  const current = publicPath(usePathname());
  return (
    <nav aria-label={label} className="flex flex-col gap-5">
      {groups.map((group) => (
        <div key={group.id}>
          {group.label && <p className="mb-1 px-3 text-sm font-medium text-muted-foreground">{group.label}</p>}
          <ul>
            {group.items.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={current === item.href || current.startsWith(`${item.href}/`) ? "page" : undefined}
                  className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 hover:bg-muted aria-[current=page]:bg-accent aria-[current=page]:font-semibold aria-[current=page]:text-accent-foreground lg:min-h-10"
                >
                  <PageIcon id={item.id} />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
