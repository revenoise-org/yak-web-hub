import type { Metadata } from "next";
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
  const groups = [
    { title: t.upcoming, rows: tables.filter((r) => r.date >= today) },
    { title: t.past, rows: tables.filter((r) => r.date < today).reverse() },
  ];
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-3xl">{all.pages.table_reservations}</h1>
      <p className="mt-2 text-muted-foreground">{canEdit ? t.note : !showContact && t.hidden}</p>
      {groups.map(({ title, rows }, i) => (i === 0 || rows.length > 0) && (
        <section key={title} className="mt-8">
          <h2 className="mb-2 text-xl">{title}</h2>
          {!rows.length && <p className="text-muted-foreground">{t.empty}</p>}
          <ul className="divide-y border-y">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
                <div className="min-w-0 flex-1 basis-72">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><strong className="break-words">{r.name}</strong><StatusTag status={r.status} label={t.status[r.status]} /></p>
                  <p>{formatDay(r.date, lang)}, {r.time}. {r.people} {t.people}</p>
                  {(r.phone || r.email) && <p className="flex flex-wrap gap-x-4 text-sm">
                    {r.phone && <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="py-1 underline underline-offset-4">{r.phone}</a>}
                    {r.email && <a href={`mailto:${r.email}`} className="py-1 break-all underline underline-offset-4">{r.email}</a>}
                  </p>}
                  {r.notes && <p className="mt-1 text-sm break-words text-muted-foreground">{r.notes}</p>}
                </div>
                {canEdit && <TableActions id={r.id} name={r.name} status={r.status} t={t} />}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
