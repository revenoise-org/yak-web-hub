import { client } from "@/client";
import { movedPaths } from "@/client/content/paths";
import { SITE_URL } from "@/lib/web/config";
import { pageAt, webPath } from "@/lib/web/paths";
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

/** El Hub en internet, o el de esta computadora. No se confía en cualquier dirección que llegue. */
export const hubOrigin = (host: string | null | undefined) => (isLocalHost(host) ? `http://${host}` : `https://${HUB_TEST_HOST}`);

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

/** Archivos propios de la web, sin idioma. */
const FILES = ["/sitemap.xml", "/robots.txt", "/llms.txt", "/icon.png"];
/** Lo que buscan los robots que atacan WordPress, y las páginas falsas que deja un hackeo ahí. Aquí nunca existió. */
const WORDPRESS = /^\/(?:wp-|xmlrpc)|\.(?:php|asp|aspx|jsp|cgi|env|sql|bak)$/i;

/** `permanent`: esa página se cambió de dirección para siempre. `gone`: no existe ni va a existir; así Google la borra antes que con un 404. */
export type Target = { type: "rewrite" | "redirect"; path: string; permanent?: true } | { type: "gone" };

/** Decide a dónde va cada visita. La raíz manda al idioma de la persona, menos a los buscadores. */
export function routeRequest({ host, pathname, acceptLanguage, cookieLang, userAgent }: RouteInput): Target {
  if (WORDPRESS.test(pathname)) return { type: "gone" };
  const inside = { type: "rewrite" as const, path: internalPath(host, pathname) };
  if (surfaceForHost(host) === "hub" || FILES.includes(pathname)) return inside;
  const moved = movedPaths[pathname];
  if (moved) return { type: "redirect", path: `/${moved.lang}${webPath(moved.lang, moved.slug)}`, permanent: true };
  // El brandbook para externos existe en español e inglés; los demás idiomas llegan al inglés.
  const [, first, second] = pathname.split("/");
  if (pathname === "/brandbook") return { type: "redirect", path: `/${detectLang(acceptLanguage, cookieLang) === "es" ? "es" : "en"}/brandbook` };
  if (second === "brandbook" && isWebLang(first) && first !== "es" && first !== "en") return { type: "redirect", path: pathname.replace(`/${first}/`, "/en/") };
  if (isWebLang(first)) {
    // Afuera cada página se llama en su idioma; adentro, siempre igual.
    const asked = pathname.slice(first.length + 2), page = pageAt(first, asked);
    if (asked && webPath(first, page) !== `/${asked}`) return { type: "redirect", path: `/${first}${webPath(first, page)}`, permanent: true };
    return { type: "rewrite", path: `/web/${first}${page && `/${page}`}` };
  }
  if (pathname === "/" && isBot(userAgent)) return { type: "rewrite", path: "/web/en" };
  const lang = detectLang(acceptLanguage, cookieLang);
  return pathname === "/" ? { type: "redirect", path: `/${lang}` } : { type: "rewrite", path: `/web/${lang}/missing` };
}
