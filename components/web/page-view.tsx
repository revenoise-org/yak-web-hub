import { Fragment } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import type { BlockType, WebLang, WebPage } from "@/lib/data/types";
import type { SiteContent } from "@/lib/data/web";
import { webStrings } from "@/lib/i18n/web";
import { ADDRESS } from "@/lib/web/config";
import { pagePath } from "@/lib/web/content";
import { cn } from "@/lib/utils";
import { Block, type BlockContext } from "./blocks";
import { BookingBar } from "./booking-bar";
import { webButton } from "./button";
import { Consent, ConsentSettings } from "./consent";
import { LangMenu } from "./lang-menu";
import { MobileNav } from "./mobile-nav";

const NAV = ["rooms", "activities", "experiences", "restaurant", "gallery", "groups", "contact"] as const;

/** Encabezado y pie. `base` es "" en la web y "/preview" en la vista previa. */
export function WebFrame({ lang, slug, base = "", site, still, children }: { /** Sin efectos al bajar, para el editor. */ still?: boolean; lang: WebLang; slug: string; base?: string; site: Record<string, string>; children: React.ReactNode }) {
  const t = webStrings[lang];
  const root = `${base}/${lang}`;
  const nav = NAV.map((s) => ({ href: `${root}/${s}`, label: t.nav[s] }));
  const socials = [["Instagram", site.instagram], ["Facebook", site.facebook], ["TikTok", site.tiktok]].filter(([, url]) => url);
  const footLink = "block py-1.5 underline-offset-4 hover:underline";
  return (
    <div className={cn("bg-espuma text-noche", !still && "fx")}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-noche focus:p-3 focus:text-espuma">{t.skip}</a>
      <header className="relative z-40 flex h-16 items-center gap-2 px-2 sm:px-6">
        <MobileNav items={[...nav, { href: `${root}/book`, label: t.nav.book }]} title={t.menu} closeLabel={t.close} />
        <Link href={root} className="mr-auto flex min-h-11 items-center px-2"><BrandLogo mark className="h-10" /></Link>
        <nav aria-label={t.menu} className="hidden xl:block"><ul className="flex">
          {nav.map((i) => <li key={i.href}><Link href={i.href} aria-current={i.href === `${root}/${slug}` ? "page" : undefined} className="flex min-h-11 items-center px-3 font-medium underline-offset-8 hover:underline aria-[current=page]:underline">{i.label}</Link></li>)}
        </ul></nav>
        <LangMenu lang={lang} path={pagePath(slug)} base={base} label={t.language} />
        <Link href={`${root}/book`} className={webButton("dark", "min-h-11 max-sm:hidden")}>{t.nav.book}</Link>
      </header>
      {children}
      <footer className="bg-noche pb-28 text-espuma sm:pb-10">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div><BrandLogo light className="h-28" /><address className="mt-4 max-w-xs not-italic">{ADDRESS.street}, {ADDRESS.postalCode} {ADDRESS.city}, {ADDRESS.region}</address>
            {site.whatsapp && <a href={site.whatsapp} target="_blank" rel="noopener" className="mt-4 inline-block py-1 font-bold text-arena underline underline-offset-4">{t.whatsapp}</a>}</div>
          <nav aria-label={t.footer.explore}><h2 className="mb-1 text-lg">{t.footer.explore}</h2>{nav.map((i) => <Link key={i.href} href={i.href} className={footLink}>{i.label}</Link>)}</nav>
          <div><h2 className="mb-1 text-lg">{t.footer.follow}</h2>{socials.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noopener" className={footLink}>{name}</a>)}</div>
          <div><h2 className="mb-1 text-lg">{t.footer.legal}</h2>
            <Link href={`${root}/privacy`} className={footLink}>{t.nav.privacy}</Link><Link href={`${root}/cookies`} className={footLink}>{t.nav.cookies}</Link><ConsentSettings label={t.consent.settings} /></div>
        </div>
      </footer>
      {!base && <Consent t={t.consent} />}
    </div>
  );
}

export function WebPageView({ lang, page, content, preview = false, edit }: { lang: WebLang; page: WebPage; content: SiteContent; preview?: boolean; /** En el editor: nombre de cada bloque, para los que no tienen nada que mostrar. */ edit?: Partial<Record<BlockType, string>> }) {
  const base = preview ? "/preview" : "";
  const ctx: BlockContext = { lang, root: `${base}/${lang}`, content, preview, edit: !!edit };
  const bar = <BookingBar action={`${ctx.root}/book`} t={webStrings[lang].booking} />;
  const leads = ["hero", "page_title"].includes(page.blocks[0]?.type);
  return (
    <WebFrame lang={lang} slug={page.slug} base={base} site={content.site} still={!!edit}>
      {/* La barra va dentro de main para quedarse fija durante toda la página. */}
      <main id="main" tabIndex={-1} className="outline-none">
        {!leads && bar}
        {page.blocks.map((block, i) => <Fragment key={block.id}>{edit ? <div data-block={block.id} data-name={edit[block.type]} className={block.visible ? undefined : "opacity-30"}><Block block={block} ctx={ctx} /></div> : <Block block={block} ctx={ctx} />}{leads && i === 0 && bar}</Fragment>)}
      </main>
    </WebFrame>
  );
}
