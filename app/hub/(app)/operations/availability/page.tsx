import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PageHead } from "@/components/hub/charts/report";
import { openPage } from "@/components/hub/open-page";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { getAvailability } from "@/lib/data/metrics";
import { weekdayOf } from "@/lib/agenda/week";
import { formatShortDay, weekdayShort } from "@/lib/hub/format";
import { cn } from "@/lib/utils";
import { addDays } from "@/lib/web/booking";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("ops_availability")).title });

export default async function AvailabilityPage({ searchParams }: { searchParams: Promise<{ from?: string }> }) {
  const { denied, t: all, lang } = await openPage("ops_availability");
  if (denied) return denied;
  const { from } = await searchParams;
  const t = all.ops, { sample, today, days, rooms } = await getAvailability(typeof from === "string" ? from : undefined);
  const href = (date: string) => `/operations/availability?from=${date}`;
  return (
    <div className="mx-auto max-w-6xl">
      <PageHead title={all.pages.ops_availability} sample={sample} t={all}><p className="mt-2 text-muted-foreground">{t.free} {t.readOnly}</p></PageHead>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center">
          {days[0] > today && <Button asChild variant="ghost" size="icon"><Link href={href(addDays(days[0], -14))} aria-label={t.previous}><ChevronLeft aria-hidden /></Link></Button>}
          <p className="px-1 text-lg font-semibold">{formatShortDay(days[0], lang)} – {formatShortDay(days[13], lang)}</p>
          <Button asChild variant="ghost" size="icon"><Link href={href(addDays(days[0], 14))} aria-label={t.next}><ChevronRight aria-hidden /></Link></Button></div>
        <form action="/operations/availability" className="flex gap-2"><label><span className="sr-only">{t.goTo}</span><input key={days[0]} type="date" name="from" min={today} defaultValue={days[0]} required className={fieldClass} /></label><Button variant="outline">{t.go}</Button></form>
      </div>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={all.pages.ops_availability}>
        <table className="w-full border-separate border-spacing-0.5 text-center">
          <thead><tr><th scope="col" className="sticky left-0 z-10 min-w-32 bg-background py-2 pr-3 text-left text-sm font-medium text-muted-foreground">{t.room}</th>
            {days.map((d) => <th key={d} scope="col" className="min-w-14 py-2 text-sm font-medium whitespace-nowrap"><span className="block text-muted-foreground">{weekdayShort(weekdayOf(d), lang)}</span>{formatShortDay(d, lang)}</th>)}</tr></thead>
          <tbody>{rooms.map((r) => <tr key={r.id}><th scope="row" className="sticky left-0 z-10 bg-background py-2 pr-3 text-left font-medium">{r.name[lang]}</th>
            {r.free.map((n, i) => <td key={days[i]} className={cn("h-12 rounded-md tabular-nums", n === 0 ? "bg-muted text-sm text-muted-foreground" : n <= r.units * 0.25 ? "bg-arena font-semibold text-noche" : "bg-laguna font-semibold text-noche")}>{n || t.full}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
