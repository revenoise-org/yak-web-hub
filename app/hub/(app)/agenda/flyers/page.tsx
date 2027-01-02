import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FlyerBoard } from "@/components/hub/flyers/board";
import { openPage } from "@/components/hub/open-page";
import { Button } from "@/components/ui/button";
import { houseNow, weekStart } from "@/lib/agenda/week";
import { DRIVE_PROBLEMS } from "@/lib/data/flyer-drive";
import { getFlyers } from "@/lib/data/flyers";
import { canOpenPage } from "@/lib/hub/pages";
import { formatDay } from "@/lib/hub/format";
import { addDays, isDate } from "@/lib/web/booking";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("agenda_flyers")).title });

export default async function FlyersPage({ searchParams }: { searchParams: Promise<{ w?: string; drive?: string }> }) {
  const { denied, t, lang, viewer } = await openPage("agenda_flyers");
  if (denied) return denied;
  const { w, drive } = await searchParams, startsOn = weekStart(typeof w === "string" && isDate(w) ? w : houseNow().date);
  const view = await getFlyers(startsOn), href = (date: string) => `/agenda/flyers?w=${date}`;
  return (
    <div>
      <p className="max-w-prose text-sm text-pretty text-muted-foreground">{t.flyers.intro}</p>
      <div className="mt-4 flex items-center">
        <Button asChild variant="ghost" size="icon"><Link href={href(addDays(startsOn, -7))} aria-label={t.agenda.previous}><ChevronLeft aria-hidden /></Link></Button>
        <p className="min-w-0 px-1 text-lg font-semibold">{t.agenda.weekOf} {formatDay(startsOn, lang)}</p>
        <Button asChild variant="ghost" size="icon"><Link href={href(addDays(startsOn, 7))} aria-label={t.agenda.next}><ChevronRight aria-hidden /></Link></Button>
      </div>
      <FlyerBoard key={startsOn} startsOn={startsOn} view={view} keys={canOpenPage(viewer, "settings_keys")} failed={DRIVE_PROBLEMS.find((p) => p === drive)} t={t} />
    </div>
  );
}
