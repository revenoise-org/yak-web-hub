import type { Metadata } from "next";
import { PageHead } from "@/components/hub/charts/report";
import { openPage } from "@/components/hub/open-page";
import { StatusTag } from "@/components/hub/status";
import { getPromotions } from "@/lib/data/metrics";
import { formatDay } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("ops_promotions")).title });

export default async function PromotionsPage() {
  const { denied, t: all, lang } = await openPage("ops_promotions");
  if (denied) return denied;
  const t = all.ops, { sample, today, promotions } = await getPromotions();
  return (
    <div className="mx-auto max-w-4xl">
      <PageHead title={all.pages.ops_promotions} sample={sample} t={all}><p className="mt-2 text-muted-foreground">{t.readOnly}</p></PageHead>
      {!promotions.length && <p>{all.records.empty}</p>}
      <ul className="divide-y border-y">
        {promotions.map((p) => {
          const state = p.to < today ? "ended" : !p.active ? "off" : p.from > today ? "upcoming" : "active";
          return <li key={p.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4"><div className="min-w-0 flex-1 basis-56"><h2 className="text-lg">{p.name}</h2><p className="text-muted-foreground">{formatDay(p.from, lang)} – {formatDay(p.to, lang)}. {p.minNights > 1 ? `${p.minNights} ${t.minNights}` : t.oneNight}</p></div>
            <p><strong className="font-heading text-2xl">{p.discount}%</strong> {t.discount}</p><StatusTag status={{ active: "approved", upcoming: "scheduled", ended: "cancelled", off: "cancelled" }[state]} label={t[state]} /></li>;
        })}
      </ul>
    </div>
  );
}
