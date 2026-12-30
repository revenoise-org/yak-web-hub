import type { Metadata } from "next";
import { Light } from "@/components/hub/charts/light";
import { openPage } from "@/components/hub/open-page";
import { OwnKey } from "@/components/hub/settings/keys";
import { Badge, Card, SectionHead } from "@/components/ui/surface";
import { getOwnKey } from "@/lib/data/keys";
import { formatDateTime } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("settings_account")).title });

export default async function AccountPage() {
  const { denied, t, lang, viewer } = await openPage("settings_account");
  if (denied) return denied;
  const a = t.account, key = await getOwnKey(), { user } = viewer;
  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <section><SectionHead title={a.you} /><Card className="p-5"><p className="font-semibold">{user.firstName} {user.lastName}</p><p className="mb-2 text-sm break-all text-muted-foreground">{user.email}</p><Badge>{t.levels[user.levelId]}</Badge></Card></section>
      <section><SectionHead title={a.title} note={a.intro} /><Card className="flex flex-col gap-4 p-5">
        <div><Light state={key ? "good" : "warn"} label={key ? `${t.settings.isSet}${key.last4 ? `, ${t.settings.endsIn} ${key.last4}` : ""}` : t.settings.missing} />{key && <p className="text-sm text-muted-foreground">{t.keys.updated} {formatDateTime(key.updatedAt, lang)}</p>}</div>
        <OwnKey has={!!key} t={t} />
        <p className="text-sm text-muted-foreground">{a.where} <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener noreferrer" className="text-foreground underline underline-offset-4">{a.open}</a></p>
      </Card></section>
    </div>
  );
}
