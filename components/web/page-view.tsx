import { client } from "@/client";
import { Fragment } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import type { BlockType, WebItem, WebLang, WebPage } from "@/lib/data/types";
import type { SiteContent } from "@/lib/data/web";
import { addressLine } from "@/lib/web/config";
import { NAV_PAGES, NAV_PLACES, type NavPage } from "@/lib/web/content";
import { WEB_LANGS } from "@/lib/web/langs";
import { linkTo } from "@/lib/web/paths";
import { pickText } from "@/lib/web/localized";
import { webTexts, withAlts } from "@/lib/web/words";
import { socialLinks } from "@/lib/web/social";
import { cn } from "@/lib/utils";
import { Block, DirectOffer, type BlockContext } from "./blocks";
import { BookingBar } from "./booking-bar";
import { webButton } from "./button";
import { Consent, ConsentSettings } from "./consent";
import { LangMenu } from "./lang-menu";
import { MobileNav } from "./mobile-nav";
import { PromoRibbon } from "./promo-ribbon";
import { Reveal } from "./reveal";
import { SafetyNote } from "./safety";

/** Encabezado y pie. `base` es "" en la web y "/preview" en la vista previa. */
export function WebFrame({ lang, slug: at, base = "", content: { site, frame, tracking, ribbon, words, glow }, still, focused, children }: { content: Pick<SiteContent, "site" | "frame" | "tracking" | "ribbon" | "words"> & Partial<Pick<SiteContent, "glow">>; /** Sin efectos al bajar, para el editor. */ still?: boolean; /** Al dejar los datos de la reserva: arriba solo el logo y abajo el aviso contra fraudes y lo legal. Cambiar de idioma ahí borraría lo elegido. */ focused?: boolean; lang: WebLang; /** Página, o su dirección según el idioma. */ slug: string | ((lang: WebLang) => string); base?: string; children: React.ReactNode }) {
  const t = webTexts(lang, words);
  const root = `${base}/${lang}`, slug = typeof at === "string" ? at : at(lang);
  const pages: Pick<WebItem, "id" | "texts" | "features">[] = frame?.items ?? NAV_PAGES.filter((id) => id !== "blog").map((id) => ({ id, texts: {}, features: [...NAV_PLACES] }));
  const linksIn = (place: (typeof NAV_PLACES)[number]) => pages.filter((p) => p.features?.includes(place)).map((p) => ({ href: linkTo(root, p.id), label: pickText(p.texts.name, lang) || t.nav[p.id as NavPage] }));
  const nav = linksIn("menu"), footNav = linksIn("footer"), socials = socialLinks(site);
  const goodbye = pickText(frame?.texts.title, lang), about = pickText(frame?.texts.text, lang);
  const footLink = "block py-2 underline-offset-4 hover:underline";
  return (
    <div className={cn("web bg-espuma text-noche", !still && "fx", glow && "glow")}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-noche focus:p-3 focus:text-espuma">{t.skip}</a>
      {ribbon && !focused && <PromoRibbon ribbon={ribbon} lang={lang} root={root} t={t} />}
      <header className="relative z-40 flex h-16 items-center gap-2 px-2 sm:px-6">
        {!focused && <MobileNav items={[...nav, { href: linkTo(root, "book"), label: t.nav.book }]} title={t.menu} closeLabel={t.close} />}
        <Link href={root} className="mr-auto flex min-h-11 items-center px-2"><BrandLogo mark className="h-10" /></Link>
        {!focused && <><nav aria-label={t.menu} className="hidden xl:block"><ul className="flex">
          {nav.map((i) => <li key={i.href}><Link href={i.href} aria-current={i.href === linkTo(root, slug) ? "page" : undefined} className="flex min-h-11 items-center px-3 font-medium underline-offset-8 hover:underline aria-[current=page]:underline">{i.label}</Link></li>)}
        </ul></nav>
        <LangMenu lang={lang} links={Object.fromEntries(WEB_LANGS.map((l) => [l, linkTo(`${base}/${l}`, typeof at === "string" ? at : at(l))]))} label={t.language} />
        <Link href={linkTo(root, "book")} className={webButton("dark", "min-h-11 max-sm:hidden")}>{t.nav.book}</Link></>}
      </header>
      {children}
      {focused ? <footer className="bg-noche text-espuma">
        {/* En celular, el botón del motor se queda fijo abajo y taparía el final. Lo legal abre aparte, para no perder lo que ya se escribió. */}
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 pt-6 pb-32 text-sm sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:pb-6">
          <SafetyNote t={t.safety} className="max-w-md" />
          <div className="flex flex-wrap items-center gap-x-5">{(["rules", "privacy", "cookies"] as const).map((id) => <a key={id} href={linkTo(root, id)} target="_blank" rel="noopener" className={footLink}>{t.nav[id]}</a>)}<ConsentSettings label={t.consent.settings} /><p className="py-2">© {client.name}</p></div>
        </div>
      </footer> : <footer className="bg-noche pb-6 text-espuma sm:pb-10">
        <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8 sm:pt-16">
          <div className="grid gap-x-12 gap-y-4 sm:gap-y-8 lg:grid-cols-[2fr_1fr_1fr]">
            <div>
              {goodbye && <p className="max-w-lg font-heading text-3xl leading-none font-extrabold text-balance sm:text-6xl">{goodbye}</p>}
              {about && <p className="mt-4 hidden max-w-md text-lg text-pretty sm:block">{about}</p>}
              <div className="mt-5 flex flex-wrap gap-3 sm:mt-8"><Link href={linkTo(root, "book")} className={webButton("primary", "max-sm:min-h-11 max-sm:flex-1 max-sm:px-4")}>{t.nav.book}</Link></div>
              <SafetyNote t={t.safety} className="mt-5 max-w-md text-sm sm:mt-8" />
            </div>
            {(footNav.length > 0 || site.whatsapp) && <nav aria-label={t.footer.explore}><h2 className="mb-1 text-lg max-sm:sr-only">{t.footer.explore}</h2><ul className="grid grid-cols-2 gap-x-6 sm:block">{footNav.map((i) => <li key={i.href}><Link href={i.href} className={footLink}>{i.label}</Link></li>)}{/* Para dudas, sin competir con Reservar. */}{site.whatsapp && <li><a href={site.whatsapp} target="_blank" rel="noopener" className={footLink}>{t.doubts}</a></li>}</ul></nav>}
            <div className="max-sm:contents">
              {socials.length > 0 && <div><h2 className="mb-1 text-lg max-sm:sr-only">{t.footer.follow}</h2><div className="flex flex-wrap gap-x-6 sm:block">{socials.map(({ name, url }) => <a key={name} href={url} target="_blank" rel="noopener" className={cn(footLink, "max-sm:font-bold")}>{name}</a>)}</div></div>}
              <div className="text-sm sm:mt-8 sm:text-base max-sm:order-last"><h2 className="mb-1 text-lg max-sm:sr-only">{t.footer.legal}</h2>
                <div className="flex flex-wrap gap-x-5 sm:flex-col"><Link href={linkTo(root, "rules")} className={footLink}>{t.nav.rules}</Link><Link href={linkTo(root, "privacy")} className={footLink}>{t.nav.privacy}</Link><Link href={linkTo(root, "cookies")} className={footLink}>{t.nav.cookies}</Link><ConsentSettings label={t.consent.settings} /></div></div>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-x-5 border-t border-espuma/20 pt-4 sm:mt-12 sm:justify-between sm:pt-8">
            <Link href={root} aria-label={t.nav.home} className="shrink-0"><BrandLogo light className="h-14 sm:h-20" /></Link><div className="text-sm sm:contents"><address className="max-w-md not-italic">{addressLine(site)}{(site.phone || site.email) && <span className="flex flex-wrap gap-x-5">{site.phone && <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className={footLink}>{site.phone}</a>}{site.email && <a href={`mailto:${site.email}`} className={footLink}>{site.email}</a>}</span>}</address><p className="max-sm:mt-1">© {client.name}</p></div>
          </div>
        </div>
      </footer>}
      {!still && <Reveal />}
      {!base && <Consent t={t.consent} ids={tracking} />}
    </div>
  );
}

