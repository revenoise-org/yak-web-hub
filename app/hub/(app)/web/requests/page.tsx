import type { Metadata } from "next";
import { ClipboardList, Plus } from "lucide-react";
import { Tabs } from "@/components/hub/tabs";
import { EmptyState } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
import Link from "next/link";
import { canOpenPage } from "@/lib/hub/pages";
import { openPage } from "@/components/hub/open-page";
import { StatusTag } from "@/components/hub/status";
import { Button } from "@/components/ui/button";
import { RequestQuota } from "@/components/hub/request-quota";
import { getRequestQuota, listRequests, REQUEST_STATUSES } from "@/lib/data/hub-web";
import { formatDateTime } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("request_status")).title });

export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { denied, t, lang, viewer } = await openPage("request_status");
  if (denied) return denied;
  const [{ requests, thisMonth, total }, quota] = await Promise.all([listRequests(), getRequestQuota(lang)]);
  const wanted = (await searchParams).status;
  const active = REQUEST_STATUSES.find((s) => s === wanted);
  const shown = active ? requests.filter((r) => r.status === active) : requests;
  const k = t.columns;
  return (
    <div>
      <RequestQuota {...quota} t={t.requests} />
      <div className="flex flex-wrap items-start justify-between gap-x-4">
        <Tabs label={t.requests.changeStatus} items={[{ href: "/web/requests", label: t.requests.all, active: !active }, ...REQUEST_STATUSES.map((s) => ({ href: `/web/requests?status=${s}`, label: `${t.requests.status[s]} (${requests.filter((r) => r.status === s).length})`, active: active === s }))]} />
        {canOpenPage(viewer, "request_new") && <Button asChild className="max-sm:mb-4 max-sm:w-full"><Link href="/web/request"><Plus aria-hidden />{t.requests.newOne}</Link></Button>}
      </div>
      <p className="mb-3 text-sm text-muted-foreground">{thisMonth} {t.requests.thisMonth}, {total} {t.requests.total}</p>
      {!shown.length ? <EmptyState icon={ClipboardList} title={t.requests.empty} /> : (
        <Table label={t.pages.request_status} head={[{ label: k.request }, { label: k.author }, { label: k.created }, { label: k.state }]}>
          {shown.map((r) => <Row key={r.id}><Cell><Link href={`/web/requests/${r.id}`} className="font-medium break-words underline-offset-4 hover:underline max-md:flex max-md:min-h-11 max-md:items-center">{r.title}</Link></Cell><Cell label={k.author}>{r.author}</Cell><Cell label={k.created}>{formatDateTime(r.createdAt, lang)}</Cell><Cell label={k.state}><StatusTag status={r.status} label={t.requests.status[r.status]} /></Cell></Row>)}
        </Table>
      )}
    </div>
  );
}
