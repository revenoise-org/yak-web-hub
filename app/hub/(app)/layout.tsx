import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { NotificationBell } from "@/components/hub/bell";
import { DemoUserSelect, LangButton, MobileMenu, MobileWall, SignOutButton, ThemeButton } from "@/components/hub/controls";
import { HubNav, type NavGroup } from "@/components/hub/nav";
import { Wall } from "@/components/hub/wall";
import { listDemoUsers, requireViewer } from "@/lib/data";
import { myNotifications } from "@/lib/data/hub-web";
import { getWall } from "@/lib/data/wall";
import { formatDateTime } from "@/lib/hub/format";
import { visiblePages } from "@/lib/hub/pages";
import { hubStrings } from "@/lib/i18n/hub";
import { can } from "@/lib/permissions/check";

export default async function HubLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireViewer();
  const { lang, theme } = viewer.preference;
  const t = hubStrings[lang];
  const [demoUsers, notifications] = await Promise.all([listDemoUsers(), myNotifications()]);

  const groups: NavGroup[] = [];
  for (const page of visiblePages(viewer)) {
    const id = page.group ?? "main";
    let group = groups.find((g) => g.id === id);
    if (!group) groups.push((group = { id, label: page.group && t.groups[page.group], items: [] }));
    group.items.push({ id: page.id, href: page.path, label: t.pages[page.id] });
  }
  const showWall = can(viewer, "wall", "view");
  const personal = <><LangButton lang={lang} /><ThemeButton theme={theme} t={t} /><SignOutButton label={t.signOut} /></>;
  const wall = showWall && <Wall data={await getWall()} lang={lang} t={t.wall} />;

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:p-3 focus:text-primary-foreground">{t.skip}</a>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 bg-arena px-4 py-2 text-sm text-noche">
        <DemoUserSelect
          label={t.demoViewing}
          current={viewer.user.id}
          options={demoUsers.map((u) => ({
            id: u.id,
            label: `${t.levels[u.levelId]} (${u.firstName}${u.overrides ? `, ${t.login.exception}` : ""})`,
          }))}
        />
        <p>{t.demoNote}</p>
      </div>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-1 border-b bg-card px-2 sm:px-4">
        <MobileMenu groups={groups} t={t}>{personal}</MobileMenu>
        <Link href="/" className="mr-auto flex min-h-11 items-center px-2"><BrandLogo className="max-sm:text-base" /></Link>
        <NotificationBell t={t.notifications} closeLabel={t.close}
          items={notifications.map((n) => ({ id: n.id, text: n.text[lang], path: n.path, when: formatDateTime(n.createdAt, lang), unread: !n.readAt }))} />
        {showWall && <MobileWall t={t}>{wall}</MobileWall>}
        <div className="hidden items-center gap-1 sm:flex">{personal}</div>
      </header>
      <div className="flex flex-1">
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 overflow-y-auto border-r bg-card p-3 lg:block">
          <HubNav groups={groups} label={t.menu} />
        </aside>
        <main id="contenido" tabIndex={-1} className="min-w-0 flex-1 p-4 outline-none sm:p-8">{children}</main>
        {showWall && (
          <aside aria-label={t.wall.title} className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-72 shrink-0 overflow-y-auto border-l bg-card p-5 xl:block">
            <h2 className="mb-2 text-lg">{t.wall.title}</h2>
            {wall}
          </aside>
        )}
      </div>
    </div>
  );
}
