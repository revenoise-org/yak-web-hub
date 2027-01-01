import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { WebBlock, WebItem } from "@/lib/data/types";
import { badgeOf } from "@/lib/web/blocks";
import { bookingUrl, checkoutUrl, propertyCode } from "@/lib/web/booking";
import { findRate, isStale, readPrice } from "@/lib/web/engine";
import { heardOptions } from "@/lib/web/heard";
import { webStrings } from "@/lib/i18n/web";
import { taxOn, type TaxRule } from "@/lib/web/taxes";
import { amenitiesFrom, joinOffers, matchRoom, roomFeaturesFrom, staySearch } from "@/lib/web/stay";
import { as, freshData } from "./setup";
import { mocks } from "./mocks";

vi.mock("next/headers", () => mocks.headers);
vi.mock("next/cache", () => mocks.cache);
vi.mock("next/navigation", () => mocks.navigation);
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));

const KEY = "llave-inventada-987654";
const item = (id: string, name: string, plain = {}, visible = true): WebItem => ({ id, visible, texts: { name: { values: { es: name } } }, plain });
const cloud = (id: string, name: string, shared = false, people = 2) => ({ id, code: id.toUpperCase(), name, text: "", shared, people, features: [], photos: [] });

describe("el último paso en nuestro sitio", () => {
  test("la clave de la casa sale solo de un enlace de Cloudbeds", () => {
    expect(propertyCode("https://hotels.cloudbeds.com/de/reservation/AbC123")).toBe("AbC123");
    for (const bad of ["", "https://hotels.cloudbeds.com/", "https://otro.example.com/reservation/AbC123", "https://hotels.cloudbeds.com/reservation/AbC123\"><x"]) expect(propertyCode(bad), bad).toBeUndefined();
  });
  test("manda fechas, personas, habitación y tarifa con los nombres que lee Cloudbeds", () => {
    const range = { checkIn: "2027-01-12", checkOut: "2027-01-14" }, read = (u: string) => Object.fromEntries(new URL(u, "https://x.test").searchParams);
    expect(read(checkoutUrl("/es/checkout", range, { adults: 2, children: 1, code: "2 B", plan: "SOL & 10%" }))).toEqual({ checkin: "2027-01-12", checkout: "2027-01-14", adults: "2", kids: "1", room_type: "2 B", rate_plan: "SOL & 10%" });
    expect(checkoutUrl("/es/checkout", range, { adults: 1, children: 0, plan: "A;B" })).not.toContain("rate_plan");
  });
});

describe("lo que se busca", () => {
  const today = "2027-01-10", ok = { checkIn: "2027-01-12", checkOut: "2027-01-14" };
  test("limpia las personas y rechaza fechas que no sirven", () => {
    expect(staySearch(ok, today)).toEqual({ ...ok, adults: 2, children: 0 });
    expect(staySearch({ ...ok, adults: "99", children: "-4" }, today)).toMatchObject({ adults: 12, children: 0 });
    for (const bad of [{ checkIn: "2027-01-01" }, { checkOut: "2027-01-12" }, { checkOut: "2027-06-01" }, { checkIn: { $ne: 1 } }]) expect(staySearch({ ...ok, ...bad }, today)).toBeNull();
  });
  test("Cloudbeds recibe fechas, personas y cuarto", () => {
    expect(bookingUrl("https://x.test/a", ok, { adults: 2, children: 1, code: "SUI" })).toBe("https://x.test/a#checkin=2027-01-12&checkout=2027-01-14&adults=2&kids=1&room_type=SUI");
    expect(bookingUrl("https://x.test/a", null, { adults: 2 })).toBe("https://x.test/a");
  });
});

