import { getPublicContent } from "@/lib/data/web";
import { houseToday } from "@/lib/web/booking";
import { aiGuide } from "@/lib/web/ai-guide";

export const dynamic = "force-static";
export const revalidate = 3600;
/** Resumen para las inteligencias artificiales, hecho con lo mismo que enseña la web. */
export const GET = async () => new Response(aiGuide(await Promise.all(["home", "faq"].map(getPublicContent)), houseToday()), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
