import type { Metadata } from "next";
import { fontVariables } from "@/app/fonts";
import { getCookieLang, getViewer } from "@/lib/data";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: { default: "Yak Hub", template: "%s · Yak Hub" },
  robots: { index: false, follow: false },
};

export default async function HubRootLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  return (
    <html lang={viewer?.preference.lang ?? (await getCookieLang())} className={`${fontVariables} ${viewer?.preference.theme === "dark" ? "dark" : ""}`}>
      <body>{children}</body>
    </html>
  );
}
