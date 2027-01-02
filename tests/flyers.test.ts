import sharp from "sharp";
import { describe, expect, test, vi } from "vitest";
import { planFlyers, priceText, type FlyerSlot } from "@/lib/flyers/build";
import { cleanFlyers, fileName, FLYER_LIMITS, FLYER_START, shortLink } from "@/lib/flyers/settings";
import { artFor } from "@/lib/flyers/art";
import { badgeOf, daysText, planPromos, promosOfWeek, type FlyerPromo } from "@/lib/flyers/promos";
import type { BarPromo } from "@/lib/data/types";
import { as, freshData } from "./setup";
import { mocks } from "./mocks";

vi.mock("next/headers", () => mocks.headers);
vi.mock("next/cache", () => mocks.cache);
vi.mock("next/navigation", () => mocks.navigation);
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));

const slot = (date: string, startTime: string, name: string, more: Partial<FlyerSlot> = {}): FlyerSlot => ({ date, startTime, endTime: "23:00", kind: "activity", catalogId: name, name, guestPrice: 0, externalPrice: 0, who: [], ...more });
const en = { lang: "en", prices: true } as const;

describe("flyers de la agenda", () => {
  test("uno de la semana, uno por día con algo y uno por actividad; la repetida sale una vez con sus días", () => {
    const plans = planFlyers("2027-01-04", [slot("2027-01-06", "20:00", "Fiesta", { kind: "night", who: ["DJ Ejemplo"] }), slot("2027-01-06", "08:00", "Yoga"), slot("2027-01-04", "08:00", "Yoga")], en);
    expect(plans.map((p) => p.flyer.kind)).toEqual(["week", "day", "day", "activity", "activity"]);
    expect(plans.map((p) => p.file)).toEqual(["2027-01-04-week", "2027-01-04-monday", "2027-01-06-wednesday", "2027-01-04-yoga", "2027-01-06-fiesta"]);
    const day = plans[2].flyer, yoga = plans[3].flyer, party = plans[4].flyer;
    expect(day.kind === "day" && day.day.items.map((i) => i.name)).toEqual(["Yoga", "Fiesta"]);
    expect(yoga.kind === "activity" && yoga.when).toMatch(/^Mon, Wed · January 4/);
    expect(party.kind === "activity" && [party.when, party.item.who, party.item.night]).toEqual(["Wednesday, January 6", "DJ Ejemplo", true]);
  });
  test("semana vacía: nada; precios apagados: no salen; nombres de archivo sin repetir", () => {
    expect(planFlyers("2027-01-04", [], en)).toEqual([]);
    const plans = planFlyers("2027-01-04", [slot("2027-01-04", "08:00", "Yoga"), slot("2027-01-04", "17:00", "Yoga", { externalPrice: 100 })], { lang: "es", prices: false });
    expect(new Set(plans.map((p) => p.file)).size).toBe(plans.length);
    expect(JSON.stringify(plans)).not.toContain("100");
    expect(plans[1].title).toBe("Lunes, 4 de enero");
  });
  test("precios", () => {
    expect([priceText(0, 0, "en"), priceText(150, 150, "es"), priceText(0, 1200, "es"), priceText(50, 0, "en")]).toEqual(["Free entry", "$150", "Gratis para huéspedes, $1,200 visitantes", "$50 guests, free entry visitors"]);
  });
});

