import { client } from "@/client";
import { ImageResponse } from "next/og";
import { getPublicContent } from "@/lib/data/web";
import { isWebLang, WEB_LANGS } from "@/lib/web/langs";
import { pickText } from "@/lib/web/localized";

export const dynamic = "force-static";
export const generateStaticParams = () => WEB_LANGS.map((lang) => ({ lang }));

/** Imagen que aparece al compartir la web. */
export async function GET(_: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isWebLang(lang)) return new Response(null, { status: 404 });
  const { page } = await getPublicContent("home");
  const title = pickText(page?.blocks.find((b) => b.type === "hero")?.texts.title, lang);
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: client.share.background, color: client.share.text }}>
      <div style={{ fontSize: 34, fontWeight: 700 }}>{client.name.toUpperCase()}</div>
      <div style={{ fontSize: 104, lineHeight: 1, fontWeight: 700 }}>{title}</div>
      <div style={{ fontSize: 34 }}>{client.place}</div>
    </div>,
    { width: 1200, height: 630 },
  );
}
