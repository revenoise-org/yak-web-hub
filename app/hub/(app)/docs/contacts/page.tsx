import type { Metadata } from "next";
import { CopyValue } from "@/components/ui/copy";
import { Badge } from "@/components/ui/surface";
import { openPage } from "@/components/hub/open-page";
import { RecordManager } from "@/components/hub/records/record-manager";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { listContacts } from "@/lib/data/records";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("contacts")).title });

export default async function ContactsPage() {
  const { denied, t: all, lang } = await openPage("contacts");
  if (denied) return denied;
  const t = all.contacts, k = all.columns, { categories, statuses, contacts, addable, hideForNew, can } = await listContacts();
  const choices = { categories: categories.map((x) => ({ value: x.id, label: x.name[lang] })), contactStatuses: statuses.map((x) => ({ value: x.id, label: x.name[lang] })) };
  const link = "break-all underline-offset-4 hover:underline";
  return (
    <div>
      {can.lists && <div className="mb-3 flex justify-end"><Button asChild variant="ghost" size="sm"><Link href="/settings/lists?l=category">{all.lists.manage}</Link></Button></div>}
        <RecordManager key="all" form="contact" lang={lang} t={all} can={can} addable={addable} defaults={{ statusId: statuses[0]?.id }} choices={choices} newLabel={all.agenda.newRecord.contact} hideForNew={hideForNew}
          talentCategories={categories.filter((x) => x.kind === "talent").map((x) => x.id)} bankOnOpen notice={t.simulated}
          filters={[{ key: "c", label: k.category, all: all.shell.allFeminine, options: choices.categories, field: "categoryId" }, { key: "s", label: k.status, all: all.shell.all, options: choices.contactStatuses, field: "statusId" }]}
          columns={[{ key: "category", label: k.category }, { key: "status", label: k.status }, { key: "phone", label: k.phone }, { key: "email", label: k.email }, { key: "country", label: k.country }, { key: "bank", label: k.bank }, { key: "notes", label: k.notes, className: "md:max-w-60" }]}
          rows={contacts.map(({ contact: { id, createdAt: _, updatedAt: __, ...x }, category, talent, hide, hasBank }) => {
            const status = statuses.find((s) => s.id === x.statusId);
            const name = `${x.firstName} ${x.lastName}`.trim();
            return {
              id, title: talent?.stageName || name, subtitle: talent?.stageName ? name : undefined, hide, filters: { c: category.id, s: x.statusId ?? "" }, find: [category.name[lang], talent?.country ?? "", x.notes ?? "", x.phone ?? "", x.email ?? ""],
              values: { ...x, stageName: talent?.stageName, country: talent?.country, instagram: talent?.instagram, mixesUrl: talent?.mixesUrl },
              cells: {
                status: status && <Badge tone={status.tone}>{status.name[lang]}</Badge>,
                category: <Badge>{category.name[lang]}</Badge>, country: talent?.country, bank: hasBank ? <Badge tone="outline">{t.hasBank}</Badge> : undefined, notes: x.notes && <span className="line-clamp-2">{x.notes}</span>,
                phone: x.phone && <span className="inline-flex items-center gap-1 whitespace-nowrap"><a href={`tel:${x.phone.replace(/[^\d+]/g, "")}`} className={link}>{x.phone}</a><CopyValue value={x.phone} label={all.shell.copy} done={all.shell.copied} /></span>,
                email: x.email && <span className="inline-flex items-center gap-1"><a href={`mailto:${x.email}`} className={link}>{x.email}</a><CopyValue value={x.email} label={all.shell.copy} done={all.shell.copied} /></span>,
              },
            };
          })} />
    </div>
  );
}