export function WebPageView({ lang, page, content: all, preview = false, edit }: { lang: WebLang; page: WebPage; content: SiteContent; preview?: boolean; /** En el editor: nombre de cada bloque, para los que no tienen nada que mostrar. */ edit?: Partial<Record<BlockType, string>> }) {
  const base = preview ? "/preview" : "";
  const content = { ...all, media: withAlts(all.media, all.photos, lang) };
  const ctx: BlockContext = { lang, root: `${base}/${lang}`, content, preview, edit: !!edit };
  // "Reserva directa" se lee junto a las fechas; en celular, en un renglón arriba de ellas.
  const direct = page.blocks.find((b) => b.type === "direct" && (b.visible || edit));
  const offer = direct && <div data-block={edit && direct.id} className={edit && !direct.visible ? "opacity-30" : undefined}><DirectOffer block={direct} ctx={ctx} /></div>;
  const bar = <>{offer && <div className="-mb-px bg-laguna px-4 pt-3 text-noche sm:px-8 lg:hidden">{offer}</div>}<BookingBar action={linkTo(ctx.root, "book")} lang={lang} t={webTexts(lang, content.words).booking} offer={offer} /></>;
  // Al reservar, las fechas van dentro de los pasos.
  const noBar = page.slug === "book";
  const leads = ["hero", "page_title"].includes(page.blocks[0]?.type);
  return (
    <WebFrame lang={lang} slug={page.slug} base={base} content={content} still={!!edit}>
      {/* La barra va dentro de main para quedarse fija durante toda la página. */}
      <main id="main" tabIndex={-1} className="outline-none">
        {!leads && !noBar && bar}
        {page.blocks.map((block, i) => <Fragment key={block.id}>{block === direct ? null : edit ? <div data-block={block.id} data-name={edit[block.type]} className={block.visible ? undefined : "opacity-30"}><Block block={block} ctx={ctx} /></div> : <Block block={block} ctx={ctx} />}{leads && i === 0 && !noBar && bar}</Fragment>)}
      </main>
    </WebFrame>
  );
}