describe("ajustes de los flyers", () => {
  test("limpia, pone límites y no deja pasar enlaces ni archivos raros", () => {
    const clean = (x: object) => cleanFlyers(x, ["foto"], ["yoga"]);
    expect(clean({})).toEqual(FLYER_START);
    expect(clean({ link: " https://ejemplo.com/reserva ", note: "Calle   1", lang: "es", prices: false, photos: { yoga: "foto", otra: "foto" }, cover: "ajena" })).toEqual({ lang: "es", prices: false, qr: "auto", photos: { yoga: "foto" }, link: "https://ejemplo.com/reserva", note: "Calle 1" });
    for (const bad of [{ link: "javascript:alert(1)" }, { link: "/es" }, { note: "x".repeat(FLYER_LIMITS.note + 1) }, { qrImage: "https://otro.com/qr.png" }]) expect(clean(bad), JSON.stringify(bad)).toBeNull();
  });
  test("un día lleva el carrusel de sus actividades o una foto fija", () => {
    const list = [slot("2027-01-10", "08:00", "Yoga", { photo: "/a" })], of = (covers?: Record<string, string>) => planFlyers("2027-01-04", list, { ...en, covers }).map((p) => p.flyer);
    expect(of()[1]).not.toHaveProperty("cover");
    const [week, day, item] = of({ "day-0": "/fija", "day-1": "/otra" });
    expect(day).toMatchObject({ cover: "/fija", day: { items: [{ photo: "/a" }] } });
    expect([JSON.stringify(week), JSON.stringify(item)].join()).not.toContain("/fija");
    expect(cleanFlyers({ photos: { "day-0": "foto", "day-9": "foto", week: "foto", yoga: "foto" } }, ["foto"], ["yoga"])?.photos).toEqual({ "day-0": "foto", yoga: "foto" });
  });
  test("nombres propios y los que no se suben", () => {
    const clean = (x: object) => cleanFlyers(x, [], ["yoga"]);
    expect(clean({ names: { week: " Semana  {fecha} ", otra: "x", yoga: "///", "yoga~2": "Tarde" }, skip: ["day-1", "day-1", "ajeno"] })).toMatchObject({ names: { week: "Semana {fecha}", "yoga~2": "Tarde" }, skip: ["day-1"] });
    expect([fileName("Yak: {fecha}/semana.mp4", "2027-01-04"), fileName("  ../ ", "x"), fileName("Noche de salsa ñ", "x")]).toEqual(["Yak 2027-01-04 semana", "", "Noche de salsa ñ"]);
    const plans = planFlyers("2027-01-04", [slot("2027-01-04", "08:00", "yoga"), slot("2027-01-04", "17:00", "yoga")], { ...en, names: { week: "Yoga", "day-1": "Lunes {fecha}", yoga: "yoga" } });
    expect(plans.map((p) => [p.key, p.file])).toEqual([["week", "Yoga"], ["day-1", "Lunes 2027-01-04"], ["yoga", "yoga-2"], ["yoga~2", "2027-01-04-yoga"]]);
  });
  test("el enlace se lee corto", () => {
    expect([shortLink("https://www.ejemplo.com/reserva/?utm=1"), shortLink(`https://ejemplo.com/${"a".repeat(60)}`)]).toEqual(["ejemplo.com/reserva", "ejemplo.com"]);
  });
  test("solo Super admin guarda; el QR propio debe ser cuadrado, grande y ligero", async () => {
    freshData();
    const m = await import("@/lib/data/flyers"), png = async (width: number, height: number) => new File([new Uint8Array(await sharp({ create: { width, height, channels: 3, background: "#fff" } }).png().toBuffer())], "qr.png");
    for (const id of ["admin", "staff", "reader"]) { as(id); for (const f of [() => m.saveFlyerSettings({}), async () => m.saveFlyerQr(await png(600, 600))]) await expect(f(), id).rejects.toThrow("Sin permiso"); }
    as("super");
    expect(await m.saveFlyerQr(new File(["hola"], "qr.png"))).toEqual({ error: "type" });
    expect(await m.saveFlyerQr(new File([new Uint8Array(2.1 * 1024 * 1024)], "qr.png"))).toEqual({ error: "size" });
    expect(await m.saveFlyerQr(await png(300, 300))).toEqual({ error: "small" });
    expect(await m.saveFlyerQr(await png(900, 600))).toEqual({ error: "square" });
    const qr = await m.saveFlyerQr(await png(600, 600)) as { url: string };
    expect(await m.saveFlyerSettings({ qr: "own", qrImage: qr.url, note: "Calle 1" })).toBe(true);
    as("reader");
    const view = await m.getFlyers("2027-01-04");
    expect(view).toMatchObject({ edit: false, media: [], settings: { qr: "own", qrImage: qr.url, note: "Calle 1" } });
  });
});

