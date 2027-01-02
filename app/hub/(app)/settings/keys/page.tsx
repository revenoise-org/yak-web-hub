import type { Metadata } from "next";
import Link from "next/link";
import { SectionHead } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
import { openPage } from "@/components/hub/open-page";
import { Light } from "@/components/hub/charts/light";
import { ConnectionKey } from "@/components/hub/settings/keys";
import { listKeys } from "@/lib/data/keys";
import { formatDateTime } from "@/lib/hub/format";
import { canOpenPage } from "@/lib/hub/pages";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("settings_keys")).title });

export default async function KeysPage() {
  const { denied, t: all, lang, viewer } = await openPage("settings_keys");
  if (denied) return denied;
  const t = all.settings, k = all.keys, { providers, can } = await listKeys();
  return (
    <div>
      <p className="max-w-prose text-sm text-muted-foreground">{k.intro}</p>
      <p className="mt-2 max-w-prose text-sm text-muted-foreground">{k.later}</p>
      <p className="mt-2 mb-6 max-w-prose text-sm text-muted-foreground">{k.claude} {canOpenPage(viewer, "settings_account") && <Link href="/settings/account" className="underline underline-offset-4">{all.report.goAccount}</Link>}</p>
      <div className="flex flex-col gap-8">{providers.map((p) => (
        <section key={p.id}><SectionHead title={all.providers[p.id]} />{p.id === "google_flyers" && <p className="mb-3 max-w-prose text-sm text-muted-foreground">{k.flyers}</p>}
          <Table label={all.providers[p.id]} head={[{ label: all.columns.key }, { label: all.columns.state, className: "md:w-72" }, { label: all.shell.actions, className: "text-right md:w-48" }]}>
            {p.vars.map((v) => <Row key={v.name}><Cell><code className="text-sm break-all">{v.name}</code></Cell>
              <Cell label={all.columns.state}><Light state={v.from ? "good" : "warn"} label={v.from ? `${t.isSet}${v.last4 ? `, ${t.endsIn} ${v.last4}` : ""}` : t.missing} />{v.from && <span className="block text-xs text-muted-foreground">{v.from === "file" ? k.fromFile : `${k.updated} ${formatDateTime(v.updatedAt!, lang)}`}</span>}</Cell>
              <Cell><ConnectionKey name={v.name} has={!!v.from} stored={v.from === "hub"} can={can} t={all} /></Cell></Row>)}
          </Table></section>
      ))}</div>
    </div>
  );
}
