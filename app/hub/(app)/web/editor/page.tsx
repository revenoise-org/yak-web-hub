import type { Metadata } from "next";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Cell, Row, Table } from "@/components/ui/table";
import Link from "next/link";
import { openPage } from "@/components/hub/open-page";
import { StatusTag } from "@/components/hub/status";
import { listEditorPages } from "@/lib/data/editor";
import type { PageSlug } from "@/lib/web/content";
import { formatDateTime } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("web_editor")).title });

export default async function EditorPages() {
  const { denied, t: all, lang } = await openPage("web_editor");
  if (denied) return denied;
  const t = all.editor;
  const pages = await listEditorPages();
  const k = all.columns;
  return (
    <div>
      <p className="mb-4 text-sm text-muted-foreground">{t.intro}</p>
      <Table label={all.pages.web_editor} head={[{ label: k.page }, { label: k.published }, { label: k.pending }, { label: k.state }, { label: all.shell.actions, className: "text-right" }]}>
        {pages.map((p) => { const name = t.pages[p.slug as PageSlug | "site"]; return (
          <Row key={p.slug}>
            <Cell><Link href={`/web/editor/${p.slug}`} className="font-medium underline-offset-4 hover:underline max-md:flex max-md:min-h-11 max-md:items-center">{name}</Link></Cell>
            <Cell label={k.published}>{p.publishedAt ? formatDateTime(p.publishedAt, lang) : <span className="text-muted-foreground">{t.never}</span>}</Cell>
            <Cell label={k.pending}>{[p.pending > 0 && `${p.pending} ${t.pending}`, p.toConfirm > 0 && `${p.toConfirm} ${t.toConfirm}`].filter(Boolean).join(", ")}</Cell>
            <Cell label={k.state}>{p.hasDraft && <StatusTag status="new" label={t.draft} />}</Cell>
            <Cell className="md:text-right"><Button asChild variant="outline" size="sm"><Link href={`/web/editor/${p.slug}`} aria-label={`${all.records.edit}: ${name}`}><Pencil aria-hidden />{all.records.edit}</Link></Button></Cell>
          </Row>); })}
      </Table>
    </div>
  );
}
