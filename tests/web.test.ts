import { existsSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { media as seedMedia } from "@/data/seed/media";
import { seedPages } from "@/data/seed/web/pages";
import { webStrings } from "@/lib/i18n/web";
import { routeRequest } from "@/lib/routing";
import { publicPage } from "@/lib/web/content";
import { blockDefs } from "@/lib/web/blocks";
import { detectLang, isBot, WEB_LANGS } from "@/lib/web/langs";
import { bookingRange, bookingUrl } from "@/lib/web/booking";
import { pickText } from "@/lib/web/localized";
import type { Localized, WebBlock, WebPage } from "@/lib/data/types";

describe("idioma de quien visita", () => {
  test.each([
    ["es-MX,es;q=0.9,en;q=0.8", undefined, "es"],
    ["ja,de-AT;q=0.7,en;q=0.5", undefined, "de"],
    ["en;q=0.4,nl;q=0.9", undefined, "nl"],
    ["ja,ko;q=0.9", undefined, "en"],
    ["", undefined, "en"],
    [null, undefined, "en"],
    ["es-MX", "fr", "fr"],
    ["es-MX", "xx", "es"],
    ["fr;q=0,it", undefined, "it"],
  ])("%s con elección %s: %s", (header, cookie, lang) => expect(detectLang(header, cookie)).toBe(lang));
  test("reconoce buscadores", () => {
    expect(isBot("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")).toBe(true);
    expect(isBot("facebookexternalhit/1.1")).toBe(true);
    expect(isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1")).toBe(false);
    expect(isBot(null)).toBe(false);
  });
});

describe("direcciones de la web", () => {
  const go = (pathname: string, extra = {}) => routeRequest({ host: "localhost:3000", pathname, acceptLanguage: "es-MX", ...extra });
  test("la raíz lleva a tu idioma", () => expect(go("/")).toEqual({ type: "redirect", path: "/es" }));
  test("un buscador en la raíz ve inglés sin redirección", () =>
    expect(go("/", { userAgent: "Googlebot/2.1" })).toEqual({ type: "rewrite", path: "/web/en" }));
  test("una dirección con idioma nunca redirige", () => {
    expect(go("/de/rooms", { cookieLang: "es" })).toEqual({ type: "rewrite", path: "/web/de/rooms" });
    expect(go("/en")).toEqual({ type: "rewrite", path: "/web/en" });
  });
  test("una dirección sin idioma muestra que no existe, en tu idioma", () =>
    expect(go("/nada/x")).toEqual({ type: "rewrite", path: "/web/es/missing" }));
  test("sitemap y robots pasan directo", () => {
    expect(go("/sitemap.xml")).toEqual({ type: "rewrite", path: "/web/sitemap.xml" });
    expect(go("/robots.txt")).toEqual({ type: "rewrite", path: "/web/robots.txt" });
  });
  test("el Hub no cambia", () => expect(go("/docs/links", { host: "hub.localhost:3000" })).toEqual({ type: "rewrite", path: "/hub/docs/links" }));
});

const loc = (en: string, extra: Partial<Localized> = {}): Localized => ({ values: { en }, ...extra });

test("si falta un idioma se usa inglés y, si no hay, el que exista", () => {
  expect(pickText({ values: { en: "Hi", es: "Hola" } }, "es")).toBe("Hola");
  expect(pickText({ values: { en: "Hi", es: " " } }, "es")).toBe("Hi");
  expect(pickText({ values: { fr: "Salut" } }, "es")).toBe("Salut");
  expect(pickText(undefined, "es")).toBe("");
});

test("lo público no incluye bloques ocultos, fichas ocultas ni reseñas de ejemplo", () => {
  const block = (id: string, over: Partial<WebBlock> = {}): WebBlock => ({ id, type: "faq", visible: true, texts: {}, media: {}, links: {}, ...over });
  const page: WebPage = {
    slug: "home", seoTitle: loc("a"), seoDescription: loc("b"),
    blocks: [
      block("oculto", { visible: false }),
      block("faq", { items: [{ id: "1", visible: true, texts: {}, plain: {} }, { id: "2", visible: false, texts: {}, plain: {} }] }),
      block("mixta", { type: "reviews", items: [{ id: "a", visible: true, example: true, texts: {}, plain: {} }, { id: "b", visible: true, texts: {}, plain: {} }] }),
      block("soloejemplos", { type: "reviews", items: [{ id: "c", visible: true, example: true, texts: {}, plain: {} }] }),
    ],
  };
  const out = publicPage(page);
  expect(out.blocks.map((b) => b.id)).toEqual(["faq", "mixta"]);
  expect(out.blocks[0].items!.map((i) => i.id)).toEqual(["1"]);
  expect(out.blocks[1].items!.map((i) => i.id)).toEqual(["b"]);
  expect(page.blocks).toHaveLength(4);
});

describe("contenido inicial", () => {
  test("cada texto existe en los 7 idiomas", () => {
    const missing: string[] = [];
    const visit = (value: unknown, path: string) => {
      if (!value || typeof value !== "object") return;
      if (!Array.isArray(value) && "values" in value) {
        for (const l of WEB_LANGS) if (!(value as Localized).values[l]?.trim()) missing.push(`${path} ${l}`);
        return;
      }
      for (const [k, v] of Object.entries(value)) visit(v, `${path}.${k}`);
    };
    seedPages.forEach((p) => visit(p, p.slug));
    expect(missing).toEqual([]);
  });
  test("cada bloque usa solo campos definidos", () => {
    for (const p of seedPages) for (const b of p.blocks) {
      const def = blockDefs[b.type];
      expect(Object.keys(b.texts).sort(), `${p.slug}.${b.id}`).toEqual([...def.texts].sort());
      for (const i of b.items ?? []) expect(Object.keys(i.texts).sort(), `${p.slug}.${b.id}.${i.id}`).toEqual([...def.item!.texts].sort());
    }
  });
  test("Inicio respeta el orden pedido", () => {
    expect(seedPages.find((p) => p.slug === "home")!.blocks.map((b) => b.type)).toEqual(
      ["hero", "direct", "activities_preview", "tours_preview", "rooms_preview", "amenities", "lagoon", "location", "reviews", "faq"]);
  });
  test("ninguna reseña inicial se puede publicar", () => {
    const items = seedPages.flatMap((p) => p.blocks).filter((b) => b.type === "reviews").flatMap((b) => b.items!);
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((i) => i.example)).toBe(true);
  });
  test("los textos fijos existen en los 7 idiomas", () => {
    const flat = (o: object, pre = ""): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? flat(v, `${pre}${k}.`) : [`${pre}${k}:${String(v).trim() ? "ok" : "vacío"}`]));
    const base = flat(webStrings.en).sort();
    for (const l of WEB_LANGS) expect(flat(webStrings[l]).sort(), l).toEqual(base);
  });
});

