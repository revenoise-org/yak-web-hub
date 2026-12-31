import { client } from "@/client";
import type { Metadata } from "next";
import { hubFontVariables } from "@/app/hub/fonts";
import { getAppearance } from "@/lib/data/look";
import { appearanceStyle, appIcon, HUB_NAME } from "@/lib/hub/appearance";
import { getCookieLang, getViewer } from "@/lib/data";
import { fontStyle } from "@/lib/hub/fonts";
import "@/app/globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { brand } = await getAppearance(), name = brand?.name ?? HUB_NAME, icon = appIcon(brand);
  return {
    title: { default: name, template: `%s · ${name}` },
    icons: icon ? { icon, apple: icon } : { icon: client.logos.icon.svg, apple: client.logos.icon.png },
    robots: { index: false, follow: false },
  };
}

export default async function HubRootLayout({ children }: { children: React.ReactNode }) {
  const look = await getAppearance(), viewer = await getViewer(), theme = viewer?.preference.theme === "dark" ? "dark" : "light";
  return (
    <html lang={viewer?.preference.lang ?? (await getCookieLang())} className={`${hubFontVariables} ${theme === "dark" ? "dark" : ""}`} style={{ ...fontStyle(look.brand), ...appearanceStyle(look, theme) }}>
      <body>{children}</body>
    </html>
  );
}
