import type { Metadata } from "next";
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
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-3xl">{all.pages.settings_users}</h1>
      <People users={users} levels={levels} me={me} t={all} />
      <h2 className="mt-10 text-2xl">{t.inviteTitle}</h2><p className="mt-1 mb-4 max-w-prose text-muted-foreground">{t.inviteNote}</p>
      <InviteForm levels={levels.map((l) => l.id)} t={all} />
      <h2 className="mt-6 mb-2 text-xl">{t.invites}</h2>
      {!invitations.length && <p className="text-muted-foreground">{t.noInvites}</p>}
      <ul className="divide-y">{invitations.map((i) => <li key={i.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3"><div className="min-w-0 flex-1 basis-56"><p className="font-semibold break-all">{i.email}</p><p className="text-sm text-muted-foreground">{all.levels[i.levelId]}. {i.expiresAt > now ? t.expires : t.expired} {formatDateTime(i.expiresAt, lang)}</p></div><CancelInvitation id={i.id} email={i.email} t={t} /></li>)}</ul>
    </div>
  );
}
