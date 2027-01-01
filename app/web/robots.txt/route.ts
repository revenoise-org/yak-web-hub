import { getSiteSearch } from "@/lib/data/web";
import { SITE_URL } from "@/lib/web/config";

export const dynamic = "force-static";
/** Se enciende en el Hub, en Buscadores. Las direcciones de prueba además llevan `X-Robots-Tag` (`next.config.ts`). */
export const GET = async () => new Response((await getSiteSearch()).listed ? `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n` : "User-agent: *\nDisallow: /\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
