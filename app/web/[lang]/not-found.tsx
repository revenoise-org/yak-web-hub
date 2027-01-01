"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { webButton } from "@/components/web/button";
import { webStrings } from "@/lib/i18n/web";
import { isWebLang } from "@/lib/web/langs";
import { linkTo } from "@/lib/web/paths";

export default function WebNotFound() {
  const parts = usePathname().split("/");
  const found = [parts[1], parts[2]].find(isWebLang) ?? (typeof document === "undefined" ? undefined : document.documentElement.lang);
  const lang = isWebLang(found) ? found : "en";
  const { notFound: t, nav } = webStrings[lang];
  const link = "flex min-h-11 items-center font-bold underline underline-offset-4";
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-laguna p-6 text-noche sm:p-12">
      <title>{t.title}</title>
      <Link href={`/${lang}`} aria-label={nav.home} className="relative self-start"><BrandLogo mark className="h-12" /></Link>
      <p aria-hidden className="pointer-events-none absolute -right-4 -bottom-[0.18em] font-heading text-[42vw] leading-none font-extrabold text-espuma/25 select-none lg:text-[34vw]">404</p>
      <div className="relative my-auto max-w-2xl py-10">
        <h1 className="text-5xl leading-none sm:text-7xl">{t.title}</h1><p className="mt-5 max-w-lg text-xl text-pretty">{t.text}</p>
        <ul className="mt-4 flex flex-wrap gap-x-7">{(["rooms", "activities", "experiences", "contact"] as const).map((p) => <li key={p}><Link href={linkTo(`/${lang}`, p)} className={link}>{nav[p]}</Link></li>)}</ul>
        <div className="mt-8 flex flex-wrap gap-3"><Link href={`/${lang}`} className={webButton("dark")}>{t.back}</Link><Link href={linkTo(`/${lang}`, "book")} className={webButton("line")}>{nav.book}</Link></div>
      </div>
    </main>
  );
}
