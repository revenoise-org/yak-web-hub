import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { openPage } from "@/components/hub/open-page";
import { WebPageView } from "@/components/web/page-view";
import { getPreview } from "@/lib/data/editor";
import { isPageSlug } from "@/lib/web/content";
import { isWebLang } from "@/lib/web/langs";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("web_editor")).title });

/** El borrador con el mismo diseño de la web. */
export default async function PreviewPage({ params }: { params: Promise<{ lang: string; slug?: string[] }> }) {
  const { denied, t } = await openPage("web_editor");
  if (denied) return <main className="p-6">{denied}</main>;
  const { lang, slug } = await params;
  const name = slug?.join("/") ?? "home";
  if (!isWebLang(lang) || !isPageSlug(name)) notFound();
  const content = await getPreview(name);
  if (!content.page) notFound();
  return (
    <div className="light" lang={lang}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 bg-arena px-4 py-1 text-sm text-noche">
        <p className="font-medium">{t.editor.previewBar}</p>
        <Link href={`/web/editor/${name}`} className="flex min-h-11 items-center font-bold underline underline-offset-4">{t.editor.backToEditor}</Link>
      </div>
      <WebPageView lang={lang} page={content.page} content={content} preview />
    </div>
  );
}
