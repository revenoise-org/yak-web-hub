import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cloudbedsUrl } from "@/components/web/blocks";
import { Checkout } from "@/components/web/checkout";
import { WebFrame } from "@/components/web/page-view";
import { getPublicContent } from "@/lib/data/web";
import { propertyCode } from "@/lib/web/booking";
import { isWebLang } from "@/lib/web/langs";
import { linkTo } from "@/lib/web/paths";
import { pickText } from "@/lib/web/localized";
import { roomsOf } from "@/lib/web/rooms";
import { webTexts } from "@/lib/web/words";

export const revalidate = 300;
type Props = { params: Promise<{ lang: string }> };

async function load({ params }: Props) {
  const { lang } = await params;
  if (!isWebLang(lang)) notFound();
  const content = await getPublicContent("book");
  return { lang, content, t: webTexts(lang, content.words), url: cloudbedsUrl(content, lang) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { t, content } = await load(props);
  // Es un paso de la reserva, no una página para buscadores.
  return { title: [t.nav.book, content.site.businessName].filter(Boolean).join(" | "), robots: { index: false, follow: false } };
}

export default async function CheckoutPage(props: Props) {
  const { lang, content, t, url } = await load(props), code = propertyCode(url);
  if (!code) redirect(linkTo(`/${lang}`, "book"));
  return (
    <WebFrame lang={lang} slug="book" content={content} shortFooter>
      <main id="main" tabIndex={-1} className="outline-none"><h1 className="sr-only">{t.nav.book}</h1><Checkout code={code} url={url} lang={lang} back={linkTo(`/${lang}`, "book")} rules={linkTo(`/${lang}`, "rules")} names={Object.fromEntries(roomsOf(content).map((r) => [r.id, pickText(r.texts.name, lang)]))} t={t} /></main>
    </WebFrame>
  );
}
