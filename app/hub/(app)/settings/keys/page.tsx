import type { Metadata } from "next";
import { SectionHead } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
import { openPage } from "@/components/hub/open-page";
import { Light } from "@/components/hub/charts/light";
import { listKeys } from "@/lib/data/settings";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("settings_keys")).title });

export default async function KeysPage() {
  const { denied, t: all } = await openPage("settings_keys");
  if (denied) return denied;
  const t = all.settings, keys = await listKeys();
  return (
    <div>
      <p className="mb-6 max-w-prose text-sm text-muted-foreground">{t.keysIntro}</p>
      <div className="flex flex-col gap-8">{keys.map((p) => (
        <section key={p.id}><SectionHead title={all.providers[p.id]} note={p.id === "claude" ? t.keysClaude : undefined} />
          <Table label={all.providers[p.id]} head={[{ label: all.columns.key }, { label: all.columns.state, className: "md:w-72" }]}>
            {p.vars.map((v) => <Row key={v.name}><Cell><code className="text-sm break-all">{v.name}</code></Cell><Cell label={all.columns.state}><Light state={v.set ? "good" : "warn"} label={v.set ? `${t.isSet}${v.last4 ? `, ${t.endsIn} ${v.last4}` : ""}` : t.missing} /></Cell></Row>)}
          </Table></section>
      ))}</div>
    </div>
  );
}
