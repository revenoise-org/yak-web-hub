import type { Metadata } from "next";
import { fontVariables } from "@/app/fonts";
import { getAppearance } from "@/lib/data/appearance";
import { appearanceStyle } from "@/lib/hub/appearance";
import { getCookieLang, getViewer } from "@/lib/data";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: { default: "Yak Hub", template: "%s · Yak Hub" },
  robots: { index: false, follow: false },
};

export default async function HubRootLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer(), theme = viewer?.preference.theme === "dark" ? "dark" : "light";
  return (
    <html lang={viewer?.preference.lang ?? (await getCookieLang())} className={`${fontVariables} ${theme === "dark" ? "dark" : ""}`} style={appearanceStyle(await getAppearance(), theme)}>
      <body>{children}</body>
    </html>
  );
}