describe("habitaciones con precio", () => {
  const search = { checkIn: "2027-01-12", checkOut: "2027-01-14", adults: 2, children: 1 };
  test("la cama se multiplica por persona y lo escondido no sale", () => {
    const items = [item("a", "Mixto", { cloudbedsId: "1" }), item("b", "Suíte Laguna"), item("c", "Bodega", {}, false)];
    const offer = (id: string, total: number, left = 5) => ({ id, code: "", total, currency: "MXN", left, rates: [] });
    const rooms = joinOffers(search, [cloud("1", "Dorm", true, 1), cloud("2", "suite laguna", false, 3), cloud("3", "Bodega"), cloud("4", "Nuevo", false, 2), cloud("5", "Lleno")], [offer("2", 3000), offer("4", 1000)], [offer("1", 400)], items);
    expect(rooms.map((r) => [r.item, r.fits, r.total])).toEqual([["a", true, 1200], ["b", true, 3000], ["cb-4", false, 1000], ["cb-5", false, undefined]]);
    expect(joinOffers(search, [cloud("1", "Dorm", true)], [], [offer("1", 400, 2)], items)[0].fits).toBe(false);
  });
  test("las ofertas salen de menor a mayor y solo las que alcanzan para todos", () => {
    const rate = (name: string, total: number, left: number) => ({ name, plan: "", regular: !name, total, left });
    const dorm = { id: "1", code: "", total: 300, currency: "MXN", left: 1, rates: [rate("Última cama", 300, 1), rate("Tres noches", 350, 4), rate("", 400, 4)] };
    const [room] = joinOffers(search, [cloud("1", "Dorm", true)], [], [dorm], []);
    expect(room).toMatchObject({ fits: true, left: 4, each: 350, total: 1050, was: 1200, rates: [{ name: "Tres noches", total: 1050 }] });
    expect(room.rates).toHaveLength(1);
    // Sin ofertas, el precio normal sí se vende.
    expect(joinOffers(search, [cloud("1", "Dorm", true)], [], [{ ...dorm, rates: [rate("", 400, 4)] }], [])[0].rates).toMatchObject([{ regular: true, total: 1200 }]);
  });
  test("encuentra la tarifa elegida en el motor aunque esté en otro idioma, y con duda no marca ninguna", () => {
    expect(["$1,332.64", "1.332,64 $", "MX$230", "1,500", ""].map(readPrice)).toEqual([1332.64, 1332.64, 230, 1500, NaN]);
    const list = [{ id: "a", name: "Oferta de sol", price: "$1,332.64" }, { id: "b", name: "Anticipada", price: "$1,679.12" }, { id: "c", name: "Otra", price: "$1,679.12" }];
    expect(findRate(list, { name: "Sun sale", night: 1332.6667 })?.id).toBe("a");
    expect(findRate(list, { name: "Early", night: 1679.12 })).toBeUndefined();
    expect(findRate(list, { name: "Otra", night: 1679.12 })?.id).toBe("c");
  });
  test("un cuarto ya enlazado no se confunde con otro del mismo nombre", () => {
    expect(matchRoom({ id: "9", name: "Mixto" }, [item("a", "Mixto", { cloudbedsId: "1" })])).toBeUndefined();
  });
  test("reconoce lo que Cloudbeds escribe libre", () => {
    expect(roomFeaturesFrom(["Air conditioning", "Baño privado", "Algo raro"])).toEqual(["private_bath", "ac"]);
    expect(amenitiesFrom(["Free Wi-Fi", "24-hour front desk", "Barbecue"])).toEqual(["wifi", "reception"]);
  });
});

describe("impuestos", () => {
  const rule = (kind: TaxRule["kind"], amount: number, more = {}): TaxRule => ({ kind, amount, child: 0, ...more }), stay = { room: "1", total: 1679.12, nights: 1, adults: 2, children: 1 };
  test("cada impuesto se redondea aparte, como en el resumen de Cloudbeds", () => {
    const two = [rule("percentage", 16), rule("percentage", 5)];
    expect(taxOn(two, stay)).toBe(352.62);
    expect(taxOn(two, { ...stay, total: 2767.11, nights: 3 })).toBe(581.1);
    // Totales vistos en el resumen de Cloudbeds.
    expect(taxOn(two, { ...stay, total: 3043.11, perNight: [1014.37, 1014.37, 1014.37], nights: 3 })).toBe(639.06);
    expect(taxOn(two, { ...stay, total: 691.17, perNight: [230.39, 230.39, 230.39], nights: 3 }) * 2).toBe(290.28);
  });
  test("los fijos cuentan noches, personas o la estancia, y solo en sus habitaciones", () => {
    const rules = [rule("night", 10), rule("person", 5, { child: 2 }), rule("stay", 100), rule("night", 999, { rooms: ["2"] })];
    expect(taxOn(rules, { ...stay, nights: 3 })).toBe(30 + 36 + 100);
  });
  test("el total y el precio normal salen con impuestos; por cama, uno por persona", () => {
    const dorm = { id: "1", code: "", total: 300, currency: "MXN", left: 9, rates: [{ name: "Sol", plan: "", regular: false, total: 300, left: 9 }, { name: "", plan: "", regular: true, total: 400, left: 9 }] };
    const [room] = joinOffers({ checkIn: "2027-01-12", checkOut: "2027-01-13", adults: 2, children: 1 }, [cloud("1", "Dorm", true)], [], [dorm], [], [rule("percentage", 10), rule("person", 1)]);
    expect(room).toMatchObject({ total: 900, tax: 93, was: 1323, rates: [{ total: 900, tax: 93 }] });
    expect(joinOffers({ checkIn: "2027-01-12", checkOut: "2027-01-13", adults: 1, children: 0 }, [cloud("1", "Dorm", true)], [], [dorm], [])[0]).not.toHaveProperty("tax");
  });
});

