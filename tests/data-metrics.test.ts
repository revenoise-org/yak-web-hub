import { generateKeyPairSync } from "node:crypto";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { as, freshData } from "./setup";
import { mocks } from "./mocks";
import { stayReportOf, readStay, type Stay } from "@/lib/integrations/stays";
import { heardKey } from "@/lib/web/heard-groups";
import { cleanCosts, copyMonths, earnedIn, investedIn, roiOf } from "@/lib/hub/innovation";
import { heardOptions } from "@/lib/web/heard";
import { webStrings } from "@/lib/i18n/web";

vi.mock("next/headers", () => mocks.headers);
vi.mock("next/cache", () => mocks.cache);
vi.mock("next/navigation", () => mocks.navigation);

let m: typeof import("@/lib/data/metrics"), dash: typeof import("@/lib/data/dashboards"), keys: typeof import("@/lib/data/keys");
const calls: { url: URL; init?: RequestInit }[] = [];
const serve = (answer: (url: URL, init?: RequestInit) => unknown) => vi.stubGlobal("fetch", async (input: string | URL, init?: RequestInit) => { const url = new URL(String(input)); calls.push({ url, init }); const r = answer(url, init); return r instanceof Response ? r : Response.json(r); });
const raw = (more: object) => ({ reservationID: "9", status: "checked_out", guestName: "Persona Inventada", guestCountry: "MX", sourceName: "Booking.com (Hotel Collect)", source: { sourceID: "ss-1" }, customFields: [], rooms: [], ...more });
const room = (type: string, rates: Record<string, number>, more = {}) => ({ roomTypeID: type, guestName: "Persona Inventada", roomStatus: "checked_out", detailedRoomRates: rates, ...more });

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-15T18:00:00Z") });
  freshData(); calls.length = 0;
  m = await import("@/lib/data/metrics"); dash = await import("@/lib/data/dashboards"); keys = await import("@/lib/data/keys");
  // La base de prueba se llena aparte: una prueba corta no debe terminar antes y encimarse con la siguiente.
  await (await import("@/lib/data/store")).systemStore.read("keys");
});
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("cómo nos conocieron", () => {
  test("cada opción de la web cae en su grupo, y lo escrito a mano no se enseña tal cual", () => {
    for (const lang of ["es", "en"] as const) expect(heardOptions(webStrings[lang].flow).map((o) => heardKey(o.value))).toEqual(["instagram", "facebook", "tiktok", "google", "friend", "ota", "agency", "tripadvisor", "ai"]);
    expect([heardKey("Un amigo"), heardKey("IG"), heardKey("me llamo Persona, 55 0000 0000"), heardKey("  ")]).toEqual(["friend", "instagram", "other", undefined]);
  });
});

describe("reservaciones", () => {
  const stay = (more: Partial<Stay>): Stay => ({ in: "2026-12-01", out: "2026-12-03", made: "2026-11-21", status: "checked_out", source: "Website", direct: true, country: "MX", rooms: [{ type: "a", nights: [["2026-12-01", 100], ["2026-12-02", 300]] }], ...more });
  const units = [{ id: "a", name: "Dormitorio", units: 4 }], range = { from: "2026-12-01", to: "2026-12-02" };
  test("solo queda lo que se cuenta: nada dice de quién es", () => {
    const s = readStay(raw({ reservationCheckIn: "2026-12-01", reservationCheckOut: "2026-12-03", dateCreated: "2026-11-21 10:00:00", customFields: [{ shortcode: "Hear", customFieldValue: "Instagram" }, { shortcode: "Notes", customFieldValue: "Privado" }], rooms: [room("a", { "2026-12-01": 100 }), room("a", { "2026-12-01": 50 }, { roomStatus: "cancelled" })] }), "cf_Hear", new Map([["ss-1", true]]));
    expect(s).toEqual({ in: "2026-12-01", out: "2026-12-03", made: "2026-11-21", status: "checked_out", country: "MX", source: "Booking.com", direct: false, heard: "instagram", rooms: [{ type: "a", nights: [["2026-12-01", 100]] }] });
  });
  test("ocupación, tarifa, cancelaciones y orígenes", () => {
    const r = stayReportOf([stay({ heard: "google" }), stay({ source: "Booking.com", direct: false }), stay({ status: "canceled" }), stay({ status: "no_show" }), stay({ in: "2026-11-30", out: "2026-12-02", rooms: [{ type: "a", nights: [["2026-11-30", 100], ["2026-12-01", 100]] }] })], units, range);
    expect(r).toMatchObject({ nights: 5, available: 8, occupancy: 63, revenue: 900, adr: 180, revpar: 113, reservations: 2, stay: 2, lead: 10, cancelled: 25, noShow: 25, direct: 50 });
    expect(r.days[0]).toMatchObject({ occupancy: 75, arrivals: 2, departures: 0 });
    expect(r.heard.map((h) => [h.key, h.count])).toEqual([["google", 1]]);
    expect(r.sources.map((s) => s.name.es).sort()).toEqual(["Booking.com", "Web propia"]);
    expect(r.countries[0].name).toEqual({ es: "México", en: "Mexico" });
  });
  test("sin reservaciones no se divide entre cero", () => { expect(stayReportOf([], units, range)).toMatchObject({ adr: 0, occupancy: 0, stay: 0, lead: 0, cancelled: 0 }); });
});