describe("fechas de reserva", () => {
  test("solo acepta un rango válido y futuro", () => {
    expect(bookingRange("2027-01-10", "2027-01-12", "2026-12-29")).toEqual({ checkIn: "2027-01-10", checkOut: "2027-01-12" });
    expect(bookingRange("2027-01-12", "2027-01-12", "2026-12-29")).toBeNull();
    expect(bookingRange("2026-12-01", "2027-01-12", "2026-12-29")).toBeNull();
    expect(bookingRange("2027-02-31", "2027-03-12", "2026-12-29")).toBeNull();
    expect(bookingRange("x", null, "2026-12-29")).toBeNull();
  });
  test("el respaldo de Cloudbeds lleva las fechas", () => {
    const base = "https://hotels.cloudbeds.com/es/reservation/wIqNKR";
    expect(bookingUrl(base, null)).toBe(base);
    expect(bookingUrl(base, { checkIn: "2027-01-10", checkOut: "2027-01-12" })).toBe(`${base}#checkin=2027-01-10&checkout=2027-01-12`);
  });
});

describe("fotos de la web", () => {
  const items = (slug: string) => seedPages.find((p) => p.slug === slug)!.blocks.flatMap((b) => b.items ?? []);
  test("cada foto inicial existe y cada foto usada está en la biblioteca", () => {
    for (const m of seedMedia) expect(existsSync(`public${m.url}`), m.url).toBe(true);
    const ids = new Set(seedMedia.map((m) => m.id));
    for (const p of seedPages) for (const b of p.blocks) for (const id of [...Object.values(b.media), ...(b.items ?? []).map((i) => i.mediaId)]) if (id) expect(ids.has(id), id).toBe(true);
  });
  test("todas las actividades y habitaciones tienen foto", () => {
    for (const i of [...items("activities"), ...items("rooms")]) expect(i.mediaId, i.id).toBeTruthy();
  });
});
