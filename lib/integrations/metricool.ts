import "server-only";
import { client } from "@/client";
import { addDays, houseToday } from "@/lib/web/booking";
import { ConnectionError, freshness, lane, remember } from "./remember";
import type { AdsReport, DateRange, OrganicReport } from "./types";

/** Metricool, solo lectura. La marca sale siempre de YAK_METRICOOL_BRAND_ID: nadie puede pedir otra. */
const API = "https://app.metricool.com/api/v2/analytics", queue = lane(4);
interface Config { token: string; user: string; brand: string }
type Raw = Record<string, unknown>;
const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const text = (v: unknown) => (typeof v === "string" ? v : "");

async function settings(): Promise<Config | null> {
  const { readKey } = await import("@/lib/data/keys");
  const [token, user, brand] = await Promise.all([readKey("YAK_METRICOOL_TOKEN"), readKey("YAK_METRICOOL_USER_ID"), readKey("YAK_METRICOOL_BRAND_ID")]);
  return token && user && brand ? { token, user, brand } : null;
}
export const isConnected = async () => !!(await settings());

/** Lo que respondió si no dejó leer. Un 4xx suelto quiere decir que esa red no está conectada o no tiene ese dato. */
async function get(c: Config, path: string, { from, to }: DateRange, more: [string, string][] = []): Promise<Raw[] | number> {
  const query = new URLSearchParams([["userId", c.user], ["blogId", c.brand], ["from", `${from}T00:00:00`], ["to", `${to}T23:59:59`], ["timezone", client.timeZone], ...more]);
  // Si está ocupado o no contesta, se intenta una vez más.
  for (let again = true; ; again = false) {
    const res = await queue(() => fetch(`${API}/${path}?${query}`, { headers: { "X-Mc-Auth": c.token, accept: "application/json" }, signal: AbortSignal.timeout(25_000), cache: "no-store" })).catch(() => null);
    if (!res || res.status === 429 || res.status >= 500) {
      if (again) { await new Promise((go) => setTimeout(go, 1500)); continue; }
      throw new ConnectionError("metricool", "down", res ? String(res.status) : "");
    }
    if (!res.ok) return res.status;
    const { data } = (await res.json().catch(() => ({}))) as { data?: unknown };
    return Array.isArray(data) ? (data as Raw[]) : 204;
  }
}
/** `null`: esa red no está conectada en Metricool, o no tiene ese dato. Una llave mala sí es un error. */
async function ask(...args: Parameters<typeof get>): Promise<Raw[] | null> {
  const found = await get(...args);
  if (found === 401 || found === 403) throw new ConnectionError("metricool", "access", String(found));
  return typeof found === "number" ? null : found;
}
/** Si ninguna consulta trajo nada, no se enseñan ceros como si fueran reales. */
const some = <T>(all: (T | null)[]) => { if (all.every((x) => x === null)) throw new ConnectionError("metricool", "down", "sin respuesta"); };

type Series = Record<string, number>;
async function series(c: Config, range: DateRange, network: string, metric: string, subject?: string): Promise<Series | null> {
  const data = await ask(c, "timelines", range, [["network", network], ["metric", metric], ...(subject ? [["subject", subject] as [string, string]] : [])]);
  const out: Series = {};
  for (const s of data ?? []) for (const v of Array.isArray(s.values) ? (s.values as Raw[]) : []) { const day = text(v.dateTime).slice(0, 10); if (day && v.value !== null) out[day] = (out[day] ?? 0) + num(v.value); }
  return data && Object.keys(out).length ? out : null;
}
/** Qué dato de Metricool cuenta como alcance, interacciones y seguidores en cada red. Varios se suman. */
const NETWORKS: { name: string; id: string; reach: [string, string?][]; interactions: [string, string?][]; followers: [string, string?]; gained: [string, string?] }[] = [
  { name: "Instagram", id: "instagram", reach: [["reach", "posts"], ["reach", "reels"]], interactions: [["interactions", "posts"], ["interactions", "reels"]], followers: ["followers", "account"], gained: ["delta_followers", "account"] },
  { name: "Facebook", id: "facebook", reach: [["impressionsunique", "posts"]], interactions: [["interactions", "posts"]], followers: ["pageFollows", "account"], gained: ["page_daily_follows_unique", "account"] },
  { name: "TikTok", id: "tiktok", reach: [["unique_video_views", "account"]], interactions: [["likes", "account"], ["comments", "account"], ["shares", "account"]], followers: ["followers_count", "account"], gained: ["followers_delta_count", "account"] },
];
const add = (list: (Series | null)[]): Series => { const out: Series = {}; for (const s of list) for (const [d, n] of Object.entries(s ?? {})) out[d] = (out[d] ?? 0) + n; return out; };
const sum = (s: Series, { from, to }: DateRange) => Object.entries(s).reduce((n, [d, v]) => (d >= from && d <= to ? n + v : n), 0);

