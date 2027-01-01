import { getSiteSearch } from "@/lib/data/web";
import { SITE_URL } from "@/lib/web/config";

export const dynamic = "force-static";
/** Robots de las inteligencias artificiales más usadas. Ya entran con "*"; nombrarlos deja claro que son bienvenidos. */
const AI = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "meta-externalagent", "Bingbot"];
const OPEN = `User-agent: *\nAllow: /\n\n${AI.map((a) => `User-agent: ${a}`).join("\n")}\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
/** Se enciende en el Hub, en Buscadores. Las direcciones de prueba además llevan `X-Robots-Tag` (`next.config.ts`). */
export const GET = async () => new Response((await getSiteSearch()).listed ? OPEN : "User-agent: *\nDisallow: /\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
