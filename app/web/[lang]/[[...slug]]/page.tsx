import { client } from "@/client";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RoomPageView } from "@/components/web/room-page";
import { WebPageView } from "@/components/web/page-view";
import { getPublicContent } from "@/lib/data/web";
import { INDEXABLE } from "@/lib/web/config";
import { isPageSlug, PAGE_SLUGS } from "@/lib/web/content";
import { isWebLang, LOCALES } from "@/lib/web/langs";
import { pickText } from "@/lib/web/localized";
import { findRoom, roomPath, roomsOf } from "@/lib/web/rooms";
import { absolute, languageAlternates, pageTitle, roomData, structuredData } from "@/lib/web/seo";

/** Se prepara al guardar un cambio; además se renueva cada hora, por si la semana terminó. */
export const revalidate = 300;

type Props = { params: Promise<{ lang: string; slug?: string[] }> };

export async function generateStaticParams() {
  const rooms = roomsOf(await getPublicContent("rooms"));
  return [...PAGE_SLUGS.map((slug) => ({ slug: slug === "home" ? [] : [slug] })), ...rooms.map((r) => ({ slug: roomPath(r, rooms).split("/") }))];
}

async function load({ params }: Props) {
  const { lang, slug } = await params;
  const name = slug?.length ? slug.join("/") : "home";
  if (!isWebLang(lang)) notFound();
  if (slug?.length === 2) {
    const content = await getPublicContent("rooms"), room = findRoom(content, name);
    if (!room || !content.page) notFound();
    return { lang, page: content.page, content, room, path: name };
  }
  if (!isPageSlug(name) || slug?.[0] === "home") notFound();
  const content = await getPublicContent(name);
  if (!content.page) notFound();
  return { lang, page: content.page, content, room: undefined, path: content.page.slug };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang, page, content, room, path } = await load(props);
  const title = room ? `${pickText(room.texts.name, lang)} | ${client.name}` : pageTitle(page, lang), description = pickText(room ? room.texts.text : page.seoDescription, lang);
  const photo = room?.mediaId ? content.media[room.mediaId] : undefined;
  return {
    title, description,
    alternates: { canonical: absolute(lang, path), languages: languageAlternates(path) },
    openGraph: { title, description, url: absolute(lang, path), siteName: client.name, locale: LOCALES[lang].replace("-", "_"), type: "website", images: [photo ? { url: photo.url, width: photo.width, height: photo.height, alt: title } : { url: `/${lang}/og`, width: 1200, height: 630, alt: client.name }] },
    twitter: { card: "summary_large_image" },
    robots: INDEXABLE ? undefined : { index: false, follow: false },
  };
}

export default async function WebPageRoute(props: Props) {
  const { lang, page, content, room } = await load(props);
  return (
    <>
      {(room ? roomData(room, content, lang) : structuredData(page, content, lang)).map((data, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      ))}
      {room ? <RoomPageView lang={lang} item={room} content={content} /> : <WebPageView lang={lang} page={page} content={content} />}
    </>
  );
}
