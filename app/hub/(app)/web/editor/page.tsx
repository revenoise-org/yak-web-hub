import type { Metadata } from "next";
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
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-3xl">{all.pages.web_editor}</h1>
      <p className="mt-2 text-muted-foreground">{t.intro}</p>
      <ul className="mt-6 divide-y border-y">
        {pages.map((p) => (
          <li key={p.slug}>
            <Link href={`/web/editor/${p.slug}`} className="flex flex-wrap items-center gap-x-6 gap-y-1 px-2 py-4 hover:bg-muted">
              <span className="min-w-0 flex-1 basis-56"><span className="block font-semibold">{t.pages[p.slug as PageSlug | "site"]}</span>
                <span className="text-sm text-muted-foreground">{p.publishedAt ? `${t.published}: ${formatDateTime(p.publishedAt, lang)}` : t.never}</span></span>
              {p.pending > 0 && <span className="text-sm">{p.pending} {t.pending}</span>}
              {p.toConfirm > 0 && <span className="text-sm">{p.toConfirm} {t.toConfirm}</span>}
              {p.hasDraft && <StatusTag status="new" label={t.draft} />}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
