import type { Metadata } from "next";
import { Cell, Row, Table } from "@/components/ui/table";
import { PageHead } from "@/components/hub/charts/report";
import { openPage } from "@/components/hub/open-page";
import { getRooms } from "@/lib/data/metrics";
import { formatMoney } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("ops_rooms")).title });

export default async function RoomsPage() {
  const { denied, t: all, lang } = await openPage("ops_rooms");
  if (denied) return denied;
  const t = all.ops, { sample, rooms } = await getRooms();
  const k = all.columns;
  return (
    <div>
      <PageHead sample={sample} t={all}><p className="text-sm text-muted-foreground">{t.readOnly}</p></PageHead>
      <Table label={all.pages.ops_rooms} head={[{ label: k.name }, { label: k.units }, { label: k.people }, { label: k.from, className: "text-right" }]}>
        {rooms.map((r) => <Row key={r.id}><Cell className="font-medium">{r.name[lang]}</Cell><Cell label={k.units}>{r.units} {r.shared ? t.beds : t.rooms}</Cell><Cell label={k.people}>{r.shared ? undefined : r.people}</Cell>
          <Cell label={k.from} className="md:text-right"><strong className="tabular-nums">{formatMoney(r.priceFrom, lang)}</strong> <span className="text-muted-foreground">{r.shared ? t.perBed : ""} {t.perNight}</span></Cell></Row>)}
      </Table>
    </div>
  );
}
