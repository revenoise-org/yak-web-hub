import { client } from "@/client";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BrandGuide } from "@/components/brand/guide";
import { BrandLogo } from "@/components/brand-logo";
import { Tabs } from "@/components/hub/tabs";
import { getPublicBrand } from "@/lib/data/docs";
import type { HubLang } from "@/lib/data/types";
import { brandIntro } from "@/client/brandbook";
import { PUBLIC_BRAND_TABS, say, type BrandTab } from "@/lib/hub/brandbook";
import { brandbookStrings } from "@/lib/i18n/brandbook";
import { hubDocsStrings } from "@/lib/i18n/hub-docs";
import { WEB_TEST_URL } from "@/lib/routing";
import { getSiteSearch } from "@/lib/data/web";
import { SITE_URL } from "@/lib/web/config";

/** Un cambio en Drive se ve en unos minutos. */
export const revalidate = 300;
type Props = { params: Promise<{ lang: string; tab?: string[] }> };

/** Los demás idiomas no llegan aquí: `routeRequest` los manda al inglés. */
export const generateStaticParams = ({ params }: { params: { lang: string } }) => (isBrandLang(params.lang) ? PUBLIC_BRAND_TABS.map((x) => ({ tab: x === "story" ? [] : [x] })) : []);
const isBrandLang = (lang: string): lang is HubLang => lang === "es" || lang === "en";
const path = (lang: HubLang, tab: BrandTab) => `/${lang}/brandbook${tab === "story" ? "" : `/${tab}`}`;

async function load({ params }: Props) {
  const { lang, tab: parts } = await params;
  const tab = parts ? PUBLIC_BRAND_TABS.find((x) => x !== "story" && parts.length === 1 && x === parts[0]) : "story";
  if (!isBrandLang(lang) || !tab) notFound();
  return { lang, tab, t: hubDocsStrings[lang].branding, own: brandbookStrings[lang] };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang, tab, t, own } = await load(props);
  const title = tab === "story" ? own.site : `${t.tabs[tab]} · ${own.site}`, description = tab === "story" ? own.description : say(brandIntro[tab].text, lang);
  return {
    metadataBase: new URL((await getSiteSearch()).listed ? SITE_URL : WEB_TEST_URL), title, description,
    openGraph: { title, description, url: path(lang, tab), siteName: client.name, type: "website", images: [{ url: `/${lang}/og`, width: 1200, height: 630, alt: client.name }] },
    // Se comparte con enlace: no sale en buscadores.
    robots: { index: false, follow: false },
  };
}

export default async function PublicBrandbook(props: Props) {
  const { lang, tab, t, own } = await load(props);
  const files = await getPublicBrand(lang), at = PUBLIC_BRAND_TABS.indexOf(tab), previous = PUBLIC_BRAND_TABS[at - 1], next = PUBLIC_BRAND_TABS[at + 1], other = lang === "es" ? "en" : "es";
  const step = "flex min-h-12 items-center gap-2 rounded-full px-5 font-heading font-bold";
  return (
    <div className="light min-h-dvh bg-background text-foreground">
      <a href="#contenido" className="sr-only rounded-lg bg-noche px-4 py-3 text-espuma focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50">{own.skip}</a>
      <header className="bg-laguna text-noche"><div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3"><a href={`/${lang}`} aria-label={own.home}><BrandLogo mark className="h-9" /></a><Link href={path(lang, "story")} className="flex min-h-11 items-center font-heading text-lg font-bold">{own.title}</Link></div>
        <Link href={path(other, tab)} hrefLang={other} lang={other} className="flex min-h-11 items-center rounded-full px-4 font-bold hover:bg-espuma">{own.other}</Link>
      </div></header>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <Tabs label={own.sections} items={PUBLIC_BRAND_TABS.map((x) => ({ href: path(lang, x), label: t.tabs[x], active: x === tab }))} />
        <main id="contenido"><BrandGuide tab={tab} lang={lang} t={t} files={files} roomy title="h1" /></main>
        <div className="mt-14 flex flex-wrap justify-between gap-3">
          {previous ? <Link href={path(lang, previous)} aria-label={`${own.previous}: ${t.tabs[previous]}`} className={`${step} ring-[1.5px] ring-noche ring-inset hover:bg-agua`}><ArrowLeft aria-hidden className="size-4" />{t.tabs[previous]}</Link> : <span />}
          {next && <Link href={path(lang, next)} aria-label={`${own.next}: ${t.tabs[next]}`} className={`${step} bg-noche text-espuma hover:bg-noche/85`}>{t.tabs[next]}<ArrowRight aria-hidden className="size-4" /></Link>}
        </div>
      </div>
      <footer className="mt-10 bg-noche px-4 py-10 text-center text-espuma"><BrandLogo mark light className="mx-auto h-10" /><p className="mt-3">Where stories begin.</p></footer>
    </div>
  );
}