describe("ROI de innovación", () => {
  const costs = [{ id: "a", name: "Web", amount: 3100, fromMonth: "2026-12" }, { id: "b", name: "Fotos", amount: 900, fromMonth: "2026-11", untilMonth: "2026-11" }];
  test("la inversión va por día, y solo cuentan las ventas de meses con inversión", () => {
    expect(investedIn(costs, { from: "2026-12-01", to: "2026-12-31" })).toBe(3100);
    expect(investedIn(costs, { from: "2026-11-21", to: "2026-12-10" })).toBe(1300);
    expect(investedIn(costs, { from: "2026-10-01", to: "2026-10-31" })).toBe(0);
    expect(investedIn(costs, { from: "2026-12-01", to: "2027-02-28" })).toBe(9300);
    expect(earnedIn(costs, [{ date: "2026-10-31", webRevenue: 500 }, { date: "2026-11-01", webRevenue: 40 }, { date: "2026-12-01", webRevenue: 2 }])).toBe(42);
    expect([roiOf(400, 100), roiOf(50, 100), roiOf(50, 0)]).toEqual([300, -50, undefined]);
  });
  test("una copia nace en el mes que sigue", () => {
    expect(copyMonths({ fromMonth: "2026-12", untilMonth: "", once: true })).toEqual({ fromMonth: "2027-01", untilMonth: "" });
    expect(copyMonths({ fromMonth: "2026-08", untilMonth: "2026-10", once: false })).toEqual({ fromMonth: "2026-11", untilMonth: "" });
    expect(copyMonths({ fromMonth: "2026-08", untilMonth: "", once: false })).toEqual({ fromMonth: "2026-08", untilMonth: "" });
  });
  test("la lista se revisa completa", () => {
    const ok = { name: " Web ", amount: "100", fromMonth: "2027-01", untilMonth: "" };
    expect(cleanCosts([ok], () => "n")).toEqual([{ id: "n", name: "Web", amount: 100, fromMonth: "2027-01" }]);
    for (const bad of [{ name: "" }, { amount: 0 }, { amount: 1.5 }, { amount: "x" }, { fromMonth: "2027-13" }, { untilMonth: "2026-12" }]) expect(cleanCosts([{ ...ok, ...bad }], () => "n"), JSON.stringify(bad)).toBeNull();
    expect(cleanCosts("x", () => "n")).toBeNull();
  });
  test("solo Super admin ve los conceptos y los cambia; quien ve ingresos recibe el total", async () => {
    const data = await import("@/lib/data/innovation");
    expect(await data.saveInnovationCosts([{ name: "Equipo", amount: 1000, fromMonth: "2026-12" }])).toBe(true);
    expect(await data.getInnovationCosts()).toMatchObject([{ name: "Equipo", amount: 1000 }]);
    const mine = await dash.getDashboard("metrics_operation", { d: "month" }, "es");
    expect(mine.kpis.at(-1)?.label).toBe("ROI de innovación");
    as("admin");
    await expect(data.getInnovationCosts()).rejects.toThrow();
    await expect(data.saveInnovationCosts([])).rejects.toThrow();
    const theirs = await dash.getDashboard("metrics_operation", { d: "month" }, "es");
    expect(theirs.kpis.at(-1)).toEqual(mine.kpis.at(-1));
    expect(JSON.stringify(theirs)).not.toContain("Equipo");
  });
});

