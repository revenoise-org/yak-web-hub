import type { Metadata, Viewport } from "next";
import { client } from "@/client";
import { getSiteIcon, getSiteSearch } from "@/lib/data/web";
import { fontVariables } from "@/app/fonts";
import { SITE_URL } from "@/lib/web/config";
import { isWebLang, WEB_LANGS } from "@/lib/web/langs";
import "@/app/globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const [file, { google }] = await Promise.all([getSiteIcon(), getSiteSearch()]), { svg, png } = client.logos.icon;
  // Las fotos iniciales ya son archivos del sitio; las que se suben se convierten a PNG.
  const icon = file && (file.url.startsWith("/media/") ? `/icon.png?v=${file.id.slice(0, 8)}` : file.url);
  return { metadataBase: new URL(SITE_URL), icons: { icon: icon ?? svg, apple: icon ?? png }, ...(google && { verification: { google } }) };
}
export const viewport: Viewport = { themeColor: "#ffffff" };
export const generateStaticParams = () => WEB_LANGS.map((lang) => ({ lang }));

export default async function WebRootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  return (
    <html lang={isWebLang(lang) ? lang : "en"} className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
