import type { Metadata } from "next";
import { headers } from "next/headers";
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
  return <PageEditor key={data.state.slug} name={t.editor.pages[data.state.slug as PageSlug | "site"]} initial={data.state} initialMedia={data.media} t={t.editor} c={t.canvas} hubLang={lang} webUrl={webUrl} />;
}