test("solo la visita vencida al motor se olvida", () => {
  const visit = (at: unknown) => JSON.stringify({ routerPathname: "/es/reservation/x", _expiration: at });
  expect(isStale(visit("1000"), 1000)).toBe(true);
  for (const keep of [visit("1001"), visit(undefined), JSON.stringify({ _expiration: "1" }), "no es json", "null", null]) expect(isStale(keep, 1000)).toBe(false);
});

describe("Cloudbeds y la información de la casa", () => {
  const calls: { url: URL; key: string | null }[] = [];
  let down = false, answersNow: Record<string, unknown> = {};
  beforeEach(() => {
    freshData(); calls.length = 0; down = false; answersNow = {};
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", async (input: string, init?: RequestInit) => {
      const url = new URL(input);
      calls.push({ url, key: new Headers(init?.headers).get("x-api-key") });
      if (down) return new Response("no", { status: 401 });
      const answers: Record<string, unknown> = {
        getRoomTypes: [{ roomTypeID: "77", roomTypeName: "Mixed &amp; Lake", roomTypeNameShort: "MIX", roomTypeDescription: "<p>Bonito</p><script>x</script>", isPrivate: false, maxGuests: 1, roomTypeFeatures: ["Air conditioning"], roomTypePhotos: ["http://inseguro.test/a.jpg"] }],
        getHotelDetails: { propertyPhone: "no-debe-salir", propertyPolicy: { propertyCheckInTime: "15:00:00", propertyCheckOutTime: "11:00" }, propertyAddress: { propertyCity: "Ciudad" }, propertyAmenities: ["Bar"] },
        getAvailableRoomTypes: [{ propertyCurrency: [{ currencyCode: "MXN" }], propertyRooms: [
          { roomTypeID: "77", roomTypeNameShort: "MIX", roomsAvailable: 4, roomRate: 999, roomRateDetailed: [{ rate: 300 }, { rate: 320 }] },
          { roomTypeID: "77", roomTypeNameShort: "MIX", roomsAvailable: 4, roomRate: 1, roomRateDetailed: [{ rate: 250 }, { rate: 250 }] }] }],
      };
      return Response.json({ success: true, data: { ...answers, ...answersNow }[url.pathname.split("/").pop()!] });
    });
  });
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
  const house = () => import("@/lib/data/house"), editor = () => import("@/lib/data/editor");
  const search = { checkIn: "2027-01-12", checkOut: "2027-01-14", adults: 2, children: 0 };

  test("sin llave no inventa nada y no consulta", async () => {
    expect(await (await house()).readOffers(search)).toEqual({ status: "off" });
    expect(await (await house()).pullFromCloudbeds("rooms")).toEqual({ ok: false, reason: "no_key" });
    expect(calls).toEqual([]);
  });
  test("trae cuartos y horarios limpios, con la llave en el encabezado y sin teléfono", async () => {
    vi.stubEnv("YAK_CLOUDBEDS_API_KEY", KEY);
    const rooms = await (await house()).pullFromCloudbeds("rooms"), info = await (await house()).pullFromCloudbeds("house");
    expect(rooms).toMatchObject({ ok: true, rooms: [{ id: "77", code: "MIX", name: "Mixed & Lake", shared: true, features: ["ac"], photos: 0 }] });
    expect(info).toMatchObject({ ok: true, facts: { checkIn: "15:00", checkOut: "11:00", city: "Ciudad" }, amenities: ["bar"] });
    expect(JSON.stringify(info)).not.toContain("no-debe-salir");
    expect(calls.every((c) => c.key === KEY && !c.url.href.includes(KEY))).toBe(true);
  });
  test("suma las noches y se queda con la tarifa más baja", async () => {
    vi.stubEnv("YAK_CLOUDBEDS_API_KEY", KEY);
    expect(await (await house()).readOffers(search)).toMatchObject({ status: "ok", rooms: [{ item: "cb-77", each: 500, total: 1000, beds: 2, currency: "MXN" }] });
  });
  test("enseña cada oferta con su nombre, el precio normal y los términos de Cloudbeds", async () => {
    vi.stubEnv("YAK_CLOUDBEDS_API_KEY", KEY);
    answersNow.getAvailableRoomTypes = [{ propertyCurrency: [{ currencyCode: "MXN" }], propertyRooms: [
      { roomTypeID: "77", roomsAvailable: 4, rateBasis: "base_rate", roomRateDetailed: [{ rate: 300 }, { rate: 300 }] },
      { roomTypeID: "77", roomsAvailable: 4, rateBasis: "rate_plan", ratePlanNamePublic: "Sale &amp; Sol", ratePlanNamePrivate: "SOL-10", roomRateDetailed: [{ rate: 250 }, { rate: 250 }] },
      { roomTypeID: "77", roomsAvailable: 4, rateBasis: "rate_plan", ratePlanNamePublic: "A medias", roomRateDetailed: [{ rate: 1 }] }] }];
    answersNow.getHotelDetails = { propertyPolicy: { propertyTermsAndConditions: "<p>Uno</p><p>Dos</p>" } };
    expect(await (await house()).readOffers(search)).toMatchObject({ status: "ok", terms: "Uno\nDos", rooms: [{ total: 1000, rates: [{ name: "Sale & Sol", plan: "SOL-10", regular: false, total: 1000 }], was: 1200 }] });
  });
  test("suma los impuestos de Cloudbeds; sin permiso o con una regla rara, no adivina", async () => {
    vi.stubEnv("YAK_CLOUDBEDS_API_KEY", KEY);
    const vat = { type: "tax", name: "VAT", amount: "16", amountType: "percentage", inclusiveOrExclusive: "exclusive", exclusiveBase: "gross", lengthOfStaySettings: [], dateRanges: [], roomTypes: null }, city = { ...vat, name: "City Tax", amount: "5" };
    const read = async (rules: unknown) => { answersNow.getTaxesAndFees = rules; const r = await (await house()).readOffers(search); return r.status === "ok" ? r.rooms[0].tax : "mal"; };
    // Los de otros canales (comisión, portal, ambiental) vienen en la misma lista y no se cobran en la página directa.
    const others = [{ ...vat, type: "fee", name: "3% CC FEE", amount: "3" }, { ...vat, name: "VAT HW", amount: "18.82353" }, { ...vat, name: "City Tax HW", amount: "5.88235" }, { ...vat, name: "Impuesto Ambiental", amount: "50", amountType: "fixed_per_accomodation" }];
    expect(await read([...others, vat, city, { ...vat, isDeleted: true }])).toBe(210);
    expect(await read([{ ...vat, inclusiveOrExclusive: "inclusive" }, city])).toBe(50);
    for (const odd of [{ amountType: "percentage_rate_based" }, { dateRanges: [{ range: "--12-20/--01-05", amount: "9" }] }, { taxesCharged: ["3"] }, { amount: "" }, { lengthOfStaySettings: { applicationType: null } }]) expect(await read([{ ...vat, ...odd }, city]), JSON.stringify(odd)).toBeUndefined();
    for (const missing of [[], [vat], [vat, vat, city], [{ ...vat, name: "IVA" }, city]]) expect(await read(missing)).toBeUndefined();
    expect(calls.some((c) => c.url.pathname.endsWith("getTaxesAndFees") && c.url.searchParams.get("availableFor") === "rate")).toBe(true);
  });
  test("si Cloudbeds falla, lo dice sin romperse", async () => {
    vi.stubEnv("YAK_CLOUDBEDS_API_KEY", KEY); down = true;
    expect(await (await house()).readOffers(search)).toEqual({ status: "failed" });
  });
  test("guardar datos publica solo ese bloque y deja el resto del borrador", async () => {
    const e = await editor(), web = await import("@/lib/data/web");
    const first = (await e.getEditorPage("rooms"))!.state, draft = structuredClone(first.page);
    draft.blocks[0].texts.title.values.es = "Título en borrador";
    const saved = await e.savePage("rooms", first.rev, draft);
    if (!saved.ok) throw new Error("no guardó");
    const list = structuredClone(saved.state.page.blocks.find((b) => b.id === "list")!) as WebBlock;
    list.items![0].plain.people = "6";
    const done = await e.saveBlockData("rooms", saved.state.rev, list);
    expect(done).toMatchObject({ ok: true, state: { hasDraft: true } });
    const live = (await web.getPublicContent("rooms")).page!;
    expect(live.blocks.find((b) => b.id === "list")!.items![0].plain.people).toBe("6");
    expect(live.blocks[0].texts.title.values.es).not.toBe("Título en borrador");
    expect((await e.getEditorPage("rooms"))!.state.page.blocks[0].texts.title.values.es).toBe("Título en borrador");
    expect(await e.saveBlockData("rooms", first.rev, list)).toMatchObject({ ok: false, error: "conflict" });
  });
  test("rechaza datos malos, otros bloques y a quien no edita la web", async () => {
    const e = await editor(), { state } = (await e.getEditorPage("site"))!, block = structuredClone(state.page.blocks[0]);
    expect(await e.saveBlockData("site", state.rev, { ...block, facts: { ...block.facts, checkIn: "tarde" } })).toEqual({ ok: false, error: "invalid", fields: ["links.checkIn"] });
    expect(await e.saveBlockData("home", 0, { id: "hero" })).toMatchObject({ ok: false });
    as("volunteer");
    await expect(e.saveBlockData("site", state.rev, block)).rejects.toThrow();
    await expect((await house()).pullFromCloudbeds("house")).rejects.toThrow();
  });
});

