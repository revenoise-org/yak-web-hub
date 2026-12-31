import { cookies } from "next/headers";
import { NotificationBell } from "@/components/hub/bell";
import { DemoUserSelect, MobileMenu, ThemeButton, UserMenu, WallButton, WallDrawer } from "@/components/hub/controls";
import { PageTitle, Sidebar, type NavSection } from "@/components/hub/nav";
import { SideNav, SideNavToggle } from "@/components/hub/side-nav";
import { Wall } from "@/components/hub/wall";
import { Toaster } from "@/components/ui/toast";
import { listDemoUsers, requireViewer } from "@/lib/data";
import { myNotifications } from "@/lib/data/hub-web";
import { getAppearance } from "@/lib/data/look";
import { getWall } from "@/lib/data/wall";
import { formatDateTime } from "@/lib/hub/format";
import { MENU_COOKIE } from "@/lib/hub/menu";
import { isOff } from "@/lib/hub/modules";
import { sectionPath, sectionsFor } from "@/lib/hub/pages";
import { hubStrings } from "@/lib/i18n/hub";
import { can } from "@/lib/permissions/check";

export default async function HubLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireViewer();
  const { lang, theme } = viewer.preference;
  const t = hubStrings[lang];
  const [demoUsers, notifications, { brand }] = await Promise.all([listDemoUsers(), myNotifications(), getAppearance()]);

  const sections: NavSection[] = sectionsFor(viewer).map((s) => ({ id: s.id, href: sectionPath(s.id), label: t.groups[s.id], items: s.pages.map((p) => ({ id: p.id, href: p.path, label: t.pages[p.id] })) }));
  const favorites = viewer.preference.favorites ?? [];
  const menuHidden = (await cookies()).get(MENU_COOKIE)?.value === "hidden";
  const showWall = !isOff(viewer.off, "wall") && can(viewer, "wall", "view");

  return (
    <div className="flex min-h-dvh">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:p-3 focus:text-primary-foreground">{t.skip}</a>
      <SideNav initial={menuHidden}><Sidebar brand={brand} sections={sections} favorites={favorites} t={t} /></SideNav>
      <div className="flex min-w-0 flex-1 flex-col">
        {demoUsers.length > 0 && <div className="flex flex-wrap items-center gap-x-4 gap-y-1 bg-arena px-4 py-1.5 text-sm text-noche sm:px-8">
          <DemoUserSelect label={t.demoViewing} current={viewer.user.id}
            options={demoUsers.map((u) => ({ id: u.id, label: `${t.levels[u.levelId]} (${u.firstName}${u.overrides ? `, ${t.login.exception}` : ""})` }))} />
          <p>{t.demoNote}</p>
        </div>}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-1 border-b bg-card/85 px-2 backdrop-blur sm:px-8">
          <MobileMenu brand={brand} sections={sections} favorites={favorites} t={t} />
          <SideNavToggle initial={menuHidden} labels={{ show: t.shell.showMenu, hide: t.shell.hideMenu }} />
          <PageTitle sections={sections} home={t.pages.home} />
          <NotificationBell t={t.notifications} closeLabel={t.close}
            items={notifications.map((n) => ({ id: n.id, text: n.text[lang], path: n.path, when: formatDateTime(n.createdAt, lang), unread: !n.readAt }))} />
          {showWall && <WallButton label={t.wall.open} />}
          <ThemeButton theme={theme} t={t} />
          <UserMenu name={`${viewer.user.firstName} ${viewer.user.lastName}`} email={viewer.user.email} level={t.levels[viewer.level.id]} settings={sections.find((s) => s.id === "settings")?.href} lang={lang} t={t} />
        </header>
        <main id="contenido" tabIndex={-1} className="w-full max-w-[110rem] flex-1 px-4 pt-5 pb-16 outline-none has-[[data-full]]:max-w-none has-[[data-full]]:p-0 sm:px-8 lg:pr-14">{children}</main>
      </div>
      {showWall && <WallDrawer t={t}><Wall data={await getWall()} lang={lang} t={t.wall} /></WallDrawer>}
      <Toaster />
    </div>
  );
}
