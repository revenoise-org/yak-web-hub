import { client } from "@/client";
import { SITE_URL } from "@/lib/web/config";
import { detectLang, isBot, isWebLang } from "@/lib/web/langs";

/** La dirección decide qué se muestra: la web pública o el Hub. */
export type Surface = "web" | "hub";

const hostname = (host: string | null | undefined) => (host ?? "").toLowerCase().replace(/:\d+$/, "");

/** Dirección del Hub en internet mientras no hay dominio propio (8F). */
const HUB_TEST_HOST = client.test.hubHost;
export const WEB_TEST_URL = client.test.web;

export function surfaceForHost(host: string | null | undefined): Surface {
  const name = hostname(host);
  return name.startsWith("hub.") || name === HUB_TEST_HOST ? "hub" : "web";
}

/** Cada superficie vive en su carpeta de `app/`. Así una no se puede abrir desde el dominio de la otra. */
export function internalPath(host: string | null | undefined, pathname: string): string {
  return `/${surfaceForHost(host)}${pathname === "/" ? "" : pathname}`;
}

/** La web que corresponde a este Hub, para enlazarla. */
export function webOrigin(host: string | null | undefined): string {
  if (hostname(host) === "hub.localhost") return `http://${host!.slice(4)}`;
  return hostname(host) === HUB_TEST_HOST ? WEB_TEST_URL : SITE_URL;
}

/** Al preparar la página en el servidor, la ruta trae el prefijo interno; aquí se quita. */
export function publicPath(pathname: string): string {
  return pathname.replace(/^\/hub(?=\/|$)/, "") || "/";
}

export function isLocalHost(host: string | null | undefined): boolean {
  return /^([a-z0-9-]+\.)*localhost$/.test(hostname(host));
}

export interface RouteInput {
  host: string | null | undefined;
  pathname: string;
  acceptLanguage?: string | null;
  cookieLang?: string;
  userAgent?: string | null;
}

/** Decide a dónde va cada visita. Solo redirigen la raíz de la web, nunca a los buscadores, y el brandbook. */
export function routeRequest({ host, pathname, acceptLanguage, cookieLang, userAgent }: RouteInput): { type: "rewrite" | "redirect"; path: string } {
  const inside = { type: "rewrite" as const, path: internalPath(host, pathname) };
  if (surfaceForHost(host) === "hub" || pathname === "/sitemap.xml" || pathname === "/robots.txt" || pathname === "/icon.png") return inside;
  // El brandbook para externos existe en español e inglés; los demás idiomas llegan al inglés.
  const [, first, second] = pathname.split("/");
  if (pathname === "/brandbook") return { type: "redirect", path: `/${detectLang(acceptLanguage, cookieLang) === "es" ? "es" : "en"}/brandbook` };
  if (second === "brandbook" && isWebLang(first) && first !== "es" && first !== "en") return { type: "redirect", path: pathname.replace(`/${first}/`, "/en/") };
  if (isWebLang(first)) return inside;
  if (pathname === "/" && isBot(userAgent)) return { type: "rewrite", path: "/web/en" };
  const lang = detectLang(acceptLanguage, cookieLang);
  return pathname === "/" ? { type: "redirect", path: `/${lang}` } : { type: "rewrite", path: `/web/${lang}/missing` };
}
