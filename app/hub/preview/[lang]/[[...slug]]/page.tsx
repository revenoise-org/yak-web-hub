import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EditCanvas } from "@/components/hub/editor/canvas";
import { openPage } from "@/components/hub/open-page";
import { WebPageView } from "@/components/web/page-view";
import { getEditorPage, getPreview } from "@/lib/data/editor";
import { isPageSlug } from "@/lib/web/content";
import { isWebLang } from "@/lib/web/langs";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("web_editor")).title });

/** El borrador con el mismo diseño de la web. */
export default async function PreviewPage({ params, searchParams }: { params: Promise<{ lang: string; slug?: string[] }>; searchParams: Promise<{ edit?: string }> }) {
  const { denied, t } = await openPage("web_editor");
  if (denied) return <main className="p-6">{denied}</main>;
  const { lang, slug } = await params;
  const name = slug?.join("/") ?? "home";
  if (!isWebLang(lang) || !isPageSlug(name)) notFound();
  const content = await getPreview(name);
  if (!content.page) notFound();
  // Dentro del editor: la misma página, pero cada clic elige qué cambiar.
  if ((await searchParams).edit === "1") {
    const data = await getEditorPage(name);
    return <div className="light"><EditCanvas lang={lang} page={data?.state.page ?? content.page} content={content} names={t.editor.blocks} /></div>;
  }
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
