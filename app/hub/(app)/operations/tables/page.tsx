import type { Metadata } from "next";
import { Utensils } from "lucide-react";
import { EmptyState, SectionHead } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
import { openPage } from "@/components/hub/open-page";
import { StatusTag } from "@/components/hub/status";
import { TableActions } from "@/components/hub/status-controls";
import { listTables } from "@/lib/data/hub-web";
import { formatDay } from "@/lib/hub/format";
import { todayInCancun } from "@/lib/web/booking";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("table_reservations")).title });

export default async function TablesPage() {
  const { denied, t: all, lang } = await openPage("table_reservations");
  if (denied) return denied;
  const t = all.tables;
  const { tables, showContact, canEdit } = await listTables();
  const today = todayInCancun();
  const k = all.columns;
  const groups = [
    { title: t.upcoming, rows: tables.filter((r) => r.date >= today) },
    { title: t.past, rows: tables.filter((r) => r.date < today).reverse() },
  ];
  return (
    <div className="flex flex-col gap-8">
      {(canEdit || !showContact) && <p className="text-sm text-muted-foreground">{canEdit ? t.note : t.hidden}</p>}
      {groups.map(({ title, rows }, i) => (i === 0 || rows.length > 0) && (
        <section key={title}>
          <SectionHead title={title} />
          {!rows.length ? <EmptyState icon={Utensils} title={t.empty} /> : (
            <Table label={title} head={[{ label: k.name }, { label: k.date }, { label: k.people }, ...(showContact ? [{ label: k.contact }] : []), { label: k.notes }, { label: k.state }, ...(canEdit ? [{ label: all.shell.actions, className: "text-right" }] : [])]}>
              {rows.map((r) => (
                <Row key={r.id}>
                  <Cell className="font-medium break-words">{r.name}</Cell>
                  <Cell label={k.date} className="md:whitespace-nowrap">{formatDay(r.date, lang)}, {r.time}</Cell>
                  <Cell label={k.people} className="tabular-nums">{r.people}</Cell>
                  {showContact && <Cell label={k.contact}>{(r.phone || r.email) && <span className="inline-flex flex-col align-top">{r.phone && <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="whitespace-nowrap underline-offset-4 hover:underline max-md:py-1.5">{r.phone}</a>}{r.email && <a href={`mailto:${r.email}`} className="break-all underline-offset-4 hover:underline max-md:py-1.5">{r.email}</a>}</span>}</Cell>}
                  <Cell label={k.notes} className="break-words md:max-w-60">{r.notes}</Cell>
                  <Cell label={k.state}><StatusTag status={r.status} label={t.status[r.status]} /></Cell>
                  {canEdit && <Cell><TableActions id={r.id} name={r.name} status={r.status} t={t} /></Cell>}
                </Row>
              ))}
            </Table>
          )}
        </section>
      ))}
    </div>
  );
}