describe("periodos", () => {
  test("un mes se compara con los mismos días del anterior, o completo con completo", () => {
    expect(m.spans({ d: "month" })).toMatchObject({ range: { from: "2026-12-01", to: "2026-12-14" }, previous: { from: "2026-11-01", to: "2026-11-14" }, days: 14 });
    expect(m.spans({ d: "last" })).toMatchObject({ range: { from: "2026-11-01", to: "2026-11-30" }, previous: { from: "2026-10-01", to: "2026-10-31" } });
    vi.setSystemTime(new Date("2027-01-01T18:00:00Z"));
    expect(m.spans({ d: "month" })).toMatchObject({ range: { from: "2026-12-01", to: "2026-12-31" }, previous: { from: "2026-11-01", to: "2026-11-30" } });
    vi.setSystemTime(new Date("2026-03-31T18:00:00Z"));
    expect(m.spans({ d: "month" }).previous).toEqual({ from: "2026-02-01", to: "2026-02-28" });
  });
  test("cada tablero trae seis meses, del más reciente al más viejo", async () => {
    for (const id of dash.DASHBOARDS) {
      const d = await dash.getDashboard(id, {}, "es"), t = d.modules.find((x) => x.id === "mom");
      expect(t && "table" in t && t.table.map((r) => r[0]), id).toEqual(["Dic 2026 (1–14)", "Nov 2026", "Oct 2026", "Sep 2026", "Ago 2026", "Jul 2026"]);
    }
  });
});

