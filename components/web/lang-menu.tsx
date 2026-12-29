"use client";

import { ChevronDown, Globe } from "lucide-react";
import type { WebLang } from "@/lib/data/types";
import { LANG_NAMES, WEB_LANG_COOKIE, WEB_LANGS } from "@/lib/web/langs";

/** Enlaces reales, uno por idioma. Al elegir, se recuerda para la próxima visita. */
export function LangMenu({ lang, path, base, label }: { lang: WebLang; path: string; base: string; label: string }) {
  return (
    <details className="group relative" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false; }}
      onKeyDown={(e) => { if (e.key === "Escape") { e.currentTarget.open = false; e.currentTarget.querySelector("summary")?.focus(); } }}>
      <summary aria-label={`${label}: ${LANG_NAMES[lang]}`} className="flex h-11 cursor-pointer list-none items-center gap-1.5 rounded-lg px-2 font-medium hover:bg-agua [&::-webkit-details-marker]:hidden">
        <Globe aria-hidden className="size-5" /><span className="uppercase">{lang}</span><ChevronDown aria-hidden className="size-4 group-open:rotate-180" />
      </summary>
      <ul className="absolute right-0 z-40 mt-1 w-44 rounded-lg bg-espuma p-1 shadow-lg ring-1 ring-noche/15">
        {WEB_LANGS.map((l) => (
          <li key={l}>
            <a href={`${base}/${l}${path}`} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined}
              onClick={() => { document.cookie = `${WEB_LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`; }}
              className="flex min-h-11 items-center rounded-md px-3 hover:bg-agua aria-[current=true]:font-bold">{LANG_NAMES[l]}</a>
          </li>
        ))}
      </ul>
    </details>
  );
}
