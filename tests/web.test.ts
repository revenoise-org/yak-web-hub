import { existsSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { media as seedMedia } from "@/client/content/media";
import { seedPages } from "@/client/content/pages";
import { webStrings } from "@/lib/i18n/web";
import { routeRequest } from "@/lib/routing";
import { movedPaths } from "@/client/content/paths";
import { retiredOrder } from "@/client/content/retired";
import { PAGE_SLUGS, publicPage, withNewBlocks } from "@/lib/web/content";
import { pageAt, webPath } from "@/lib/web/paths";
import { seoTexts } from "@/lib/web/seo";
import { blockDefs } from "@/lib/web/blocks";
import { detectLang, isBot, WEB_LANGS } from "@/lib/web/langs";
import { addMonths, bookingRange, bookingUrl, monthGrid } from "@/lib/web/booking";
import { publicRibbon } from "@/lib/hub/ribbon";
import { findRoom, roomPath, roomsOf } from "@/lib/web/rooms";
import { asOneText, oneText, pickText } from "@/lib/web/localized";
import type { AgendaSettings, Localized, ManualPromotion, WebBlock, WebPage } from "@/lib/data/types";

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
  test("cada página se llama en su idioma, y nunca se cambia el idioma de la dirección", () => {
    expect(go("/de/zimmer", { cookieLang: "es" })).toEqual({ type: "rewrite", path: "/web/de/rooms" });
    expect(go("/es/habitaciones/suite")).toEqual({ type: "rewrite", path: "/web/es/rooms/suite" });
    expect(go("/en")).toEqual({ type: "rewrite", path: "/web/en" });
    expect(go("/es/checkout")).toEqual({ type: "rewrite", path: "/web/es/checkout" });
  });
  test("las direcciones de antes y las del sitio anterior mandan a la buena para siempre", () => {
    expect(go("/de/rooms")).toEqual({ type: "redirect", path: "/de/zimmer", permanent: true });
    expect(go("/es/rooms/suite")).toEqual({ type: "redirect", path: "/es/habitaciones/suite", permanent: true });
    expect(go("/reglamento")).toEqual({ type: "redirect", path: "/es/reglamento", permanent: true });
    for (const { lang, slug } of Object.values(movedPaths)) expect(go(`/${lang}${webPath(lang, slug)}`).type).toBe("rewrite");
  });
  test("ninguna dirección choca con otra página", () => {
    for (const lang of WEB_LANGS) {
      const all = PAGE_SLUGS.map((s) => webPath(lang, s));
      expect(new Set(all).size, lang).toBe(all.length);
      for (const slug of PAGE_SLUGS) { expect(pageAt(lang, webPath(lang, slug).slice(1)) || "home", `${lang} ${slug}`).toBe(slug); expect(webPath(lang, slug)).toMatch(/^(\/[a-z-]+)?$/); }
    }
  });
  test("lo que buscan los ataques a WordPress se contesta con 'ya no existe'", () => {
    for (const path of ["/wp-login.php", "/wp-admin/x", "/xmlrpc.php", "/es/algo.php", "/.env"]) expect(go(path), path).toEqual({ type: "gone" });
    expect(go("/wp-admin", { host: "hub.localhost:3000" })).toEqual({ type: "gone" });
  });
  test("una dirección sin idioma muestra que no existe, en tu idioma", () =>
    expect(go("/nada/x")).toEqual({ type: "rewrite", path: "/web/es/missing" }));
  test("sitemap y robots pasan directo", () => {
    expect(go("/sitemap.xml")).toEqual({ type: "rewrite", path: "/web/sitemap.xml" });
    expect(go("/robots.txt")).toEqual({ type: "rewrite", path: "/web/robots.txt" });
    expect(go("/llms.txt")).toEqual({ type: "rewrite", path: "/web/llms.txt" });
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
      ["hero", "direct", "reasons", "rooms_preview", "reviews", "activities_preview", "agenda_preview", "lagoon", "tours_preview", "amenities", "faq", "location", "posts_preview"]);
  });
  test("una página guardada toma el orden y los textos nuevos solo si nadie los cambió", () => {
    const home = seedPages.find((p) => p.slug === "home")!, ids = (p: WebPage) => p.blocks.map((b) => b.id);
    const text = (es: string) => ({ values: { es } }), hero = home.blocks.find((b) => b.id === "hero")!;
    const before: WebPage = { ...home, seoTitle: text("The Yak Lake House | Hostal social en la laguna de Bacalar"), blocks: retiredOrder.home.map((id) => home.blocks.find((b) => b.id === id)!).map((b) => (b === hero ? { ...b, texts: { ...b.texts, title: text("Donde empiezan las historias."), text: text("Mío") } } : b)) };
    const now = withNewBlocks(before, home);
    expect(ids(now)).toEqual(ids(home));
    expect([now.seoTitle.values.es, now.blocks[0].texts.title.values.es, now.blocks[0].texts.text.values.es]).toEqual([home.seoTitle.values.es, hero.texts.title.values.es, "Mío"]);
    const moved = { ...before, blocks: [before.blocks[0], before.blocks[5], ...before.blocks.slice(1, 5), ...before.blocks.slice(6)] };
    expect(ids(withNewBlocks(moved, home)).filter((id) => id !== "reasons")).toEqual(ids(moved));
    // Con el bloque nuevo ya guardado, volver al orden de antes es decisión de alguien.
    const back = { ...home, blocks: ["hero", "direct", "reasons", ...retiredOrder.home.slice(2)].map((id) => home.blocks.find((b) => b.id === id)!) };
    expect(ids(withNewBlocks(back, home))).toEqual(ids(back));
  });
  test("las preguntas guardadas también toman los textos nuevos, y las escritas a mano se respetan", () => {
    const home = seedPages.find((p) => p.slug === "home")!, old = "La entrada es desde las 2:00 pm y la salida hasta las 11:00 am. La recepción está abierta las 24 horas.";
    const saved = (es: string): WebPage => ({ ...home, blocks: home.blocks.map((b) => (b.id === "faq" ? { ...b, items: b.items!.map((i) => (i.id === "times" ? { ...i, texts: { ...i.texts, answer: { values: { es } } } } : i)) } : b)) });
    const answer = (p: WebPage) => withNewBlocks(p, home).blocks.find((b) => b.id === "faq")!.items!.find((i) => i.id === "times")!.texts.answer.values.es;
    expect(answer(saved(old))).toContain("14:00");
    expect(answer(saved("Llega cuando quieras."))).toBe("Llega cuando quieras.");
    expect(withNewBlocks(home, home)).toBe(home);
  });
  test("los títulos y descripciones caben en Google y no se repiten", () => {
    for (const lang of WEB_LANGS) {
      const all = seedPages.filter((p) => p.slug !== "site").map((p) => seoTexts(p, lang));
      expect(new Set(all.map((x) => x.title)).size, lang).toBe(all.length);
      for (const { title, description } of all) { expect(title.length, title).toBeLessThanOrEqual(66); expect(description.length, description).toBeLessThanOrEqual(165); }
    }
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

describe("calendario", () => {
  test("cambia de mes sin saltarse los cortos", () => {
    expect(addMonths("2027-01-31", 1)).toBe("2027-02-28");
    expect(addMonths("2028-01-31", 1)).toBe("2028-02-29");
    expect(addMonths("2026-12-01", 1)).toBe("2027-01-01");
    expect(addMonths("2027-01-15", -1)).toBe("2026-12-15");
  });
  test("las semanas empiezan en lunes y el mes sale completo", () => {
    const feb = monthGrid("2027-02-01"), may = monthGrid("2027-05-01");
    expect([feb[0], feb.length]).toEqual(["2027-02-01", 28]);
    expect([may.filter((d) => !d).length, may.at(-1)]).toEqual([5, "2027-05-31"]);
  });
});

describe("página de cada habitación", () => {
  const rooms = seedPages.find((p) => p.slug === "rooms")!.blocks;
  test("cada una tiene su dirección y se encuentra por ella", () => {
    const content = { lists: { rooms } }, list = roomsOf(content), paths = list.map((r) => roomPath(r, list));
    expect(paths).toContain("rooms/lagoon-suite");
    expect(new Set(paths).size).toBe(list.length);
    list.forEach((r, i) => expect(findRoom(content, paths[i])?.id).toBe(r.id));
    for (const bad of ["rooms", "rooms/nada", "rooms/lagoon-suite/x", "tours/lagoon-suite"]) expect(findRoom(content, bad), bad).toBeUndefined();
  });
  test("dos con el mismo nombre no se pisan", () => {
    const block = rooms.find((b) => b.type === "rooms_list")!, first = block.items![0], content = { lists: { rooms: [{ ...block, items: [first, { ...first, id: "copia" }] }] } };
    const list = roomsOf(content);
    expect(findRoom(content, roomPath(list[1], list))?.id).toBe("copia");
  });
});

describe("listón de promociones", () => {
  const settings: AgendaSettings = { id: "public", showPrices: true, showStatus: false, showPromos: true };
  const promo = (over: Partial<ManualPromotion> = {}): ManualPromotion => ({ id: "p", name: "Dos noches", discount: 10, minNights: 2, validFrom: "2027-01-01", validTo: "2027-01-31", active: true, ribbon: true, internalNotes: "secreto", ...over });
  test("solo salen las marcadas, activas y vigentes, sin notas internas", () => {
    const out = publicRibbon([promo(), promo({ id: "a", ribbon: false }), promo({ id: "b", active: false }), promo({ id: "c", validTo: "2027-01-09" }), promo({ id: "d", validFrom: "2027-01-11" })], settings, "2027-01-10")!;
    expect(out.promos.map((p) => p.id)).toEqual(["p"]);
    expect(out.promos[0].text.values.es).toBe("Dos noches");
    expect(JSON.stringify(out)).not.toContain("secreto");
  });
  test("apagado o sin promociones no sale", () => {
    expect(publicRibbon([promo()], { ...settings, showRibbon: false }, "2027-01-10")).toBeNull();
    expect(publicRibbon([promo()], settings, "2027-02-01")).toBeNull();
  });
});

describe("un solo texto en la agenda", () => {
  test("se ve igual en los 7 idiomas y no deja nada por traducir", () => {
    const text = asOneText("Bring your towel");
    for (const l of WEB_LANGS) expect(pickText(text, l)).toBe("Bring your towel");
    expect(text.pending).toBeUndefined();
  });
  test("de un texto con varios idiomas toma español y, si falta, el que haya", () => {
    expect(oneText({ values: { en: "Hi", es: "Hola" } })).toBe("Hola");
    expect(oneText({ values: { es: " ", en: "Hi" } })).toBe("Hi");
    expect(oneText({ values: { fr: "Salut" } })).toBe("Salut");
    expect(oneText(undefined)).toBe("");
  });
});
