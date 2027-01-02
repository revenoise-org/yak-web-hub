import "server-only";
import { createSign } from "node:crypto";
import { webPaths } from "@/client/content/paths";
import { houseToday } from "@/lib/web/booking";
import type { HubLang } from "@/lib/data/types";
import { WEB_LANGS } from "@/lib/web/langs";
import { ConnectionError, freshness, lane, remember } from "./remember";
import type { Count, DateRange, WebReport } from "./types";

/** Google Analytics 4, solo lectura, con una cuenta de servicio. */
const API = "https://analyticsdata.googleapis.com/v1beta", TOKEN = "https://oauth2.googleapis.com/token", queue = lane(4);
const both = (es: string, en = es): Record<HubLang, string> => ({ es, en });
interface Config { property: string; email: string; key: string }

async function settings(): Promise<Config | null> {
  const { readKey } = await import("@/lib/data/keys");
  const [property, email, key] = await Promise.all([readKey("YAK_GA4_PROPERTY_ID"), readKey("YAK_GA4_CLIENT_EMAIL"), readKey("YAK_GA4_PRIVATE_KEY")]);
  // Copiada del archivo de Google, la llave trae "\n" escrito y a veces comillas.
  return property && email && key ? { property: property.replace(/^properties\//, ""), email, key: key.replace(/^"|",?$/g, "").replaceAll("\\n", "\n") } : null;
}
export const isConnected = async () => !!(await settings());

let pass: { for: string; token: string; until: number } | undefined;
async function token({ email, key }: Config): Promise<string> {
  if (pass?.for === email && pass.until > Date.now()) return pass.token;
  const part = (v: object) => Buffer.from(JSON.stringify(v)).toString("base64url"), now = Math.floor(Date.now() / 1000);
  const head = `${part({ alg: "RS256", typ: "JWT" })}.${part({ iss: email, scope: "https://www.googleapis.com/auth/analytics.readonly", aud: TOKEN, iat: now, exp: now + 3600 })}`;
  let signed: string;
  try { signed = createSign("RSA-SHA256").update(head).sign(key, "base64url"); } catch { throw new ConnectionError("ga4", "access", "llave privada inválida"); }
  const res = await fetch(TOKEN, { method: "POST", body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${signed}` }), signal: AbortSignal.timeout(12_000), cache: "no-store" }).catch(() => { throw new ConnectionError("ga4", "down"); });
  if (!res.ok) throw new ConnectionError("ga4", res.status < 500 ? "access" : "down", String(res.status));
  const made = (await res.json()) as { access_token: string; expires_in: number };
  pass = { for: email, token: made.access_token, until: Date.now() + (made.expires_in - 120) * 1000 };
  return made.access_token;
}

type Row = { name: string; values: number[] };
interface Ask { by?: string; metrics: string[]; limit?: number }
async function ask(config: Config, { from, to }: DateRange, asks: Ask[]): Promise<Row[][]> {
  const bearer = await token(config);
  const res = await queue(() => fetch(`${API}/properties/${encodeURIComponent(config.property)}:batchRunReports`, {
    method: "POST", headers: { authorization: `Bearer ${bearer}`, "content-type": "application/json" }, signal: AbortSignal.timeout(20_000), cache: "no-store",
    body: JSON.stringify({ requests: asks.map((a) => ({ dateRanges: [{ startDate: from, endDate: to }], ...(a.by && { dimensions: [{ name: a.by }] }), metrics: a.metrics.map((name) => ({ name })), limit: String(a.limit ?? 400), ...(a.by !== "date" && { orderBys: [{ metric: { metricName: a.metrics[0] }, desc: true }] }) })) }),
  })).catch(() => { throw new ConnectionError("ga4", "down"); });
  if (!res.ok) throw new ConnectionError("ga4", res.status < 500 && res.status !== 429 ? "access" : "down", String(res.status));
  const { reports = [] } = (await res.json()) as { reports?: { rows?: { dimensionValues?: { value: string }[]; metricValues?: { value: string }[] }[] }[] };
  return asks.map((_, i) => (reports[i]?.rows ?? []).map((r) => ({ name: r.dimensionValues?.[0]?.value ?? "", values: (r.metricValues ?? []).map((v) => Number(v.value) || 0) })));
}

/** Junta filas con el mismo nombre y las ordena. */
function group(rows: Row[], of: (name: string) => { key: string; name: Record<HubLang, string> }, max = 8): Count[] {
  const out = new Map<string, Count>();
  for (const r of rows) { const g = of(r.name); out.set(g.key, { ...g, count: (out.get(g.key)?.count ?? 0) + r.values[0] }); }
  return [...out.values()].sort((a, b) => b.count - a.count).slice(0, max);
}
const CHANNELS: [RegExp, string, Record<HubLang, string>][] = [[/^organic search/i, "search", both("Buscadores", "Search engines")], [/^(organic|paid) (social|video)/i, "social", both("Redes sociales", "Social media")], [/^direct/i, "direct", both("Directo", "Direct")], [/^(paid|display|cross-network|audio)/i, "ads", both("Anuncios", "Ads")], [/^email/i, "email", both("Correo", "Email")], [/^ai/i, "ai", both("Asistentes de IA", "AI assistants")]];
const channel = (name: string) => { const c = CHANNELS.find(([is]) => is.test(name)); return c ? { key: c[1], name: c[2] } : { key: "other", name: both("Otros sitios", "Other sites") }; };
const DEVICES: Record<string, Record<HubLang, string>> = { mobile: both("Celular", "Phone"), desktop: both("Computadora", "Computer"), tablet: both("Tableta", "Tablet") };
const langNames = { es: new Intl.DisplayNames(["es-MX"], { type: "language" }), en: new Intl.DisplayNames(["en-US"], { type: "language" }) };
const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** El idioma va al inicio de la dirección: "/es/habitaciones". */
const langOf = (path: string) => { const lang = WEB_LANGS.find((l) => l === path.split(/[/?#]/)[1]); return lang ? { key: lang, name: both(upper(langNames.es.of(lang)!), upper(langNames.en.of(lang)!)) } : { key: "other", name: both("Sin idioma", "No language") }; };
/** La misma página en 7 idiomas cuenta como una, con su nombre en español y en inglés. */
function pageOf(path: string) {
  const [, lang, first = "", ...rest] = path.split(/[?#]/)[0].split("/"), slug = Object.keys(webPaths).find((p) => (webPaths[p] as Record<string, string>)[lang] === first) ?? first;
  if (!first) return { key: "home", name: both("Inicio", "Home") };
  const name = (l: HubLang) => `/${[webPaths[slug]?.[l] ?? slug, ...rest].filter(Boolean).join("/")}`.slice(0, 60);
  return { key: [slug, ...rest].filter(Boolean).join("/"), name: both(name("es"), name("en")) };
}

/** `null`: faltan sus llaves. */
export async function report(range: DateRange): Promise<WebReport | null> {
  const config = await settings();
  if (!config) return null;
  return remember(["ga4", config.property, range.from, range.to], freshness(range.to, houseToday()), async () => {
    const [[byDay, totals, channels, devices], [landings, pages, events]] = await Promise.all([
      ask(config, range, [{ by: "date", metrics: ["sessions"] }, { metrics: ["sessions", "totalUsers"] }, { by: "sessionDefaultChannelGroup", metrics: ["sessions"] }, { by: "deviceCategory", metrics: ["sessions"] }]),
      ask(config, range, [{ by: "landingPage", metrics: ["sessions"], limit: 1000 }, { by: "pagePath", metrics: ["screenPageViews"], limit: 1000 }, { by: "eventName", metrics: ["sessions"] }]),
    ]);
    const perDay = new Map(byDay.map((r) => [r.name, r.values[0]])), [sessions = 0, users = 0] = totals[0]?.values ?? [], of = (name: string) => events.find((e) => e.name === name)?.values[0] ?? 0;
    const days: WebReport["days"] = [];
    for (let t = Date.parse(range.from); t <= Date.parse(range.to); t += 864e5) { const date = new Date(t).toISOString().slice(0, 10); days.push({ date, sessions: perDay.get(date.replaceAll("-", "")) ?? 0 }); }
    // La reserva termina en Cloudbeds: solo se cuenta si Cloudbeds avisa a esta misma propiedad.
    const purchases = of("purchase"), checkouts = of("begin_checkout");
    const steps: Count[] = [{ key: "visit", name: both("Visitas", "Visits"), count: sessions }, { key: "search", name: both("Buscaron fechas", "Searched dates"), count: of("search") }, { key: "view_item", name: both("Eligieron habitación", "Chose a room"), count: of("view_item") }, { key: "begin_checkout", name: both("Llegaron a la tarjeta", "Reached the card step"), count: checkouts }];
    return {
      days, sessions, users, bookings: purchases || checkouts, goal: purchases ? "purchase" as const : "checkout" as const, funnel: purchases ? [...steps, { key: "purchase", name: both("Reservaron", "Booked"), count: purchases }] : steps,
      sources: group(channels, channel), devices: group(devices, (d) => ({ key: d, name: DEVICES[d] ?? both(d) })), languages: group(landings.filter((r) => r.name && r.name !== "(not set)"), langOf), pages: group(pages, pageOf),
    };
  });
}
