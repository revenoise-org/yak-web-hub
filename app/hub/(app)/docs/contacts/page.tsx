import type { Metadata } from "next";
import Link from "next/link";
import { openPage } from "@/components/hub/open-page";
import { emailCell, phoneCell } from "@/components/hub/records/contact-cells";
import { RecordManager } from "@/components/hub/records/record-manager";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/surface";
import { listContacts } from "@/lib/data/records";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("contacts")).title });

/** El equipo de trabajo y a quién llamar. El talento vive en Agenda → Talento. */
export default async function ContactsPage() {
  const { denied, t: all, lang } = await openPage("contacts");
  if (denied) return denied;
  const t = all.contacts, k = all.columns, { categories, statuses, contacts, addable, hideForNew, can } = await listContacts("team");
  const choices = { categories: categories.map((x) => ({ value: x.id, label: x.name[lang] })), contactStatuses: statuses.map((x) => ({ value: x.id, label: x.name[lang] })) };
  return (
    <div>
      {can.lists && <div className="mb-3 flex justify-end"><Button asChild variant="ghost" size="sm"><Link href="/settings/lists?l=category">{all.lists.manage}</Link></Button></div>}
      <RecordManager form="contact" lang={lang} t={all} can={can} addable={addable} defaults={{ statusId: statuses[0]?.id, categoryId: categories.find((x) => x.kind === "team")?.id }} choices={choices} newLabel={all.agenda.newRecord.contact} hideForNew={hideForNew} bankOnOpen notice={t.simulated}
        filters={[{ key: "c", label: k.category, all: all.shell.allFeminine, options: choices.categories, field: "categoryId" }, { key: "s", label: k.status, all: all.shell.all, options: choices.contactStatuses, field: "statusId" }]}
        columns={[{ key: "category", label: k.category }, { key: "status", label: k.status }, { key: "phone", label: k.phone }, { key: "email", label: k.email }, { key: "bank", label: k.bank }, { key: "notes", label: k.notes, className: "md:max-w-60" }]}
        rows={contacts.map(({ contact: { id, createdAt: _, updatedAt: __, ...x }, category, hide, hasBank }) => {
          const status = statuses.find((s) => s.id === x.statusId);
          return {
            id, title: `${x.firstName} ${x.lastName}`.trim(), hide, filters: { c: category.id, s: x.statusId ?? "" }, find: [category.name[lang], x.notes ?? "", x.phone ?? "", x.email ?? ""], values: x,
            cells: {
              category: <Badge>{category.name[lang]}</Badge>, status: status && <Badge tone={status.tone}>{status.name[lang]}</Badge>, phone: phoneCell(x.phone, all), email: emailCell(x.email, all),
              bank: hasBank ? <Badge tone="outline">{t.hasBank}</Badge> : undefined, notes: x.notes && <span className="line-clamp-2">{x.notes}</span>,
            },
          };
        })} />
    </div>
  );
}
