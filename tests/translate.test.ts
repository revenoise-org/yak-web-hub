import { beforeEach, describe, expect, test, vi } from "vitest";
import { as, freshData } from "./setup";
import { mocks } from "./mocks";
import { seedPages } from "@/client/content/pages";
import type { Localized } from "@/lib/data/types";
import { editText, pendingByLang } from "@/lib/web/edit";
import { applyTranslations, cleanRequest, cleanTranslations, findPending, inGroups, TRANSLATE_LIMITS } from "@/lib/web/translate";

vi.mock("next/headers", () => mocks.headers);
vi.mock("next/cache", () => mocks.cache);
vi.mock("next/navigation", () => mocks.navigation);
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));
const claude = vi.hoisted(() => ({ translateTexts: vi.fn(), testClaudeKey: vi.fn() }));
vi.mock("@/lib/integrations/claude", () => claude);

const clean: Localized = { values: { es: "Hola", en: "Hi", fr: "Salut", de: "Hallo", nl: "Hoi", pt: "Oi", it: "Ciao" } };
const changed = editText(clean, clean, "es", "Buenas");
const ask = (over: object = {}) => ({ id: "a", field: "title", from: "es", text: "Hola", to: ["en", "fr"], before: {}, ...over });

describe("qué se traduce", () => {
  test("solo lo que falta, desde el idioma que se editó", () => {
    expect(findPending({ texts: { title: clean } })).toEqual([]);
    expect(findPending({ texts: { title: changed } })).toMatchObject([{ id: "texts.title", field: "title", from: "es", text: "Buenas", before: { en: "Hi" } }]);
    expect(findPending({ t: editText(clean, clean, "en", "Hey") })[0]).toMatchObject({ from: "en", to: expect.arrayContaining(["es"]) });
    expect(findPending({ t: editText(clean, clean, "es", " ") })).toEqual([]);
    expect(findPending({ title: changed, name: changed }, ["name"]).map((f) => f.field)).toEqual(["name"]);
  });
  test("pone la traducción, quita el aviso y respeta lo demás", () => {
    const page = structuredClone(seedPages.find((p) => p.slug === "home")!), hero = page.blocks[0], other = JSON.stringify(page.blocks.slice(1));
    const before = pendingByLang(page).en ?? 0;
    hero.texts.title = editText(hero.texts.title, hero.texts.title, "es", "Título nuevo");
    const asked = findPending(page).filter((a) => a.text === "Título nuevo"), id = asked[0].id;
    const out = applyTranslations(page, asked, [{ id, lang: "en", text: "New title" }]);
    expect(out.blocks[0].texts.title.values).toMatchObject({ es: "Título nuevo", en: "New title" });
    expect(pendingByLang(out).en ?? 0).toBe(before);
    expect(out.blocks[0].texts.title.pending).toContain("fr");
    expect(JSON.stringify(out.blocks.slice(1))).toBe(other);
  });
  test("si el original cambió mientras tanto, no la pone", () => {
    const asked = findPending({ t: changed }), now = { t: editText(clean, changed, "es", "Otra cosa") };
    expect(applyTranslations(now, asked, [{ id: "t", lang: "en", text: "Hello" }])).toEqual(now);
  });
  test("todos los grupos caben en el límite", () => {
    const many = Array.from({ length: 90 }, (_, i) => ask({ id: `x${i}`, text: "a".repeat(i % 9 ? 200 : 5000) })) as Parameters<typeof inGroups>[0], groups = inGroups(many);
    expect(groups.flat()).toHaveLength(90);
    for (const g of groups) expect(cleanRequest(g)).toHaveLength(g.length);
  });
});

describe("revisiones", () => {
  test("rechaza solicitudes raras o enormes", () => {
    for (const bad of [null, [], [ask({ text: "" })], [ask({ from: "xx" })], [ask({ to: ["es"] })], [ask(), ask()], [ask({ text: "a".repeat(TRANSLATE_LIMITS.text + 1) })]]) expect(cleanRequest(bad)).toBeNull();
  });
  test("de la respuesta solo queda lo que se pidió", () => {
    const asked = cleanRequest([ask()])!;
    expect(cleanTranslations([{ id: "a", lang: "en", text: " Hi " }, { id: "a", lang: "en", text: "otra" }, { id: "a", lang: "de", text: "x" }, { id: "b", lang: "en", text: "x" }, { id: "a", lang: "fr", text: "" }, null], asked)).toEqual([{ id: "a", lang: "en", text: "Hi" }]);
    expect(cleanTranslations("nada", asked)).toEqual([]);
  });
});

describe("permiso", () => {
  let tr: typeof import("@/lib/data/translate"), keys: typeof import("@/lib/data/keys");
  beforeEach(async () => { freshData(); claude.translateTexts.mockReset(); tr = await import("@/lib/data/translate"); keys = await import("@/lib/data/keys"); });
  test("solo Super admin, aunque otro nivel edite la web y tenga llave", async () => {
    as("admin"); await keys.saveOwnKey("llave-inventada-para-prueba-4321");
    await expect(tr.translateWeb([ask()])).rejects.toThrow("Sin permiso");
    expect(claude.translateTexts).not.toHaveBeenCalled();
  });
  test("sin llave avisa y no pide nada; con llave regresa los textos con su identificador", async () => {
    as("super");
    expect(await tr.translateWeb([ask()])).toEqual({ ok: false, reason: "no_key" });
    expect(claude.translateTexts).not.toHaveBeenCalled();
    await keys.saveOwnKey("llave-inventada-para-prueba-4321");
    claude.translateTexts.mockResolvedValue({ ok: true, texts: [{ id: "t1", lang: "en", text: "Hi" }] });
    expect(await tr.translateWeb([ask({ id: "blocks.hero.texts.title" })])).toEqual({ ok: true, done: [{ id: "blocks.hero.texts.title", lang: "en", text: "Hi" }] });
    claude.translateTexts.mockResolvedValue({ ok: false, reason: "busy" });
    expect(await tr.translateWeb([ask()])).toEqual({ ok: false, reason: "busy" });
  });
});
