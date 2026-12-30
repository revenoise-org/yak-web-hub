import Link from "next/link";
import type { Metadata } from "next";
import { SampleTag } from "@/components/hub/charts/report";
import { PageIcon, StarButton } from "@/components/hub/nav";
import { Badge, Card, EmptyState, SectionHead } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
import { requireViewer } from "@/lib/data";
import { getHome } from "@/lib/data/home";
import { formatShortDay } from "@/lib/hub/format";
import { visiblePages } from "@/lib/hub/pages";
import { hubStrings } from "@/lib/i18n/hub";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Home" };

export default async function HomePage() {
  const viewer = await requireViewer();
  const home = await getHome();
  const { lang } = viewer.preference;
  const t = hubStrings[lang];
  const money = new Intl.NumberFormat(lang === "es" ? "es-MX" : "en-US", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
  const { operation, income, events } = home;
  const stats = [
    ...(operation ? [
      { label: t.home.arrivals, value: operation.arrivals },
      { label: t.home.departures, value: operation.departures },
      { label: t.home.occupancy, value: `${operation.occupancy}%` },
    ] : []),
    ...(income ? [{ label: t.home.income, value: money.format(income.month), detail: `${t.home.previous}: ${money.format(income.previousMonth)}` }] : []),
  ];
  const pages = visiblePages(viewer).filter((p) => p.path !== "/"), stars = viewer.preference.favorites ?? [];
  const cards = (list: typeof pages) => (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {list.map((p) => (
        <li key={p.id} className="group relative flex items-start gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-shadow hover:shadow-md hover:ring-primary/50">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground"><PageIcon id={p.id} /></span>
          <div className="min-w-0 flex-1 pr-6"><p className="text-xs text-muted-foreground">{p.group && t.groups[p.group]}</p><h3 className="text-base leading-snug"><Link href={p.path} className="after:absolute after:inset-0 after:rounded-xl">{t.pages[p.id]}</Link></h3><p className="mt-0.5 text-sm text-pretty text-muted-foreground">{t.about[p.id]}</p></div>
          <StarButton id={p.id} name={t.pages[p.id]} on={stars.includes(p.id)} t={t.shell} className={cn("absolute top-1.5 right-1.5 z-10", !stars.includes(p.id) && "lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100")} />
        </li>
      ))}
    </ul>
  );
  const favorites = pages.filter((p) => stars.includes(p.id));

  return (
    <div className="flex flex-col gap-10">
      <section className="relative isolate flex min-h-64 items-end overflow-hidden rounded-xl bg-noche text-espuma sm:min-h-72">
        <img src="/photos/fiesta.webp" alt="" className="absolute inset-0 -z-10 size-full object-cover object-[50%_35%]" /><div className="absolute inset-0 -z-10 bg-linear-to-t from-noche via-noche/60 to-transparent" />
        <div className="p-6 sm:p-10"><p className="text-sm">{t.levels[viewer.level.id]}</p><h2 className="text-4xl leading-tight font-extrabold sm:text-5xl">{t.home.hello}, {viewer.user.firstName}</h2><p className="mt-1">{t.shell.welcome}</p></div>
      </section>

      {stats.length > 0 && (
        <section><SectionHead title={t.home.today}><SampleTag show t={t} /></SectionHead>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">{stats.map((s) => <Card key={s.label} className={cn("p-4", "detail" in s && "max-md:col-span-2")}><dt className="text-sm text-muted-foreground">{s.label}</dt><dd className="font-heading text-3xl font-bold tabular-nums">{s.value}</dd>{"detail" in s && <dd className="text-sm text-muted-foreground">{s.detail}</dd>}</Card>)}</dl></section>
      )}

      {favorites.length > 0 && <section><SectionHead title={t.shell.favorites} />{cards(favorites)}</section>}

      {events && (
        <section><SectionHead title={t.home.events} />
          {!events.length ? <EmptyState title={t.home.noEvents} /> : (
            <Table label={t.home.events} head={[{ label: t.columns.name }, { label: t.columns.date }, { label: t.columns.time }, { label: t.columns.type }]}>
              {events.map((e) => <Row key={e.id}><Cell className="font-medium">{e.name[lang]}</Cell><Cell label={t.columns.date}><span className="inline-block first-letter:uppercase">{formatShortDay(e.date, lang)}</span></Cell><Cell label={t.columns.time} className="tabular-nums">{e.startTime}</Cell><Cell label={t.columns.type}><Badge tone={e.kind === "night" ? "strong" : "laguna"}>{t.home[e.kind]}</Badge></Cell></Row>)}
            </Table>)}
        </section>
      )}

      <section><SectionHead title={t.home.sections}><span className="text-sm text-muted-foreground">{pages.length} {t.shell.shortcutsCount}</span></SectionHead>{cards(pages)}</section>
    </div>
  );
}
