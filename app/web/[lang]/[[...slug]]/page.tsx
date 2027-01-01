import { client } from "@/client";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { PostPageView } from "@/components/web/blog";
import { RoomPageView } from "@/components/web/room-page";
import { WebPageView } from "@/components/web/page-view";
import { getPublicContent } from "@/lib/data/web";
import type { WebLang } from "@/lib/data/types";
import { isPageSlug, PAGE_SLUGS } from "@/lib/web/content";
import { isWebLang, LOCALES } from "@/lib/web/langs";
import { houseToday } from "@/lib/web/booking";
import { BLOG_PAGE, findPost, postPath, postsOf } from "@/lib/web/posts";
import { findRoom, roomPath, roomsOf } from "@/lib/web/rooms";
import { webPath } from "@/lib/web/paths";
import { languageAlternates, postData, seoTexts, roomData, structuredData } from "@/lib/web/seo";

/** Se prepara al guardar un cambio; además se renueva cada hora, por si la semana terminó. */
export const revalidate = 300;

type Props = { params: Promise<{ lang: string; slug?: string[] }> };

export async function generateStaticParams({ params: { lang } }: { params: { lang: string } }) {
  const content = await getPublicContent("rooms"), rooms = roomsOf(content);
  return [...postsOf(content, houseToday()).map((p) => ({ slug: postPath(p).split("/") })), ...PAGE_SLUGS.map((slug) => ({ slug: slug === "home" ? [] : [slug] })), ...rooms.map((r) => ({ slug: roomPath(r, rooms, isWebLang(lang) ? lang : "en").split("/") }))];
}

async function load({ params }: Props) {
  const { lang, slug } = await params;
  const name = slug?.length ? slug.join("/") : "home";
  if (!isWebLang(lang)) notFound();
  if (slug?.length === 2 && slug[0] === BLOG_PAGE) {
    const content = await getPublicContent(BLOG_PAGE), post = findPost(postsOf(content, houseToday()), name);
    if (!post || !content.page) notFound();
    return { lang, page: content.page, content, room: undefined, post, path: name };
  }
  if (slug?.length === 2) {
    const content = await getPublicContent("rooms"), room = findRoom(content, name, lang);
    if (!room || !content.page) notFound();
    const own = (l: WebLang) => roomPath(room, roomsOf(content), l);
    // Llegó con su nombre en inglés: se manda a la dirección de su idioma.
    if (own(lang) !== name) permanentRedirect(`/${lang}${webPath(lang, own(lang))}`);
    return { lang, page: content.page, content, room, post: undefined, path: own };
  }
  if (!isPageSlug(name) || slug?.[0] === "home") notFound();
  const content = await getPublicContent(name);
  if (!content.page) notFound();
  return { lang, page: content.page, content, room: undefined, post: undefined, path: content.page.slug };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang, page, content, room: own, post, path } = await load(props);
  const room = own ?? post;
  const { title, description } = seoTexts(page, lang, room, content.site.businessName || undefined, own && client.address.city), url = languageAlternates(path)[lang];
  const photo = [room?.mediaId, page.seoImage, content.shareImage].map((id) => id && content.media[id]).find((m) => !!m);
  return {
    title, description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: { title, description, url, siteName: content.site.businessName || client.name, locale: LOCALES[lang].replace("-", "_"), type: "website", images: [photo ? { url: photo.url, width: photo.width, height: photo.height, alt: title } : { url: `/${lang}/og`, width: 1200, height: 630, alt: client.name }] },
    twitter: { card: "summary_large_image" },
    robots: content.listed ? undefined : { index: false, follow: false },
  };
}

export default async function WebPageRoute(props: Props) {
  const { lang, page, content, room, post } = await load(props);
  return (
    <>
      {(post ? postData(post, content, lang) : room ? roomData(room, content, lang) : structuredData(page, content, lang)).map((data, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      ))}
      {post ? <PostPageView lang={lang} item={post} content={content} /> : room ? <RoomPageView lang={lang} item={room} content={content} /> : <WebPageView lang={lang} page={page} content={content} />}
    </>
  );
}
