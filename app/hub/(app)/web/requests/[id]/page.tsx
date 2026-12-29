import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Paperclip } from "lucide-react";
import { openPage } from "@/components/hub/open-page";
import { StatusTag } from "@/components/hub/status";
import { CommentForm, RequestStatusSelect } from "@/components/hub/status-controls";
import { getRequest } from "@/lib/data/hub-web";
import { formatDateTime } from "@/lib/hub/format";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("request_status")).title });

export default async function RequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { denied, t: all, lang } = await openPage("request_status");
  if (denied) return denied;
  const request = await getRequest((await params).id);
  if (!request) notFound();
  const t = all.requests;
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/web/requests" className="inline-flex min-h-11 items-center underline underline-offset-4">{t.back}</Link>
      <h1 className="mt-2 text-3xl break-words">{request.title}</h1>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <StatusTag status={request.status} label={t.status[request.status]} />
        <p className="text-sm text-muted-foreground">{t.sentBy} {request.author}, {formatDateTime(request.createdAt, lang)}</p>
      </div>
      {request.description && <p className="mt-5 max-w-prose break-words whitespace-pre-line">{request.description}</p>}
      {request.attachments.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-2" aria-label={t.files}>
          {request.attachments.map((a) => (
            <li key={a.id} className="max-w-full"><a href={`/files/${a.id}`} target="_blank" rel="noopener" className="flex min-h-11 items-center gap-2 rounded-lg border px-3 hover:bg-muted">
              <Paperclip aria-hidden className="size-4 shrink-0" /><span className="truncate">{a.name}</span></a></li>
          ))}
        </ul>
      )}
      {request.canEdit && <div className="mt-6"><RequestStatusSelect id={request.id} status={request.status} t={t} /></div>}
      <section aria-labelledby="comentarios" className="mt-10">
        <h2 id="comentarios" className="text-xl">{t.comments}</h2>
        {!request.comments.length && <p className="mt-2 text-muted-foreground">{t.noComments}</p>}
        <ul className="my-4 flex flex-col gap-4">
          {request.comments.map((c) => (
            <li key={c.id} className="rounded-xl bg-secondary p-4"><p className="text-sm text-muted-foreground"><strong className="text-foreground">{c.author}</strong>, {formatDateTime(c.createdAt, lang)}</p><p className="mt-1 break-words whitespace-pre-line">{c.text}</p></li>
          ))}
        </ul>
        {request.canComment && <CommentForm id={request.id} t={t} />}
      </section>
    </div>
  );
}
