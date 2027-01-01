import { after } from "next/server";
import { reportVisit } from "@/lib/data/tracking";
import { createLimiter } from "@/lib/rate-limit";
import { isEvent } from "@/lib/web/tracking";

const allow = createLimiter(60, 10 * 60_000);
const done = () => new Response(null, { status: 204 });
const short = (v: unknown, max = 200) => (typeof v === "string" && v.length <= max ? v : undefined);

/** Recibe lo que mide la web y lo reenvía. Solo acepta avisos del mismo sitio, y siempre responde igual. */
export async function POST(request: Request) {
  const { headers } = request, origin = headers.get("origin"), ip = headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== headers.get("host") || !allow(ip || "local")) return done();
  const text = await request.text();
  if (text.length > 3000) return done();
  let body: Record<string, unknown>;
  try { body = JSON.parse(text); } catch { return done(); }
  const eventId = short(body?.id, 40), page = short(body?.page, 500);
  if (!isEvent(body?.event) || !eventId || !page?.startsWith(`${origin}/`)) return done();
  const { event, params: raw } = body as { event: Parameters<typeof reportVisit>[0]["event"]; params?: Record<string, unknown> };
  const params = Object.fromEntries(["checkin", "checkout", "content_name", "value", "currency"].flatMap((k) => { const v = short(raw?.[k]); return v ? [[k, v]] : []; }));
  after(() => reportVisit({ event, eventId, page, ip, agent: short(headers.get("user-agent"), 500) ?? "", params, fbp: short(body.fbp), fbc: short(body.fbc, 500), ttp: short(body.ttp) }));
  return done();
}