describe("conexiones reales", () => {
  test("Cloudbeds: suma lo suyo, y sin permiso lo dice en vez de enseñar ejemplos", async () => {
    await keys.saveKey("YAK_CLOUDBEDS_API_KEY", "inventada-000000");
    serve((url) => url.pathname.endsWith("getRoomTypes") ? { success: true, data: [{ roomTypeID: "a", roomTypeName: "Dormitorio", isPrivate: false, roomTypeUnits: 1, roomTypeUnitDormBeds: 4 }] }
      : url.pathname.endsWith("getSources") ? { success: true, data: [{ sourceID: "ss-1", isThirdParty: true }] }
        : { success: true, data: url.searchParams.get("reservationCheckOutFrom") === "2026-12-01" ? [raw({ reservationCheckIn: "2026-12-10", reservationCheckOut: "2026-12-12", customFields: [{ shortcode: "Hear", customFieldValue: "Tiktok" }], rooms: [room("a", { "2026-12-10": 400, "2026-12-11": 400 })] })] : [] });
    const r = await m.operationMetrics({ d: "month" });
    expect(r.sample).toBe(false);
    expect(r.now).toMatchObject({ nights: 2, revenue: 800, available: 56, reservations: 1 });
    expect(r.now.heard.map((h) => h.key)).toEqual(["tiktok"]);
    expect(JSON.stringify(r)).not.toContain("Inventada");
    expect(calls.every((c) => !c.url.href.includes("inventada"))).toBe(true);
    serve(() => new Response("", { status: 403 }));
    const d = await dash.getDashboard("metrics_operation", { d: "month" }, "es");
    expect([d.problem, d.sample, d.kpis]).toEqual(["access", false, []]);
  });
  test("Metricool: siempre la marca de la casa, y la llave nunca va en la dirección", async () => {
    await keys.saveKey("YAK_METRICOOL_TOKEN", "token-inventado-1"); await keys.saveKey("YAK_METRICOOL_USER_ID", "11"); await keys.saveKey("YAK_METRICOOL_BRAND_ID", "22");
    serve((url) => {
      const q = url.searchParams;
      if (url.pathname.endsWith("/timelines")) return q.get("network") === "instagram" ? { data: [{ metric: q.get("metric"), values: [{ dateTime: "2026-12-02T00:00:00-0500", value: q.get("metric") === "followers" ? 900 : 10 }] }] } : new Response("", { status: 400 });
      if (url.pathname.endsWith("/facebookads")) return { data: [{ name: "Reserva directa", spent: 500, impressions: 9000, clicks: 100, conversions: 5, currency: "MXN" }] };
      if (url.pathname.endsWith("/tiktokads")) return { data: [{ name: "Noches", metrics: { cost: 50, impressions: 100, clicks: 10, conversions: 0 } }] };
      return { data: [] };
    });
    const o = await m.organicMetrics({ d: "month" }), a = await m.adsMetrics({ d: "month" });
    expect(o.sample).toBe(false);
    expect(o.now).toMatchObject({ reach: 20, interactions: 20, followers: 900, newFollowers: 10 });
    expect(o.now.networks.map((n) => n.name)).toEqual(["Instagram"]);
    expect(a.now).toMatchObject({ spend: 550, clicks: 110, bookings: 5, currency: "MXN" });
    expect(calls.every((c) => c.url.searchParams.get("blogId") === "22" && !c.url.href.includes("token-inventado"))).toBe(true);
    serve(() => new Response("", { status: 401 }));
    expect((await dash.getDashboard("metrics_ads", {}, "es")).problem).toBe("access");
  });
  test("Metricool: una red de anuncios sin permiso no apaga a las demás, y una que falla no se hace pasar por cero", async () => {
    await keys.saveKey("YAK_METRICOOL_TOKEN", "token-inventado-1"); await keys.saveKey("YAK_METRICOOL_USER_ID", "11"); await keys.saveKey("YAK_METRICOOL_BRAND_ID", "22");
    serve((url) => url.pathname.endsWith("/facebookads") ? { data: [{ name: "Reserva directa", spent: 500, impressions: 9000, clicks: 100, conversions: 5, currency: "MXN" }] } : new Response("", { status: url.pathname.endsWith("/googleads") ? 403 : 400 }));
    const d = await dash.getDashboard("metrics_ads", { d: "month" }, "es");
    expect([d.problem, d.kpis[0].value]).toEqual([undefined, "$500"]);
    expect(d.notice).toContain("Google (403), TikTok (400)");
    serve(() => new Response("", { status: 403 }));
    expect(await dash.getDashboard("metrics_ads", { d: "month" }, "es")).toMatchObject({ problem: "access", detail: "Meta 403, Google 403, TikTok 403", kpis: [] });
  });
  test("Google Analytics: sin aviso de compra cuenta quién llegó a la tarjeta", async () => {
    const key = generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey.export({ type: "pkcs8", format: "pem" }).toString();
    await keys.saveKey("YAK_GA4_PROPERTY_ID", "333"); await keys.saveKey("YAK_GA4_CLIENT_EMAIL", "lector@example.com"); await keys.saveKey("YAK_GA4_PRIVATE_KEY", key.replaceAll("\n", "\\n"));
    const rows = (...list: [string, ...number[]][]) => ({ rows: list.map(([name, ...v]) => ({ dimensionValues: [{ value: name }], metricValues: v.map((x) => ({ value: String(x) })) })) });
    serve((url, init) => {
      if (url.host === "oauth2.googleapis.com") return { access_token: "x", expires_in: 3600 };
      return { reports: (JSON.parse(String(init!.body)) as { requests: { dimensions?: { name: string }[] }[] }).requests.map((r) => ({ date: rows(["20261202", 40]), sessionDefaultChannelGroup: rows(["Organic Search", 30], ["Referral", 10]), deviceCategory: rows(["mobile", 40]), landingPage: rows(["/es", 25], ["/es/habitaciones", 5], ["/en/rooms", 10]), pagePath: rows(["/es/habitaciones", 20], ["/en/rooms", 15], ["/en", 9]), eventName: rows(["search", 20], ["view_item", 10], ["begin_checkout", 4]) })[r.dimensions?.[0].name ?? ""] ?? rows(["", 40, 30])) };
    });
    const r = await m.webMetrics({ d: "month" });
    expect(r.sample).toBe(false);
    expect(r.now).toMatchObject({ sessions: 40, users: 30, bookings: 4, goal: "checkout" });
    expect(r.now.funnel.map((f) => f.count)).toEqual([40, 20, 10, 4]);
    expect(r.now.languages.map((l) => [l.key, l.count])).toEqual([["es", 30], ["en", 10]]);
    expect(r.now.pages[0]).toMatchObject({ key: "rooms", count: 35, name: { es: "/habitaciones", en: "/rooms" } });
    expect(r.days[1]).toEqual({ date: "2026-12-02", sessions: 40 });
    expect((await dash.getDashboard("metrics_web", { d: "month" }, "es")).kpis[2].label).toBe("Llegaron a la tarjeta");
  });
  test("quien no ve ingresos tampoco los recibe en los meses", async () => {
    as("exception");
    expect(JSON.stringify(await m.operationMetrics({ d: "month" }))).not.toMatch(/"(revenue|adr|revpar|webRevenue|innovation)"/);
  });
});
