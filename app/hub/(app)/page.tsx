import Link from "next/link";
import type { Metadata } from "next";
import { PageIcon } from "@/components/hub/nav";
import { requireViewer } from "@/lib/data";
import { getHome } from "@/lib/data/home";
import { formatShortDay } from "@/lib/hub/format";
import { visiblePages } from "@/lib/hub/pages";
import { hubStrings } from "@/lib/i18n/hub";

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
  const pages = visiblePages(viewer).filter((p) => p.path !== "/");

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl">{t.home.hello}, {viewer.user.firstName}</h1>
          <p className="text-muted-foreground">{t.levels[viewer.level.id]}</p>
        </div>
        {stats.length > 0 && <p className="rounded-lg bg-arena px-3 py-1 text-sm font-medium text-noche">{t.sampleData}</p>}
      </div>

      {stats.length > 0 && (
        <dl className="grid grid-cols-2 gap-x-6 md:grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-y-6 rounded-xl bg-secondary p-6">
          {stats.map((s) => (
            <div key={s.label} className={"detail" in s ? "max-md:col-span-2" : undefined}>
              <dt className="text-sm text-muted-foreground">{s.label}</dt>
              <dd className="font-heading text-3xl font-bold tabular-nums">{s.value}</dd>
              {"detail" in s && <dd className="text-sm text-muted-foreground">{s.detail}</dd>}
            </div>
          ))}
        </dl>
      )}

      {events && (
        <section aria-labelledby="eventos">
          <h2 id="eventos" className="mb-2 text-xl">{t.home.events}</h2>
          {!events.length && <p className="text-muted-foreground">{t.home.noEvents}</p>}
          <ul className="divide-y border-y">
            {events.map((e) => (
              <li key={e.id} className="flex flex-wrap items-baseline gap-x-3 py-3">
                <span className="w-full text-sm text-muted-foreground tabular-nums sm:w-48 sm:text-base">
                  <span className="inline-block first-letter:uppercase">{formatShortDay(e.date, lang)}</span>, {e.startTime}
                </span>
                <span className="font-semibold">{e.name[lang]}</span>
                <span className="text-sm text-muted-foreground">{t.home[e.kind]}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="secciones">
        <h2 id="secciones" className="mb-3 text-xl">{t.home.sections}</h2>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((p) => (
            <li key={p.id}>
              <Link href={p.path} className="flex h-full min-h-14 items-center gap-3 rounded-lg border px-4 py-3 hover:bg-muted">
                <PageIcon id={p.id} />
                <span>
                  <span className="block font-medium">{t.pages[p.id]}</span>
                  {p.group && <span className="block text-sm text-muted-foreground">{t.groups[p.group]}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
