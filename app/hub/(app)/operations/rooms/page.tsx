import type { Metadata } from "next";
import { PageHead } from "@/components/hub/charts/report";
import { openPage } from "@/components/hub/open-page";
import { RangeNav } from "@/components/hub/range-nav";
import { RoomsView } from "@/components/hub/rooms-view";
import { getRooms } from "@/lib/data/metrics";
import { formatDay, formatMoney } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("ops_rooms")).title });

export default async function RoomsPage({ searchParams }: { searchParams: Promise<{ r?: string; from?: string; to?: string }> }) {
  const { denied, t: all, lang } = await openPage("ops_rooms");
  if (denied) return denied;
  const t = all.ops, { sample, rooms, period, days, today } = await getRooms(await searchParams);
  const from = days[0], to = days[days.length - 1];
  return (
    <div>
      <PageHead sample={sample} t={all}>
        <RangeNav path="/operations/rooms" param="r" current={period} from={from} to={to} min={today} items={(["today", "week", "month"] as const).map((value) => ({ value, label: t.ranges[value] }))} labels={{ nav: all.metrics.period, from: all.results.from, to: all.results.to, apply: t.ranges.custom }} />
      </PageHead>
      <p className="mb-4 text-sm text-muted-foreground">{from === to ? `${t.night}: ${formatDay(from, lang)}.` : `${formatDay(from, lang)} – ${formatDay(to, lang)}, ${days.length} ${t.nights}.`} {t.readOnly}</p>
      <RoomsView nights={days.length} t={all} rooms={rooms.map((r) => ({ id: r.id, name: r.name[lang], shared: r.shared, units: r.units, people: r.people, price: formatMoney(r.priceFrom, lang), free: Math.min(...r.free), average: Math.round(r.free.reduce((a, b) => a + b, 0) / r.free.length) }))} />
    </div>
  );
}
