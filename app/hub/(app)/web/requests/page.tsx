import type { Metadata } from "next";
import Link from "next/link";
import { openPage } from "@/components/hub/open-page";
import { StatusTag } from "@/components/hub/status";
import { Button } from "@/components/ui/button";
import { listRequests, REQUEST_STATUSES } from "@/lib/data/hub-web";
import { formatDateTime } from "@/lib/hub/format";
import { can } from "@/lib/permissions/check";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("request_status")).title });

export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { denied, t, lang, viewer } = await openPage("request_status");
  if (denied) return denied;
  const { requests, thisMonth, total } = await listRequests();
  const wanted = (await searchParams).status;
  const active = REQUEST_STATUSES.find((s) => s === wanted);
  const shown = active ? requests.filter((r) => r.status === active) : requests;
  const tab = "flex min-h-11 items-center rounded-lg px-3 font-medium hover:bg-muted aria-[current=true]:bg-accent aria-[current=true]:text-accent-foreground";
  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl">{t.pages.request_status}</h1>
          <p className="mt-1 text-muted-foreground">{thisMonth} {t.requests.thisMonth}, {total} {t.requests.total} ({t.requests.noLimit})</p>
        </div>
        {can(viewer, "requests", "create") && <Button asChild><Link href="/web/request">{t.requests.newOne}</Link></Button>}
      </div>
      <nav aria-label={t.requests.changeStatus} className="mt-5 flex flex-wrap gap-1">
        <Link href="/web/requests" aria-current={!active || undefined} className={tab}>{t.requests.all}</Link>
        {REQUEST_STATUSES.map((s) => <Link key={s} href={`/web/requests?status=${s}`} aria-current={active === s || undefined} className={tab}>{t.requests.status[s]} ({requests.filter((r) => r.status === s).length})</Link>)}
      </nav>
      {!shown.length && <p className="mt-6 text-muted-foreground">{t.requests.empty}</p>}
      <ul className="mt-4 divide-y border-y">
        {shown.map((r) => (
          <li key={r.id}>
            <Link href={`/web/requests/${r.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-2 py-4 hover:bg-muted">
              <span className="min-w-0 flex-1 basis-64"><span className="block font-semibold break-words">{r.title}</span><span className="text-sm text-muted-foreground">{r.author}, {formatDateTime(r.createdAt, lang)}</span></span>
              <StatusTag status={r.status} label={t.requests.status[r.status]} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