describe("medición", () => {
  const sent: { url: string; body: string }[] = [];
  const TOKEN = "token-inventado-para-la-prueba-7788";
  beforeEach(() => { freshData(); sent.length = 0; vi.stubGlobal("fetch", async (url: string, init: RequestInit) => { sent.push({ url, body: String(init.body) }); return Response.json({ code: 0 }); }); });
  afterEach(() => vi.unstubAllGlobals());
  const t = () => import("@/lib/data/tracking");
  const visit = { event: "begin_checkout" as const, eventId: "e1", page: "https://x.test/es/book", agent: "a", ip: "203.0.113.1", params: { value: "1200", currency: "MXN" } };

  test("guarda, enseña solo lo público y avisa desde el servidor", async () => {
    const k = await t();
    expect(await k.publicTracking()).toEqual({});
    expect(await k.saveTracking({ ga4: " G-ABCD1234 ", meta: "123456789012345", metaToken: TOKEN, otra: "x" })).toEqual({ ok: true });
    expect(await k.publicTracking()).toEqual({ ga4: "G-ABCD1234", meta: "123456789012345", server: true });
    expect(JSON.stringify(await k.getTracking())).not.toContain(TOKEN);
    expect((await k.getTracking()).fields.find((f) => f.id === "metaToken")).toMatchObject({ has: true, last4: "7788", value: "" });
    await k.reportVisit(visit);
    expect(sent).toHaveLength(1);
    expect(sent[0].url).not.toContain(TOKEN);
    expect(JSON.parse(sent[0].body).data[0]).toMatchObject({ event_name: "InitiateCheckout", event_id: "e1", custom_data: { value: 1200, currency: "MXN" } });
    await k.saveTracking({ metaToken: "" });
    expect(await k.publicTracking()).toEqual({ ga4: "G-ABCD1234", meta: "123456789012345" });
    expect(await k.testTracking("meta")).toBe("missing");
  });
  test("no deja pasar código en un identificador, ni a quien no tiene permiso", async () => {
    const k = await t();
    expect(await k.saveTracking({ ga4: "G-X');alert(1)//", gtm: "GTM-ABC123" })).toEqual({ ok: false, fields: ["ga4"] });
    expect(await k.publicTracking()).toEqual({});
    as("admin");
    await expect(k.saveTracking({ ga4: "G-ABCD1234" })).rejects.toThrow("Sin permiso");
    await expect(k.getTracking()).rejects.toThrow("Sin permiso");
  });
});

test("el sticker sale del bloque, y se puede cambiar o quitar", () => {
  const block = { id: "x", type: "rooms_preview", visible: true, texts: {}, media: {}, links: {} } as WebBlock;
  expect(badgeOf(block)).toEqual({ area: "rooms", side: "left", size: "m" });
  expect(badgeOf({ ...block, badge: { area: "", side: "left", size: "m" } })).toBeNull();
  expect(badgeOf({ ...block, badge: { area: "bar", side: "right", size: "l" } })).toEqual({ area: "bar", side: "right", size: "l" });
});

test("cómo nos conocieron guarda lo mismo en todos los idiomas y cabe en Cloudbeds", () => {
  const lists = Object.values(webStrings).map((t) => heardOptions(t.flow));
  for (const list of lists) {
    expect(list.map((o) => o.value)).toEqual(["Instagram", "Facebook", "Tiktok", "Google", "Recommendation", "Online Travel Agency", "Traditional Travel Agency", "Trip Advisor", "AI"]);
    for (const o of list) { expect(o.value.length).toBeLessThanOrEqual(40); expect(o.text.trim()).not.toBe(""); }
  }
});
