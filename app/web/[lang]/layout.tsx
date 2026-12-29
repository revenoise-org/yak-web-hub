import type { Metadata, Viewport } from "next";
import { fontVariables } from "@/app/fonts";
import { SITE_URL } from "@/lib/web/config";
import { isWebLang, WEB_LANGS } from "@/lib/web/langs";
import "@/app/globals.css";

export const metadata: Metadata = { metadataBase: new URL(SITE_URL) };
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
