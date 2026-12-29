import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageEditor } from "@/components/hub/editor/page-editor";
import { openPage } from "@/components/hub/open-page";
import { getEditorPage } from "@/lib/data/editor";
import { SITE_URL } from "@/lib/web/config";
import type { PageSlug } from "@/lib/web/content";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("web_editor")).title });

export default async function EditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { denied, t, lang } = await openPage("web_editor");
  if (denied) return denied;
  const data = await getEditorPage((await params).slug);
  if (!data) notFound();
  const host = (await headers()).get("host") ?? "";
  const webUrl = host.startsWith("hub.localhost") ? `http://${host.slice(4)}` : SITE_URL;
  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/web/editor" className="inline-flex min-h-11 items-center underline underline-offset-4">{t.editor.back}</Link>
      <h1 className="mt-1 text-3xl">{t.editor.pages[data.state.slug as PageSlug | "site"]}</h1>
      <PageEditor key={data.state.slug} initial={data.state} initialMedia={data.media} t={t.editor} hubLang={lang} webUrl={webUrl} />
    </div>
  );
}
