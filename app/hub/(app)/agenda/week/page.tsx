import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DuplicateWeek, PublicSwitch, PublishWeek } from "@/components/hub/agenda/week-tools";
import { WeekBoard } from "@/components/hub/agenda/week-board";
import { openPage } from "@/components/hub/open-page";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { cancunNow, weekStart } from "@/lib/agenda/week";
import { getWeek } from "@/lib/data/agenda";
import { formatDay, formatShortDay } from "@/lib/hub/format";
import { addDays, isDate } from "@/lib/web/booking";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("agenda_week")).title });

export default async function WeekPage({ searchParams }: { searchParams: Promise<{ w?: string }> }) {
  const { denied, t: all, lang } = await openPage("agenda_week");
  if (denied) return denied;
  const t = all.agenda, { w } = await searchParams, today = cancunNow().date;
  const startsOn = weekStart(typeof w === "string" && isDate(w) ? w : today);
  const week = await getWeek(startsOn);
  const live = week.active === startsOn;
  const href = (date: string) => `/agenda/week?w=${date}`;
  return (
    <div>
      <h1 className="text-3xl">{all.pages.agenda_week}</h1>
      {(!week.active || week.activeEnded) && week.can.manage && <p role="status" className="mt-3 max-w-prose rounded-lg bg-arena p-3 font-medium text-noche">{week.active ? `${t.ended} ${t.weekOf} ${formatDay(week.active, lang)}.` : t.noLive}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-3">
        <div className="flex items-center">
          <Button asChild variant="ghost" size="icon"><Link href={href(addDays(startsOn, -7))} aria-label={t.previous}><ChevronLeft aria-hidden /></Link></Button>
          <p className="min-w-0 px-1 text-lg font-semibold">{t.weekOf} {formatDay(startsOn, lang)}</p>
          <Button asChild variant="ghost" size="icon"><Link href={href(addDays(startsOn, 7))} aria-label={t.next}><ChevronRight aria-hidden /></Link></Button>
        </div>
        {live && <span className="rounded-md bg-laguna px-2 py-0.5 text-sm font-medium text-noche">{t.live}</span>}
        <form action="/agenda/week" className="flex items-end gap-2"><label className="text-sm"><span className="sr-only">{t.goTo}</span><input key={startsOn} type="date" name="w" required defaultValue={startsOn} className={fieldClass} /></label><Button variant="outline">{t.go}</Button></form>
        {week.can.manage && <div className="flex flex-wrap gap-2 xl:ml-auto"><DuplicateWeek key={startsOn} startsOn={startsOn} lang={lang} t={all} />{!live && <PublishWeek startsOn={startsOn} t={t} />}</div>}
      </div>
      <WeekBoard key={startsOn} week={week} today={today} lang={lang} t={all} />
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {week.can.manage && <section aria-labelledby="publico"><h2 id="publico" className="mb-1 text-xl">{t.publicTitle}</h2><p className="mb-2 text-sm text-muted-foreground">{t.publicNote}</p>
          <PublicSwitch name="showPrices" value={week.settings.showPrices} label={t.showPrices} /><PublicSwitch name="showStatus" value={week.settings.showStatus} label={t.showStatus} /></section>}
        <section aria-labelledby="semanas"><h2 id="semanas" className="mb-1 text-xl">{t.allWeeks}</h2>
          <ul>{week.weeks.map((x) => <li key={x.startsOn}><Link href={href(x.startsOn)} aria-current={x.startsOn === startsOn ? "page" : undefined} className="flex min-h-11 items-center gap-3 rounded-lg px-2 hover:bg-muted aria-[current=page]:font-semibold">{t.weekOf} {formatShortDay(x.startsOn, lang)}<span className="text-sm font-normal text-muted-foreground">{x.count} {t.slotsCount}{x.active && `, ${t.live.toLowerCase()}`}</span></Link></li>)}</ul></section>
      </div>
    </div>
  );
}
