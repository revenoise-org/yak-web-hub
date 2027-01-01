import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { HouseForm } from "@/components/hub/editor/house-form";
import { SeoForm } from "@/components/hub/editor/seo-form";
import { WebTabs } from "@/components/hub/editor/web-tabs";
import { openPage } from "@/components/hub/open-page";
import { getEditorPage, getSeoPages } from "@/lib/data/editor";
import { canTranslate } from "@/lib/data/translate";
import { tablesOpen } from "@/lib/data/web";
import { canOpenPage } from "@/lib/hub/pages";
import { SITE_URL } from "@/lib/web/config";
import { webOrigin } from "@/lib/routing";
import { HOUSE_BLOCKS, WEB_TABS } from "@/lib/web/blocks";

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await openPage("web_info")).title });

/** `/web/info` abre la primera pestaña, con la misma revisión de permisos. */
export default async function HouseTabPage({ params }: { params: Promise<{ tab?: string }> }) {
  const { denied, t, lang, viewer } = await openPage("web_info");
  if (denied) return denied;
  const { tab = WEB_TABS[0] } = await params, webUrl = webOrigin((await headers()).get("host")), seo = tab === "seo" ? await getSeoPages() : undefined;
  const source = HOUSE_BLOCKS.find((h) => h.id === tab);
  const data = source && (await getEditorPage(source.slug));
  if (!seo && !data?.state.page.blocks.some((b) => b.id === source?.block)) notFound();
  return (
    <div>
      <p className="mb-4 max-w-prose text-sm text-muted-foreground">{t.house.intro}</p>
      <WebTabs label={t.pages.web_info} tabs={WEB_TABS.map((id) => ({ id, name: t.house.tabs[id] }))} current={tab} />
      {seo && <SeoForm initial={seo.pages} initialMedia={seo.media} brand={seo.brand} launched={webUrl === SITE_URL} canTranslate={canTranslate(viewer)} hubLang={lang} t={t} webUrl={webUrl} />}
      {source && data && <HouseForm key={source.id} tab={source.id} blockId={source.block} initial={data.state} initialMedia={data.media} canTranslate={canTranslate(viewer)} tablesOpen={tablesOpen()} hubLang={lang} t={t} webUrl={webUrl} keys={canOpenPage(viewer, "settings_keys")} />}
    </div>
  );
}
