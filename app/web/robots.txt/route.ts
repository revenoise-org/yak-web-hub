import { INDEXABLE, SITE_URL } from "@/lib/web/config";

export const dynamic = "force-static";
export const GET = () => new Response(INDEXABLE ? `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n` : "User-agent: *\nDisallow: /\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
