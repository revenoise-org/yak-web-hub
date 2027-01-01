import { webPaths } from "@/client/content/paths";
import type { WebLang } from "@/lib/data/types";
import { pagePath } from "./content";
import { isWebLang } from "./langs";

/** Dirección pública de una página en un idioma, sin el idioma: "rooms/suite" en español es "/habitaciones/suite". */
export function webPath(lang: WebLang, slug: string): string {
  const [page, ...rest] = slug.split("/");
  return pagePath([webPaths[page]?.[lang] ?? page, ...rest].join("/"));
}
/** El nombre interno de lo que alguien pidió, escrito en su idioma o con el nombre interno. */
export function pageAt(lang: WebLang, path: string): string {
  const [first, ...rest] = path.split("/");
  const found = Object.keys(webPaths).find((slug) => webPaths[slug][lang] === first) ?? first;
  return [found, ...rest].join("/");
}
/** Enlace dentro de la web. En la vista previa del Hub (`/preview/es`) las páginas usan su nombre interno. */
export function linkTo(root: string, slug: string): string {
  const lang = root.slice(1);
  return root + (isWebLang(lang) ? webPath(lang, slug) : pagePath(slug));
}
