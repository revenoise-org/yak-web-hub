import type { Metadata } from "next";
import { PageHead } from "@/components/hub/charts/report";
import { openPage } from "@/components/hub/open-page";
import { getRooms } from "@/lib/data/metrics";
import { formatMoney } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("ops_rooms")).title });

export default async function RoomsPage() {
  const { denied, t: all, lang } = await openPage("ops_rooms");
  if (denied) return denied;
  const t = all.ops, { sample, rooms } = await getRooms();
  return (
    <div className="mx-auto max-w-4xl">
      <PageHead title={all.pages.ops_rooms} sample={sample} t={all}><p className="mt-2 text-muted-foreground">{t.readOnly}</p></PageHead>
      <ul className="divide-y border-y">
        {rooms.map((r) => <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4"><div className="min-w-0"><h2 className="text-lg">{r.name[lang]}</h2><p className="text-muted-foreground">{r.units} {r.shared ? t.beds : t.rooms}{!r.shared && `, ${r.people} ${t.people}`}</p></div>
          <p>{t.from} <strong className="font-heading text-xl">{formatMoney(r.priceFrom, lang)}</strong> {r.shared ? t.perBed : ""} {t.perNight}</p></li>)}
      </ul>
    </div>
  );
}
