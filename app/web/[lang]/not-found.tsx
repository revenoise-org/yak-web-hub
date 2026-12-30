"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { webButton } from "@/components/web/button";
import { webStrings } from "@/lib/i18n/web";
import { isWebLang } from "@/lib/web/langs";

export default function WebNotFound() {
  const parts = usePathname().split("/");
  const found = [parts[1], parts[2]].find(isWebLang) ?? (typeof document === "undefined" ? undefined : document.documentElement.lang);
  const lang = isWebLang(found) ? found : "en";
  const t = webStrings[lang].notFound;
  return (
    <main className="flex min-h-dvh flex-col bg-laguna p-6 text-noche sm:p-12">
      <BrandLogo mark className="h-12" />
      <div className="my-auto max-w-2xl"><h1 className="text-5xl leading-none sm:text-7xl">{t.title}</h1><p className="mt-5 text-xl">{t.text}</p><Link href={`/${lang}`} className={webButton("dark", "mt-8")}>{t.back}</Link></div>
    </main>
  );
}
