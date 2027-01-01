import type { WebLang } from "@/lib/data/types";
import { getPublicContent } from "@/lib/data/web";
import { PAGE_SLUGS } from "@/lib/web/content";
import { WEB_LANGS } from "@/lib/web/langs";
import { houseToday } from "@/lib/web/booking";
import { BLOG_PAGE, postPath, postsOf } from "@/lib/web/posts";
import { roomPath, roomsOf } from "@/lib/web/rooms";
import { languageAlternates } from "@/lib/web/seo";

export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  const content = await getPublicContent("rooms"), rooms = roomsOf(content), posts = postsOf(content, houseToday());
  const urls = [...PAGE_SLUGS.filter((s) => s !== BLOG_PAGE || posts.length), ...rooms.map((r) => (l: WebLang) => roomPath(r, rooms, l)), ...posts.map(postPath)].flatMap((slug) => {
    const all = languageAlternates(slug), links = Object.entries(all).map(([l, href]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${href}"/>`).join("");
    return WEB_LANGS.map((lang) => `<url><loc>${all[lang]}</loc>${links}</url>`);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
