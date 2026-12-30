import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WebPageView } from "@/components/web/page-view";
import { getPublicContent } from "@/lib/data/web";
import { INDEXABLE } from "@/lib/web/config";
import { isPageSlug, PAGE_SLUGS } from "@/lib/web/content";
import { isWebLang, LOCALES } from "@/lib/web/langs";
import { pickText } from "@/lib/web/localized";
import { absolute, languageAlternates, pageTitle, structuredData } from "@/lib/web/seo";

/** Se prepara al guardar un cambio; además se renueva cada hora, por si la semana terminó. */
export const revalidate = 3600;

type Props = { params: Promise<{ lang: string; slug?: string[] }> };

export const generateStaticParams = () => PAGE_SLUGS.map((slug) => ({ slug: slug === "home" ? [] : [slug] }));

async function load({ params }: Props) {
  const { lang, slug } = await params;
  const name = slug?.length ? slug.join("/") : "home";
  if (!isWebLang(lang) || !isPageSlug(name) || slug?.[0] === "home") notFound();
  const content = await getPublicContent(name);
  if (!content.page) notFound();
  return { lang, page: content.page, content };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang, page } = await load(props);
  const title = pageTitle(page, lang), description = pickText(page.seoDescription, lang);
  return {
    title, description,
    alternates: { canonical: absolute(lang, page.slug), languages: languageAlternates(page.slug) },
    openGraph: { title, description, url: absolute(lang, page.slug), siteName: "The Yak Lake House", locale: LOCALES[lang].replace("-", "_"), type: "website", images: [{ url: `/${lang}/og`, width: 1200, height: 630, alt: "The Yak Lake House" }] },
    twitter: { card: "summary_large_image" },
    robots: INDEXABLE ? undefined : { index: false, follow: false },
  };
}

export default async function WebPageRoute(props: Props) {
  const { lang, page, content } = await load(props);
  return (
    <>
      {structuredData(page, content, lang).map((data, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      ))}
      <WebPageView lang={lang} page={page} content={content} />
    </>
  );
}
