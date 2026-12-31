import type { Metadata } from "next";
import { headers } from "next/headers";
import { ExternalLink, FolderOpen } from "lucide-react";
import { BrandDownload, BrandGuide } from "@/components/brand/guide";
import { LogoForm, RemoveLogo } from "@/components/hub/branding";
import { openPage } from "@/components/hub/open-page";
import { Tabs } from "@/components/hub/tabs";
import { Button } from "@/components/ui/button";
import { CopyValue } from "@/components/ui/copy";
import { Card, EmptyState, SectionHead } from "@/components/ui/surface";
import { getBranding } from "@/lib/data/docs";
import { BRAND_TABS } from "@/lib/hub/brandbook";
import { webOrigin } from "@/lib/routing";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("branding")).title });

export default async function BrandingPage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { denied, t: all, lang } = await openPage("branding");
  if (denied) return denied;
  const t = all.branding, { logos, official, can } = await getBranding();
  const wanted = (await searchParams).s, tab = BRAND_TABS.find((x) => x === wanted) ?? "story";
  const shared = `${webOrigin((await headers()).get("host"))}/brandbook`;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-x-4">
        <Tabs label={all.pages.branding} items={BRAND_TABS.map((x) => ({ href: x === "story" ? "/docs/branding" : `/docs/branding?s=${x}`, label: t.tabs[x], active: x === tab }))} />
        <div className="flex items-center max-sm:mb-3"><Button asChild variant="ghost"><a href={shared} target="_blank" rel="noopener">{t.open}<ExternalLink aria-hidden /></a></Button><CopyValue value={shared} label={t.copy} done={t.copied} /></div>
      </div>
      <div className="brand-fonts"><BrandGuide tab={tab} lang={lang} t={t} files={official} notes={{ logos: t.source[official.from], areas: t.source[official.areasFrom] }}>
        {tab === "logo" && (
          <section><SectionHead title={t.uploaded} note={t.fileHint}>{can.create && <LogoForm t={all} />}</SectionHead>
            {!logos.length ? <EmptyState icon={FolderOpen} title={t.noLogos} /> : <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{logos.map((l) => (
              <li key={l.id}><Card className="overflow-hidden">
                {/* Fondo Laguna: se ven tanto los logos claros como los oscuros. */}
                <div className="flex h-36 items-center justify-center bg-laguna p-4">{l.file.type.startsWith("image/") ? <img src={`/files/${l.id}`} alt={l.name} className="max-h-full max-w-full object-contain" /> : <span className="font-heading text-2xl font-bold text-noche">PDF</span>}</div>
                <div className="flex flex-wrap items-center justify-between gap-2 p-4"><h3 className="min-w-0 text-base break-words">{l.name}</h3><div className="flex gap-1">{<BrandDownload href={`/files/${l.id}`} name={l.name} file={l.file.name} label={t.download} />}{can.delete && <RemoveLogo id={l.id} name={l.name} t={all} />}</div></div></Card></li>))}</ul>}</section>
        )}
      </BrandGuide></div>
    </div>
  );
}
