import type { Metadata } from "next";
import { SampleTag } from "@/components/hub/charts/report";
import { Cover } from "@/components/hub/cover";
import { PageCards } from "@/components/hub/page-cards";
import { Badge, Card, EmptyState, SectionHead } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
import { requireViewer } from "@/lib/data";
import { getAppearance } from "@/lib/data/appearance";
import { getHome } from "@/lib/data/home";
import { coverPhoto, welcomeText } from "@/lib/hub/appearance";
import { formatShortDay } from "@/lib/hub/format";
import { visiblePages } from "@/lib/hub/pages";
import { hubStrings } from "@/lib/i18n/hub";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Home" };

export default async function HomePage() {
  const viewer = await requireViewer();
  const [home, look] = await Promise.all([getHome(), getAppearance()]);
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
  const favorites = pages.filter((p) => stars.includes(p.id));

  return (
    <div className="flex flex-col gap-10">
      <Cover large photo={coverPhoto(look, "home")!} over={t.levels[viewer.level.id]} title={`${t.home.hello}, ${viewer.user.firstName}`} text={welcomeText(look, lang, t.shell.welcome)} />

      {stats.length > 0 && (
        <section><SectionHead title={t.home.today}><SampleTag show t={t} /></SectionHead>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">{stats.map((s) => <Card key={s.label} className={cn("p-4", "detail" in s && "max-md:col-span-2")}><dt className="text-sm text-muted-foreground">{s.label}</dt><dd className="font-heading text-3xl font-bold tabular-nums">{s.value}</dd>{"detail" in s && <dd className="text-sm text-muted-foreground">{s.detail}</dd>}</Card>)}</dl></section>
      )}

      {favorites.length > 0 && <section><SectionHead title={t.shell.favorites} /><PageCards pages={favorites} stars={stars} t={t} /></section>}

      {events && (
        <section><SectionHead title={t.home.events} />
          {!events.length ? <EmptyState title={t.home.noEvents} /> : (
            <Table label={t.home.events} head={[{ label: t.columns.name }, { label: t.columns.date }, { label: t.columns.time }, { label: t.columns.type }]}>
              {events.map((e) => <Row key={e.id}><Cell className="font-medium">{e.name[lang]}</Cell><Cell label={t.columns.date}><span className="inline-block first-letter:uppercase">{formatShortDay(e.date, lang)}</span></Cell><Cell label={t.columns.time} className="tabular-nums">{e.startTime}</Cell><Cell label={t.columns.type}><Badge tone={e.kind === "night" ? "strong" : "laguna"}>{t.home[e.kind]}</Badge></Cell></Row>)}
            </Table>)}
        </section>
      )}

      <section><SectionHead title={t.home.sections}><span className="text-sm text-muted-foreground">{pages.length} {t.shell.shortcutsCount}</span></SectionHead><PageCards pages={pages} stars={stars} t={t} /></section>
    </div>
  );
}
