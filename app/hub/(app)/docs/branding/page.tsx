import type { Metadata } from "next";
import { Check, Download, ExternalLink, FolderOpen, X } from "lucide-react";
import { BrandExample } from "@/components/hub/brand-demos";
import { LogoForm, RemoveLogo } from "@/components/hub/branding";
import { openPage } from "@/components/hub/open-page";
import { Tabs } from "@/components/hub/tabs";
import { Button } from "@/components/ui/button";
import { CopyValue } from "@/components/ui/copy";
import { Card, EmptyState, SectionHead } from "@/components/ui/surface";
import { Cell, Row, Table } from "@/components/ui/table";
import { getBranding } from "@/lib/data/docs";
import { BRAND_TABS, brandbook, brandColors, brandIntro, say, type BrandCard } from "@/lib/hub/brandbook";
import { cn } from "@/lib/utils";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("branding")).title });

const covers = { story: "lounge", hospitality: "mesa", photo: "yoga", social: "karaoke", apps: "fiesta" } as Partial<Record<string, string>>;
const columns = (n: number, drawn: boolean) => (drawn && n === 1 ? "" : n === 2 || n === 4 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3");
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" · ");

export default async function BrandingPage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { denied, t: all, lang } = await openPage("branding");
  if (denied) return denied;
  const t = all.branding, { logos, official, can } = await getBranding();
  const wanted = (await searchParams).s, tab = BRAND_TABS.find((x) => x === wanted) ?? "story";
  const intro = brandIntro[tab], cover = covers[tab];
  const fontsOf = (name: string) => official.fonts.filter((f) => f.name.toLowerCase().replace(/[^a-z]/g, "").startsWith(name.toLowerCase().replace(" ", "")));
  const download = (href: string, name: string, file: string, format?: string) => <Button key={href} asChild variant="outline" size="sm"><a href={href} download={file} aria-label={`${t.download}: ${name}${format ? `, ${format}` : ""}`}><Download aria-hidden />{format ?? t.download}</a></Button>;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-x-4">
        <Tabs label={all.pages.branding} items={BRAND_TABS.map((x) => ({ href: x === "story" ? "/docs/branding" : `/docs/branding?s=${x}`, label: t.tabs[x], active: x === tab }))} />
        <Button asChild variant="ghost" className="max-sm:mb-3"><a href="https://brandbookyak.netlify.app/" target="_blank" rel="noopener noreferrer">{t.open}<ExternalLink aria-hidden /></a></Button>
      </div>
      <section className="grid overflow-hidden rounded-xl bg-noche text-espuma md:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col justify-center p-6 sm:p-10"><h2 className="text-3xl leading-tight font-extrabold sm:text-4xl">{say(intro.title, lang)}</h2><p className="mt-3 max-w-prose text-pretty">{say(intro.text, lang)}</p></div>
        {cover ? <img src={`/photos/${cover}.webp`} alt="" className="h-56 w-full object-cover md:h-72" /> : <div className="flex items-center justify-center bg-laguna p-8 max-md:hidden"><img src="/brand/yak_isotipo_noche.svg" alt="" className="h-32 w-auto" /></div>}
      </section>

      <div className="mt-8 flex flex-col gap-10">
        {tab === "color" && <>
          <section><SectionHead title={t.share} />
            <div className="flex h-24 overflow-hidden rounded-xl ring-1 ring-foreground/10" aria-hidden>{brandColors.map((x) => <div key={x.id} style={{ background: x.hex, width: `${x.share}%` }} />)}</div></section>
          <section><SectionHead title={t.colors} />
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{brandColors.map((x) => (
              <li key={x.id}><Card className="overflow-hidden"><div className="h-28 border-b" style={{ background: x.hex }} />
                <div className="p-4"><div className="flex items-center justify-between"><h3 className="text-base">{t.names[x.id]}</h3><span className="text-sm text-muted-foreground tabular-nums">{x.share}%</span></div>
                  <p className="flex items-center gap-1 text-sm"><code>{x.hex}</code><CopyValue value={x.hex} label={t.copy} done={t.copied} /></p><p className="text-sm text-muted-foreground tabular-nums">RGB {rgb(x.hex)}</p><p className="mt-1 text-sm text-muted-foreground">{say(x.use, lang)}</p></div></Card></li>))}</ul></section>
        </>}
        {tab === "type" && (
          <section className="grid gap-3 lg:grid-cols-2">
            {([["Outfit", "font-heading font-extrabold", t.headingUse], ["DM Sans", "font-sans", t.bodyUse]] as const).map(([name, font, use]) => (
              <Card key={name} className="p-6"><h2 className="text-lg">{name}</h2><p className="text-sm text-muted-foreground">{use}</p><p className={cn("mt-5 text-5xl leading-tight", font)}>{t.sample}</p><p className={cn("mt-4 text-lg break-all", font)}>ABCDEFGHIJKLMNÑOPQRSTUVWXYZ abcdefghijklmnñopqrstuvwxyz 0123456789</p>
                <div className="mt-5 flex flex-wrap gap-2">{fontsOf(name).length ? fontsOf(name).map((f) => download(f.href, name, f.name, /italic/i.test(f.name) ? t.italic : t.download)) : <Button asChild variant="outline" size="sm"><a href={`https://fonts.google.com/specimen/${name.replace(" ", "+")}`} target="_blank" rel="noopener noreferrer">{t.googleFonts}<ExternalLink aria-hidden /></a></Button>}</div></Card>))}
          </section>
        )}
        {tab === "areas" && (
          <section><SectionHead title={t.tabs.areas} note={`${t.areaFormats} ${t.source[official.areasFrom]}`} />
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{official.areas.map((x) => (
              <li key={x.id}><Card className="h-full overflow-hidden"><img src={x.preview} alt="" className="aspect-[4/3] w-full object-cover" />
                <div className="p-4"><h3 className="text-base">{x.name}</h3>{x.use && <p className="text-sm text-muted-foreground">{say(x.use, lang)}</p>}
                  <ul className="mt-3 flex flex-col gap-2">{x.variants.map((v) => <li key={v.id} className="flex items-center justify-between gap-2"><span className="text-sm">{t.variants[v.id]}</span><span className="flex gap-1.5">{v.files.map((f) => download(f.href, `${x.name}, ${t.variants[v.id]}`, f.name, f.format))}</span></li>)}</ul></div></Card></li>))}</ul></section>
        )}
        {tab === "logo" && <>
          <section><SectionHead title={t.official} note={`${t.formats} ${t.source[official.from]}`} />
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{official.logos.map((x) => (
              <li key={x.file}><Card className="flex h-full flex-col overflow-hidden"><div className={cn("flex h-44 items-center justify-center p-6", x.on)}><img src={x.preview} alt={say(x.name, lang)} className="max-h-full max-w-full object-contain" /></div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-4"><div><h3 className="text-base break-words">{say(x.name, lang)}</h3>{x.use && <p className="text-sm text-muted-foreground">{say(x.use, lang)}</p>}</div>
                  <div className="flex flex-wrap gap-2">{x.files.map((f) => download(f.href, say(x.name, lang), f.name, f.format))}</div></div></Card></li>))}</ul></section>
          <section><SectionHead title={t.uploaded} note={t.fileHint}>{can.create && <LogoForm t={all} />}</SectionHead>
            {!logos.length ? <EmptyState icon={FolderOpen} title={t.noLogos} /> : <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{logos.map((l) => (
              <li key={l.id}><Card className="overflow-hidden">
                {/* Fondo Laguna: se ven tanto los logos claros como los oscuros. */}
                <div className="flex h-36 items-center justify-center bg-laguna p-4">{l.file.type.startsWith("image/") ? <img src={`/files/${l.id}`} alt={l.name} className="max-h-full max-w-full object-contain" /> : <span className="font-heading text-2xl font-bold text-noche">PDF</span>}</div>
                <div className="flex flex-wrap items-center justify-between gap-2 p-4"><h3 className="min-w-0 text-base break-words">{l.name}</h3><div className="flex gap-1">{download(`/files/${l.id}`, l.name, l.file.name)}{can.delete && <RemoveLogo id={l.id} name={l.name} t={all} />}</div></div></Card></li>))}</ul>}</section>
        </>}
        {brandbook[tab].map((s) => (
          <section key={s.title[0]}><SectionHead title={say(s.title, lang)} note={s.note && say(s.note, lang)} />
            {!s.cards.length ? (
              <Table label={t.print} head={[{ label: all.columns.name }, { label: t.print }, { label: t.use }]}>{brandColors.map((x) => <Row key={x.id}><Cell><span className="flex items-center gap-2.5 font-medium"><span aria-hidden className="size-4 rounded-full ring-1 ring-foreground/20" style={{ background: x.hex }} />{t.names[x.id]}</span></Cell><Cell label={t.print} className="tabular-nums">{x.cmyk}</Cell><Cell label={t.use}>{say("paper" in x ? x.paper : x.use, lang)}</Cell></Row>)}</Table>
            ) : <div className="flex flex-col gap-3">{[s.cards.filter((x) => x.demo), s.cards.filter((x) => !x.demo)].map((cards, i) => cards.length > 0 && (
              /* Los dibujos van juntos y primero, para que las tarjetas de texto no queden altas y vacías. */
              <ul key={i} className={cn("grid gap-3", columns(cards.length, i === 0))}>{cards.map((card) => <li key={card.title[0]}><BrandInfo card={card} lang={lang} labels={{ yes: t.yes, no: t.no }} wide={i === 0 && cards.length === 1} /></li>)}</ul>))}</div>}</section>
        ))}
      </div>
    </div>
  );
}

/** `wide`: el dibujo a un lado y el texto al otro. */
function BrandInfo({ card, lang, labels, wide }: { card: BrandCard; lang: "es" | "en"; labels: { yes: string; no: string }; wide?: boolean }) {
  const Icon = card.tone === "yes" ? Check : card.tone === "no" ? X : null;
  return (
    <Card className={cn("h-full overflow-hidden", wide && "grid items-center md:grid-cols-2")}>{card.demo && <BrandExample id={card.demo} lang={lang} />}<div className={cn("p-4", wide && "md:p-8")}>
      <h3 className="flex items-center gap-2 text-base">{Icon && <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full", card.tone === "yes" ? "bg-laguna text-noche" : "bg-atardecer text-noche")}><Icon aria-label={card.tone && labels[card.tone]} className="size-3.5" /></span>}{say(card.title, lang)}</h3>
      {card.note && <p className="mt-1 text-sm text-pretty text-muted-foreground">{say(card.note, lang)}</p>}
      {card.items && <ul className="mt-2 flex list-disc flex-col gap-1 pl-4 text-sm marker:text-laguna">{card.items.map((x) => <li key={x[0]}>{say(x, lang)}</li>)}</ul>}
    </div></Card>
  );
}
