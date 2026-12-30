import type { Metadata } from "next";
import { openPage } from "@/components/hub/open-page";
import { Light } from "@/components/hub/charts/light";
import { listKeys } from "@/lib/data/settings";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("settings_keys")).title });

export default async function KeysPage() {
  const { denied, t: all } = await openPage("settings_keys");
  if (denied) return denied;
  const t = all.settings, keys = await listKeys();
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-3xl">{all.pages.settings_keys}</h1><p className="mt-2 mb-6 max-w-prose text-muted-foreground">{t.keysIntro}</p>
      {keys.map((p) => (
        <section key={p.id} className="mb-8"><h2 className="mb-1 text-xl">{all.providers[p.id]}</h2>{p.id === "claude" && <p className="text-muted-foreground">{t.keysClaude}</p>}
          <ul className="divide-y border-y">{p.vars.map((v) => <li key={v.name} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3"><code className="text-sm break-all">{v.name}</code><Light state={v.set ? "good" : "warn"} label={v.set ? `${t.isSet}${v.last4 ? `, ${t.endsIn} ${v.last4}` : ""}` : t.missing} /></li>)}</ul></section>
      ))}
    </div>
  );
}
