import type { Metadata } from "next";
import { openPage } from "@/components/hub/open-page";
import { emailCell, instagramCell, outLink, phoneCell } from "@/components/hub/records/contact-cells";
import { RecordManager } from "@/components/hub/records/record-manager";
import { Badge } from "@/components/ui/surface";
import { houseNow } from "@/lib/agenda/week";
import { getTalent } from "@/lib/data/catalogs";
import { formatDay } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("agenda_talent")).title });

/** DJs, músicos e instructores, con sus fechas. Son la misma base que Contactos, pero solo se ven aquí. */
export default async function TalentPage() {
  const { denied, t, lang } = await openPage("agenda_talent");
  if (denied) return denied;
  const { categories, statuses, contacts, addable, hideForNew, can } = await getTalent();
  const k = t.columns, a = t.agenda, today = houseNow().date, nowrap = "md:whitespace-nowrap", one = categories.length === 1;
  const choices = { categories: categories.map((x) => ({ value: x.id, label: x.name[lang] })), contactStatuses: statuses.map((x) => ({ value: x.id, label: x.name[lang] })) };
  return (
    <div>
      <p className="mb-4 max-w-prose text-muted-foreground">{a.talentNote}</p>
      <RecordManager form="contact" lang={lang} t={t} can={can} addable={addable.filter((x) => x !== "categories")} defaults={{ statusId: statuses[0]?.id, categoryId: categories[0]?.id }} choices={choices} newLabel={a.newTalent} hideForNew={one ? [...hideForNew, "categoryId"] : hideForNew}
        talentCategories={categories.map((x) => x.id)} bankOnOpen notice={t.contacts.simulated}
        filters={[{ key: "been", label: a.hasPlayed, all: t.shell.all, options: [{ value: "yes", label: t.records.yes }, { value: "no", label: t.records.no }] }, { key: "s", label: k.status, all: t.shell.all, options: choices.contactStatuses, field: "statusId" }]}
        columns={[
          { key: "status", label: k.status }, { key: "days", label: a.days, className: "tabular-nums" }, { key: "last", label: a.lastDate, className: nowrap }, { key: "next", label: a.nextDate, className: nowrap }, { key: "country", label: k.country }, { key: "instagram", label: a.instagram }, { key: "mixes", label: a.mixes },
          { key: "phone", label: k.phone }, { key: "email", label: k.email }, { key: "bank", label: k.bank }, { key: "notes", label: k.notes, className: "md:max-w-60" },
        ]}
        rows={contacts.map(({ contact: { id, createdAt: _, updatedAt: __, ...x }, talent, hide, hasBank, dates }) => {
          const name = `${x.firstName} ${x.lastName}`.trim(), status = statuses.find((s) => s.id === x.statusId), before = dates.filter((d) => d < today), last = before.at(-1), next = dates.find((d) => d >= today);
          return {
            id, title: talent?.stageName || name, subtitle: talent?.stageName && talent.stageName !== name ? name : undefined, hide: one ? [...hide, "categoryId"] : hide, filters: { been: last ? "yes" : "no", s: x.statusId ?? "" }, find: [talent?.country ?? "", x.notes ?? "", x.phone ?? "", x.email ?? ""],
            values: { ...x, stageName: talent?.stageName, country: talent?.country, instagram: talent?.instagram, mixesUrl: talent?.mixesUrl }, sort: { days: before.length, last, next, country: talent?.country },
            cells: {
              status: status && <Badge tone={status.tone}>{status.name[lang]}</Badge>, days: before.length, last: last && formatDay(last, lang), next: next && formatDay(next, lang), country: talent?.country, instagram: instagramCell(talent?.instagram), mixes: talent?.mixesUrl && outLink(talent.mixesUrl, a.see),
              phone: phoneCell(x.phone, t), email: emailCell(x.email, t), bank: hasBank ? <Badge tone="outline">{t.contacts.hasBank}</Badge> : undefined, notes: x.notes && <span className="line-clamp-2">{x.notes}</span>,
            },
          };
        })} />
    </div>
  );
}