describe("flyers de promociones", () => {
  const WEEK = "2027-01-04", bar = (id: string, more: Partial<BarPromo> = {}): BarPromo => ({ id, name: { values: { es: id } }, description: { values: {} }, price: 100, startTime: "17:00", endTime: "20:00", days: [1, 2, 3, 4, 5, 6, 7], active: true, ...more });
  const promo = (id: string, more: Partial<FlyerPromo> = {}): FlyerPromo => ({ id, name: id, text: "", price: 100, startTime: "17:00", endTime: "20:00", days: [1], ...more });
  test("solo las encendidas que valen algún día de esa semana, sin las condiciones internas", () => {
    const list = promosOfWeek([bar("vale", { internalTerms: "secreto" }), bar("apagada", { active: false }), bar("vencida", { validTo: "2027-01-03" }), bar("futura", { validFrom: "2027-01-11" }), bar("último lunes", { days: [1], validTo: "2027-01-04", startTime: "09:00" }), bar("empieza tarde", { days: [1], validFrom: "2027-01-05" })], WEEK);
    expect(list.map((p) => p.id)).toEqual(["último lunes", "vale"]);
    expect(JSON.stringify(list)).not.toContain("secreto");
  });
  test("días y sello", () => {
    expect([[1, 2, 3, 4, 5, 6, 7], [5, 1, 2, 3, 4], [4, 5], [1, 3, 5], [7]].map((d) => daysText(d, "es"))).toEqual(["Todos los días", "Lunes a viernes", "Jueves y viernes", "Lun, mié, vie", "Domingo"]);
    expect(daysText([6, 7], "en")).toBe("Saturday and Sunday");
    expect([badgeOf({ name: "Mojitos", price: 1200 }, true), badgeOf({ name: "2 x 1 en mojitos", price: 90 }, false), badgeOf({ name: "20% en pizzas", price: 0 }, true), badgeOf({ name: "Mojitos", price: 90 }, false)]).toEqual(["$1,200", "2x1", "20%", undefined]);
  });
  test("el dibujo sale del nombre; si no dice nada, del detalle", () => {
    expect([artFor("2x1 en Margaritas"), artFor("Burger y cerveza"), artFor("Happy Hour", "cerveza"), artFor("Tarde especial", "pizza"), artFor("2x1 en todo"), artFor("Viernes"), artFor("Original ginger")]).toEqual([["margarita"], ["beer", "burger"], ["beer"], ["pizza"], ["deal"], ["cheers"], ["cheers"]]);
  });
  test("uno por promo, y con todas solo si hay más de una; muchas se reparten parejo", () => {
    expect(planPromos(WEEK, [], en)).toEqual([]);
    expect(planPromos(WEEK, [promo("a")], en).map((p) => [p.key, p.file])).toEqual([["a", "2027-01-04-promo-a"]]);
    const plans = planPromos(WEEK, ["a", "b", "c", "d", "e", "f", "g"].map((x) => promo(x)), { ...en, names: { a: "Promo {fecha}" } });
    expect(plans.slice(0, 3).map((p) => [p.key, p.file, p.flyer.kind === "promos" && p.flyer.items.length])).toEqual([["promos", "2027-01-04-promos", 4], ["promos~2", "2027-01-04-promos-2", 3], ["a", "Promo 2027-01-04", false]]);
  });
  test("lo elegido manda; la noche va en oscuro; la foto gana al dibujo", () => {
    const [, one, late] = planPromos(WEEK, [promo("a", { text: "x ".repeat(80) }), promo("b", { startTime: "21:00", validTo: "2027-01-31" })], { lang: "es", prices: true, looks: { a: { art: ["star"], back: "accent", badge: "3x2" } }, photos: { b: "/foto" } });
    expect(one.flyer).toMatchObject({ item: { art: ["star"], back: "accent", badge: "3x2" } });
    expect(one.flyer.kind === "promo" && one.flyer.item.text!.length).toBeLessThanOrEqual(91);
    expect(late).toMatchObject({ music: { key: "b", kind: "night" }, flyer: { item: { back: "night", photo: "/foto", until: "Hasta el 31 de enero", badge: "$100" } } });
  });
  test("la oferta va en el sello en lugar del precio, aunque no se muestren precios", () => {
    const [p] = promosOfWeek([bar("Margaritas", { deal: "3x2", price: 180 })], WEEK);
    expect([badgeOf(p, true), badgeOf(p, false)]).toEqual(["3x2", "3x2"]);
  });
  test("con varios horarios sale un solo flyer con todos", () => {
    const two = { startTime: "21:00", endTime: "23:00", moreTimes: [{ startTime: "12:00", endTime: "14:00" }] }, list = promosOfWeek([bar("a", two)], WEEK);
    const plans = planPromos(WEEK, list, { lang: "es", prices: true });
    expect(plans).toHaveLength(1);
    // Solo va en oscuro si todos sus horarios son de noche.
    expect(plans[0].flyer).toMatchObject({ item: { back: "main", time: "12:00 – 14:00 y 21:00 – 23:00", times: ["12:00 – 14:00", "21:00 – 23:00"] } });
  });
  test("los ajustes solo guardan promos, dibujos y colores que existen", () => {
    const clean = (x: object) => cleanFlyers(x, ["foto"], [], [], ["a"]);
    expect(clean({ callPromo: " Ven ", photos: { a: "foto", promos: "foto" }, names: { "promos~2": "Dos" }, promos: { a: { art: ["beer", "beer", "constructor", "pizza", "star"], back: "rosa", badge: "x".repeat(30), text: " " }, ajena: { back: "night" } } })).toMatchObject({ callPromo: "Ven", photos: { a: "foto", promos: "foto" }, names: { "promos~2": "Dos" }, promos: { a: { art: ["beer", "pizza"], badge: "x".repeat(10) } } });
    for (const promos of [null, { a: null }, { a: "x" }, [1]]) expect(clean({ promos })).toEqual(FLYER_START);
  });
  test("quien no ve las promociones no las recibe", async () => {
    freshData();
    const m = await import("@/lib/data/flyers");
    as("super");
    expect((await m.getFlyers(WEEK)).promos?.map((p) => p.id)).toEqual(["happy"]);
    expect(await m.saveFlyerSettings({ promos: { happy: { art: ["beer"] } } })).toBe(true);
    expect((await m.getFlyers(WEEK)).settings.promos).toEqual({ happy: { art: ["beer"] } });
    as("dj");
    expect((await m.getFlyers(WEEK)).promos).toBeUndefined();
  });
});
