import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { GoalsForm, VolunteersForm } from "@/components/hub/agenda/result-forms";
import { Board, type BoardModule } from "@/components/hub/charts/board";
import { Bars, DataTable, Stats } from "@/components/hub/charts/bars";
import { Light } from "@/components/hub/charts/light";
import { openPage } from "@/components/hub/open-page";
import { Tabs } from "@/components/hub/tabs";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { byCatalog, byTalent, byWeek, byWeekday, light, periodRange, PERIODS, summarize, type Group, type Session } from "@/lib/agenda/results";
import { houseNow, weekId, weekStart } from "@/lib/agenda/week";
import { getResults } from "@/lib/data/agenda";
import type { ChartType } from "@/lib/data/types";
import { formatDay, formatMoney, formatNumber, formatShortDay, weekdayShort } from "@/lib/hub/format";
import { can } from "@/lib/permissions/check";
import { cn } from "@/lib/utils";
import { addDays, isDate } from "@/lib/web/booking";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("agenda_results")).title });
const TABS = ["overview", "history", "goals", "volunteers", "talent"] as const;
type Params = Partial<Record<"tab" | "period" | "from" | "to" | "m" | "a" | "w", string>>;

export default async function ResultsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const { denied, t: all, lang, viewer } = await openPage("agenda_results");
  if (denied) return denied;
  const t = all.results, raw = await searchParams, today = houseNow().date;
  const q = Object.fromEntries(Object.entries(raw).filter(([, v]) => typeof v === "string")) as Params;
  // El rango libre es solo para Super admin.
  const free = viewer.user.levelId === "super_admin";
  const tab = TABS.find((x) => x === q.tab) ?? "overview";
  const periods = PERIODS.filter((p) => p !== "custom" || free);
  const period = periods.find((p) => p === q.period) ?? "this_week";
  const range = periodRange(period, today, q.from, q.to);
  const week = weekStart(q.w && isDate(q.w) ? q.w : today);
  const data = await getResults(range);
  const { sessions, showRevenue, goal } = data;
  const measure = showRevenue && q.m !== "pax" ? "revenue" : "pax";
  const href = (change: Params) => `/agenda/results?${new URLSearchParams(Object.entries({ ...q, tab, ...change }).filter((e): e is [string, string] => !!e[1]))}`;
  const num = (n: number) => formatNumber(n, lang), money = (n: number) => formatMoney(n, lang);

  const progress = (value: number, target?: number) => {
    if (!target) return undefined;
    const p = Math.round((100 * value) / target), state = light(p);
    return <Light state={state} label={`${t.light[state]}: ${p}% ${t.ofGoal}`} />;
  };
  const bar = (label: string, g: Group, note?: React.ReactNode) => ({
    key: g.key, label, note, parts: measure === "revenue" ? [g.revenue ?? 0] : [g.guestPax, g.externalPax], text: measure === "revenue" ? money(g.revenue ?? 0) : num(g.pax),
    tip: [...(g.revenue !== undefined ? [`${t.revenue}: ${money(g.revenue)}`] : []), `${t.guests}: ${num(g.guestPax)}`, `${t.visitors}: ${num(g.externalPax)}`, `${t.sessions}: ${g.sessions}`],
  });
  const legend = measure === "pax" ? [t.guests, t.visitors] : undefined;
  const photo = (s: Session) => s.evidenceUrl && <a href={s.evidenceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">{t.photo}</a>;
  const withPeriod = tab === "overview" || tab === "history" || tab === "talent";
  const weekNav = (
    <div className="mb-5 flex items-center"><Button asChild variant="ghost" size="icon"><Link href={href({ w: addDays(week, -7) })} aria-label={all.agenda.previous}><ChevronLeft aria-hidden /></Link></Button>
      <p className="px-1 text-lg font-semibold">{all.agenda.weekOf} {formatDay(week, lang)}</p>
      <Button asChild variant="ghost" size="icon"><Link href={href({ w: addDays(week, 7) })} aria-label={all.agenda.next}><ChevronRight aria-hidden /></Link></Button></div>
  );

  return (
    <div>
      <Tabs label={all.pages.agenda_results} items={TABS.map((x) => ({ href: href({ tab: x }), label: t.tabs[x], active: x === tab }))} />
      {withPeriod && (
        <div className="mb-6 flex flex-wrap items-end gap-x-6 gap-y-3">
          <nav aria-label={t.period} className="flex flex-wrap gap-1">{periods.filter((p) => p !== "custom").map((p) => <Button key={p} asChild variant={p === period ? "default" : "outline"}><Link href={href({ period: p, from: "", to: "" })} aria-current={p === period ? "true" : undefined}>{t.periods[p]}</Link></Button>)}</nav>
          {free && <form action="/agenda/results" className="flex flex-wrap items-end gap-2"><input type="hidden" name="tab" value={tab} /><input type="hidden" name="period" value="custom" />{q.m && <input type="hidden" name="m" value={q.m} />}
            {(["from", "to"] as const).map((k) => <label key={k} className="text-sm">{t[k]}<input key={range[k]} type="date" name={k} required defaultValue={range[k]} className={`mt-1 ${fieldClass}`} /></label>)}<Button variant="outline">{t.apply}</Button></form>}
        </div>
      )}
      {withPeriod && <p className="mb-6 text-muted-foreground">{formatDay(range.from, lang)} – {formatDay(range.to, lang)}</p>}

      {withPeriod && !sessions.length && (tab === "history" || !data.planned) ? <p>{t.empty}</p> : tab === "overview" ? <Overview /> : tab === "history" ? <History /> : tab === "talent" ? <Talent /> : null}
      {tab === "goals" && <>{weekNav}{data.canEdit
        ? <GoalsForm key={`${week}${!!data.goals.find((g) => g.weekId === weekId(week))}`} startsOn={week} goal={data.goals.find((g) => g.weekId === weekId(week))} previous={data.goals.find((g) => g.weekId === weekId(addDays(week, -7)))} catalog={data.catalog} planned={data.plannedIn[weekId(week)] ?? []} showRevenue={showRevenue} canDelete={can(viewer, "agenda_results", "delete")} lang={lang} t={all} />
        : <GoalsRead />}</>}
      {tab === "volunteers" && <>
        <p className="mb-4 text-muted-foreground">{t.volunteersIntro}</p>
        {data.canEdit && <>{weekNav}{week <= today && <VolunteersForm key={week} startsOn={week} actual={data.volunteers.find((v) => v.startsOn === week)?.actual} canDelete={can(viewer, "agenda_results", "delete")} t={all} />}</>}
        {!data.volunteers.length ? <p className="mt-6">{all.records.empty}</p> : <div className="mt-6"><DataTable caption={t.volunteers} head={[t.week, t.minimum, t.actual, t.state]} rows={data.volunteers.map((v) => [formatDay(v.startsOn, lang), v.minimum ?? "", v.actual, v.minimum === undefined ? t.noMinimum : v.actual >= v.minimum ? <Light key="l" state="good" label={t.met} /> : <Light key="l" state="bad" label={`${t.under} ${v.minimum - v.actual}`} />])} /></div>}
      </>}
    </div>
  );

  function Overview() {
    const s = summarize(sessions), days = byWeekday(sessions);
    const weekView = period === "this_week" || period === "last_week";
    const row = (label: string, g: Group, note?: string) => ({ key: g.key, label, values: measure === "revenue" ? [g.revenue ?? 0] : [g.guestPax, g.externalPax], note });
    const goalNote = (g: Group) => { const by = goal.byCatalogId[g.key], target = measure === "revenue" ? by?.revenue : (by?.pax ?? ((by?.guestPax ?? 0) + (by?.externalPax ?? 0) || undefined)); return target ? `${Math.round((100 * (measure === "revenue" ? (g.revenue ?? 0) : g.pax)) / target)}% ${t.ofGoal}` : undefined; };
    const module = (id: string, title: string, rows: ReturnType<typeof row>[], more: { type: ChartType; h?: number }): BoardModule => ({ id, title, nature: "parts", unit: measure === "revenue" ? "money" : "number", rows, series: legend, w: 6, h: 6, ...more });
    const has = sessions.length > 0;
    const modules: BoardModule[] = [...(has ? [
      module("activity", t.byActivity, byCatalog(sessions).map((g) => row(g.name![lang], g, goalNote(g))), { type: "bar", h: 8 }),
      module("week", t.byWeek, byWeek(data.trend).map((g) => row(formatShortDay(g.key, lang), g)), { type: "column", h: 8 }),
      module("weekday", t.byWeekday, days.map((g) => row(weekdayShort(Number(g.key), lang), g)), { type: "column" }),
      module("top", t.topShare, byCatalog(sessions).slice(0, 6).map((g) => row(g.name![lang], g)), { type: measure === "revenue" ? "pie" : "stacked" }),
      ] : []),
      ...(weekView ? [{ id: "calendar", title: t.calendar, w: 6, h: 6, node: <ol className="divide-y border-y">
        {data.calendar.map(({ date, slots }) => <li key={date} className="grid grid-cols-[6rem_1fr] gap-3 py-2.5"><span className="text-sm text-muted-foreground">{formatShortDay(date, lang)}</span>
          <ul className="flex flex-wrap gap-2">{slots.map((x) => <li key={x.id} title={x.pax === undefined ? t.missing : undefined} style={{ borderLeftColor: `var(--color-${x.color ?? "primary"})` }} className={cn("rounded-md border-l-4 px-2 py-1 text-sm", x.pax === undefined ? "bg-muted text-muted-foreground" : "bg-secondary")}>{x.name[lang]} {x.pax === undefined ? <span className="sr-only">({t.missing})</span> : <strong className="tabular-nums">{num(x.pax)}</strong>}</li>)}</ul></li>)}</ol> }] : []),
    ];
    return (
      <div className="flex flex-col gap-10">
        <Stats items={[
          ...(showRevenue ? [{ label: t.revenue, value: money(s.revenue ?? 0), note: progress(s.revenue ?? 0, goal.revenue) }] : []),
          { label: t.pax, value: num(s.pax), note: progress(s.pax, goal.pax) }, { label: t.guests, value: num(s.guestPax), note: progress(s.guestPax, goal.guestPax) }, { label: t.visitors, value: num(s.externalPax), note: progress(s.externalPax, goal.externalPax) },
          { label: t.sessions, value: num(s.sessions), note: `${t.ofPlanned} ${num(data.planned)}` }, { label: t.photos, value: `${s.photos}%`, note: `${t.ofSessions} ${num(sessions.filter((x) => x.evidenceUrl).length)}` }, { label: t.top, value: s.top?.[lang] ?? "" },
        ]} />
        {goal.pax !== undefined || goal.revenue !== undefined ? <p className="-mt-5 text-sm text-muted-foreground">{t.proportional}</p> : null}
        {showRevenue && <nav aria-label={t.measure} className="-mb-4 flex items-center gap-1"><span className="mr-2 text-sm text-muted-foreground">{t.measure}</span>{(["revenue", "pax"] as const).map((m) => <Button key={m} asChild variant={m === measure ? "default" : "outline"}><Link href={href({ m })} aria-current={m === measure ? "true" : undefined} scroll={false}>{t[m]}</Link></Button>)}</nav>}
        {!has && <p>{t.empty}</p>}
        <Board key={measure} id="agenda_results" modules={modules} saved={viewer.preference.boards?.agenda_results} lang={lang} t={all} />
      </div>
    );
  }
  function History() {
    const rows = q.a ? sessions.filter((s) => (s.groupId ?? s.catalogId) === q.a) : sessions;
    return <>
      <form action="/agenda/results" className="mb-5 flex flex-wrap items-end gap-2">{Object.entries({ ...q, tab: "history" }).filter(([k]) => k !== "a").map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        <label className="text-sm">{t.activity}<select name="a" defaultValue={q.a ?? ""} className={`mt-1 ${fieldClass}`}><option value="">{t.all}</option>{byCatalog(sessions).map((g) => <option key={g.key} value={g.key}>{g.name![lang]}</option>)}</select></label><Button variant="outline">{t.filter}</Button></form>
      <DataTable caption={t.tabs.history} head={[t.activity, t.date, t.week, t.talent, t.total, t.guests, t.visitors, ...(showRevenue ? [t.revenue] : []), t.photo, t.notes]}
        rows={rows.map((s) => [s.name[lang], <span key="d" className="whitespace-nowrap">{formatShortDay(s.date, lang)}, {s.startTime}</span>, <span key="w" className="whitespace-nowrap">{formatShortDay(weekStart(s.date), lang)}</span>, s.talent ?? "", num(s.guestPax + s.externalPax), num(s.guestPax), num(s.externalPax), ...(showRevenue ? [money(s.revenue ?? 0)] : []), photo(s), s.notes ?? ""])} />
    </>;
  }
  function Talent() {
    const rows = byTalent(sessions), people = [...Map.groupBy(data.assigned, (x) => x.talentId)].sort(([, a], [, b]) => b.length - a.length || a[0].talent.localeCompare(b[0].talent));
    if (!people.length) return <p>{t.noTalent}</p>;
    return <div className="flex flex-col gap-10">
      <DataTable caption={t.tabs.talent} head={[t.talent, t.assigned, t.recorded, t.guests, t.visitors, ...(showRevenue ? [t.revenue] : []), t.whatTheyDid]}
        rows={people.map(([id, list]) => { const g = rows.find((x) => x.key === id); return [list[0].talent, num(list.length), num(g?.sessions ?? 0), num(g?.guestPax ?? 0), num(g?.externalPax ?? 0), ...(showRevenue ? [money(g?.revenue ?? 0)] : []), <ul key="l" className="min-w-56">{list.map((x) => <li key={x.slotId}><span className="text-muted-foreground">{formatShortDay(x.date, lang)}, {x.startTime}</span> {x.name[lang]}</li>)}</ul>]; })} />
      {rows.length > 0 && <div className="max-w-2xl"><Bars legend={legend} rows={rows.map((g) => bar(g.name![lang], g))} /></div>}
    </div>;
  }
  function GoalsRead() {
    const g = data.goals.find((x) => x.weekId === weekId(week));
    if (!g) return <p>{all.records.empty}</p>;
    return <Stats items={[...(showRevenue && g.revenue !== undefined ? [{ label: t.revenue, value: money(g.revenue) }] : []), ...([["pax", t.pax], ["guestPax", t.guests], ["externalPax", t.visitors], ["minVolunteers", t.minVolunteers]] as const).flatMap(([k, label]) => (g[k] === undefined ? [] : [{ label, value: num(g[k]) }]))]} />;
  }
}
