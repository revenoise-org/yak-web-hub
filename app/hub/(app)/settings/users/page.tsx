import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { Badge, EmptyState, SectionHead } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
import { openPage } from "@/components/hub/open-page";
import { CancelInvitation, InviteForm, People } from "@/components/hub/settings/people";
import { listPeople } from "@/lib/data/settings";
import { formatDateTime } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("settings_users")).title });

export default async function UsersPage() {
  const { denied, t: all, lang } = await openPage("settings_users");
  if (denied) return denied;
  const t = all.settings, { users, levels, invitations, me } = await listPeople();
  const now = new Date().toISOString();
  const k = all.columns;
  return (
    <div className="flex flex-col gap-10">
      <People users={users} levels={levels} me={me} t={all} />
      <section>
        <SectionHead title={t.invites} note={t.inviteNote}><InviteForm levels={levels.map((l) => l.id)} t={all} /></SectionHead>
        {!invitations.some((i) => !i.acceptedAt) ? <EmptyState icon={Mail} title={t.noInvites} /> : (
          <Table label={t.invites} head={[{ label: k.email }, { label: k.level }, { label: k.expires }, { label: all.shell.actions, className: "text-right" }]}>
            {invitations.filter((i) => !i.acceptedAt).map((i) => <Row key={i.id}><Cell className="font-medium break-all">{i.email}</Cell><Cell label={k.level}><Badge>{all.levels[i.levelId]}</Badge></Cell><Cell label={k.expires}>{i.expiresAt > now ? t.expires : t.expired} {formatDateTime(i.expiresAt, lang)}</Cell><Cell className="md:text-right"><CancelInvitation id={i.id} email={i.email} t={t} /></Cell></Row>)}
          </Table>
        )}
      </section>
    </div>
  );
}