/** Todas las redes, día por día. Se piden trozos de un año calendario para que los periodos y los meses compartan la misma lectura. */
async function year(c: Config, y: string, today: string) {
  const last = addDays(today, -1), range = { from: `${y}-01-01`, to: `${y}-12-31` > last ? last : `${y}-12-31` };
  return remember(["metricool", "organic", c.user, c.brand, y, range.to], freshness(range.to, today), async () => {
    const all = await Promise.all(NETWORKS.map(async (n) => {
      const get = ([metric, subject]: [string, string?]) => series(c, range, n.id, metric, subject);
      const [reach, interactions, followers, gained] = await Promise.all([Promise.all(n.reach.map(get)), Promise.all(n.interactions.map(get)), get(n.followers), get(n.gained)]);
      return [...reach, ...interactions, followers, gained].every((x) => x === null) ? null : { name: n.name, reach: add(reach), interactions: add(interactions), followers: followers ?? {}, gained: gained ?? {} };
    }));
    some(all);
    return all.filter((x) => x !== null);
  });
}
async function posts(c: Config, range: DateRange, today: string): Promise<OrganicReport["posts"]> {
  return remember(["metricool", "posts", c.user, c.brand, range.from, range.to], freshness(range.to, today), async () => {
    const found = (await Promise.all(["posts/instagram", "reels/instagram"].map((p) => ask(c, p, range)))).flatMap((x) => x ?? []);
    return found.map((p) => ({ id: text(p.postId) || text(p.reelId), date: text((p.publishedAt as Raw | undefined)?.dateTime).slice(0, 10) || range.from, network: "Instagram", text: text(p.content).replace(/\s+/g, " ").slice(0, 90), reach: num(p.reach), interactions: num(p.interactions) })).sort((a, b) => b.reach - a.reach).slice(0, 10);
  });
}
/** `null`: faltan sus llaves. */
export async function organic(range: DateRange, { light = false } = {}): Promise<OrganicReport | null> {
  const c = await settings();
  if (!c) return null;
  const today = houseToday(), years: string[] = [];
  for (let y = Number(range.from.slice(0, 4)); y <= Number(range.to.slice(0, 4)); y++) years.push(String(y));
  const [parts, top] = await Promise.all([Promise.all(years.map((y) => year(c, y, today))), light ? [] : posts(c, range, today)]);
  const networks = NETWORKS.flatMap(({ name }) => {
    const mine = parts.flatMap((p) => p.filter((n) => n.name === name));
    if (!mine.length) return [];
    const reach = add(mine.map((m) => m.reach)), interactions = add(mine.map((m) => m.interactions)), gained = add(mine.map((m) => m.gained)), followers = add(mine.map((m) => m.followers));
    const last = Object.keys(followers).filter((d) => d <= range.to).sort().at(-1);
    return [{ name, all: reach, reach: sum(reach, range), interactions: sum(interactions, range), gained: sum(gained, range), followers: last ? followers[last] : 0 }];
  });
  const days: OrganicReport["days"] = [], total = (k: "reach" | "interactions" | "gained" | "followers") => networks.reduce((n, x) => n + x[k], 0);
  for (let d = range.from; d <= range.to; d = addDays(d, 1)) days.push({ date: d, reach: networks.reduce((n, x) => n + (x.all[d] ?? 0), 0) });
  return { days, followers: total("followers"), newFollowers: total("gained"), reach: total("reach"), interactions: total("interactions"), networks: networks.map(({ name, followers, reach, interactions }) => ({ name, followers, reach, interactions })), posts: top };
}

type Campaign = AdsReport["campaigns"][number] & { currency: string };
const ADS: { network: string; path: string; more?: [string, string][] }[] = [
  { network: "Meta", path: "campaigns/facebookads" }, { network: "Google", path: "campaigns/googleads" },
  { network: "TikTok", path: "campaigns/tiktokads", more: ["impressions", "cost", "clicks", "conversions"].map((m) => ["metrics[]", m]) },
];
class Refused extends Error { constructor(readonly code: number) { super(String(code)); } }
/** Las campañas de una red, o lo que respondió Metricool si no la dejó leer. Eso no se guarda: al conectarla aparece enseguida. */
const campaigns = (c: Config, { network, path, more }: (typeof ADS)[number], range: DateRange): Promise<Campaign[] | number> =>
  remember(["metricool", "ads", network, c.user, c.brand, range.from, range.to], freshness(range.to, houseToday()), async () => {
    const rows = await get(c, path, range, more);
    if (typeof rows === "number") throw new Refused(rows);
    return rows.map((r, i) => {
      const m = (r.metrics ?? r) as Raw;
      return { id: `${network}-${text(r.providerCampaignId) || text(r.providerId) || i}`, name: text(r.name).slice(0, 80) || "—", network, spend: num(m.cost ?? m.spent), impressions: num(m.impressions), clicks: num(m.clicks), bookings: num(m.conversions), currency: text(r.currency) };
    }).filter((x) => x.spend || x.impressions || x.clicks);
  }).catch((e: unknown) => { if (e instanceof Refused) return e.code; throw e; });

/** `null`: faltan sus llaves. Una red que no se deja leer va en `missing` y no apaga a las demás. Metricool no entrega clics por día de todas: `days` va vacío. */
export async function ads(range: DateRange): Promise<AdsReport | null> {
  const c = await settings();
  if (!c) return null;
  const all = await Promise.all(ADS.map(async (n) => ({ network: n.network, got: await campaigns(c, n, range) })));
  const missing = all.flatMap(({ network, got }) => (typeof got === "number" ? [{ network, code: got }] : []));
  if (missing.length === ADS.length) throw new ConnectionError("metricool", "access", missing.map((m) => `${m.network} ${m.code}`).join(", "));
  const found = all.flatMap(({ got }) => (typeof got === "number" ? [] : got)).sort((a, b) => b.spend - a.spend);
  const total = (k: "spend" | "impressions" | "clicks" | "bookings") => found.reduce((n, x) => n + x[k], 0), currencies = [...new Set(found.map((x) => x.currency).filter(Boolean))];
  return { days: [], spend: total("spend"), impressions: total("impressions"), clicks: total("clicks"), bookings: total("bookings"), campaigns: found.map(({ currency: _, ...x }) => x), ...(missing.length && { missing }), ...(currencies.length && { currency: currencies.join(" + ") }) };
}
