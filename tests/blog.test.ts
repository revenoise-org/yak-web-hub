import { beforeEach, describe, expect, test, vi } from "vitest";
import type { WebBlock, WebItem } from "@/lib/data/types";
import { findPost, formatRich, postPath, postsOf, readRich } from "@/lib/web/posts";
import { webStrings } from "@/lib/i18n/web";
import { WEB_LANGS } from "@/lib/web/langs";
import { webTexts } from "@/lib/web/words";
import { as, freshData } from "./setup";
import { mocks } from "./mocks";

vi.mock("next/headers", () => mocks.headers);
vi.mock("next/cache", () => mocks.cache);
vi.mock("next/navigation", () => mocks.navigation);
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));

const post = (id: string, name: string, plain: Record<string, string> = {}, visible = true): WebItem => ({ id, visible, texts: { name: { values: { es: name } } }, plain });

describe("texto con formato", () => {
  test("lee subtítulos, listas, negritas y enlaces, y nunca un enlace peligroso", () => {
    expect(readRich("## Hola\nUno **dos**\n\n- a\n- [b](https://x.test)\n\n[c](javascript:alert(1)) <b>no</b>")).toEqual([
      { type: "h", parts: [{ text: "Hola" }] }, { type: "p", parts: [{ text: "Uno " }, { text: "dos", bold: true }] },
      { type: "ul", items: [[{ text: "a" }], [{ text: "b", href: "https://x.test" }]] }, expect.objectContaining({ type: "p" })]);
    expect(JSON.stringify(readRich("[c](javascript:alert(1))"))).not.toContain("href");
  });
  test("los botones ponen y quitan el formato", () => {
    expect(formatRich("uno dos", 4, 7, "bold", "x").text).toBe("uno **dos**");
    const link = formatRich("uno", 0, 3, "link", "x");
    expect(link.text.slice(link.from, link.to)).toBe("https://");
    const list = formatRich("a\nb", 0, 3, "list", "x");
    expect(list.text).toBe("- a\n- b");
    expect(formatRich(list.text, list.from, list.to, "list", "x").text).toBe("a\nb");
    expect(formatRich("", 0, 0, "h", "Subtítulo").text).toBe("## Subtítulo");
  });
});

describe("blog y reglamento", () => {
  beforeEach(() => freshData());
  const load = async () => ({ e: await import("@/lib/data/editor"), web: await import("@/lib/data/web") });
  const save = async (items: WebItem[]) => {
    const { e } = await load(), { state } = (await e.getEditorPage("blog"))!, list = structuredClone(state.page.blocks.find((b) => b.id === "list")!) as WebBlock;
    return e.saveBlockData("blog", state.rev, { ...list, items });
  };
  test("sin entradas no sale en el menú; con una sí, y la dirección no cambia con el título", async () => {
    const { web } = await load();
    expect((await web.getPublicContent("home")).frame?.items?.some((i) => i.id === "blog")).toBe(false);
    const done = await save([post("p1", "Qué hacer en la Laguna", { date: "2026-01-02" }), post("p2", "Qué hacer en la Laguna", { date: "2026-02-02" }), post("p3", "Borrador", { date: "2026-03-02" }, false), post("p4", "Futura", { date: "2999-01-01" })]);
    expect(done.ok).toBe(true);
    const content = await web.getPublicContent("blog"), list = postsOf(content, "2026-06-01");
    expect(list.map(postPath)).toEqual(["blog/que-hacer-en-la-laguna-p2", "blog/que-hacer-en-la-laguna"]);
    expect(findPost(list, "blog/futura")).toBeUndefined();
    expect(content.frame?.items?.some((i) => i.id === "blog")).toBe(true);
    await save([post("p1", "Otro título", { date: "2026-01-02", slug: "que-hacer-en-la-laguna" })]);
    expect(postsOf(await web.getPublicContent("blog")).map(postPath)).toEqual(["blog/que-hacer-en-la-laguna"]);
    expect(await save([post("p1", "X", { date: "ayer" })])).toMatchObject({ ok: false, fields: ["list.p1.date"] });
  });
  test("el reglamento y las cancelaciones están en los 7 idiomas y se pueden cambiar", async () => {
    const { web } = await load(), rules = (await web.getPublicContent("rules")).page!.blocks.find((b) => b.type === "legal")!;
    for (const l of WEB_LANGS) { expect(rules.items!.every((i) => i.texts.title.values[l] && i.texts.text.values[l]), l).toBe(true); expect(webStrings[l].flow.cancelText, l).toBeTruthy(); }
    expect(webTexts("es", { texts: { cancelText: { values: { es: "Otra regla" } } } } as unknown as WebBlock).flow.cancelText).toBe("Otra regla");
  });
  test("el brillo empieza apagado y se enciende desde el Hub", async () => {
    const { e, web } = await load(), { state } = (await e.getEditorPage("site"))!, look = state.page.blocks.find((b) => b.type === "site_look")!;
    expect((await web.getPublicContent("home")).glow).toBe(false);
    expect((await e.saveBlockData("site", state.rev, { ...look, off: undefined })).ok).toBe(true);
    expect((await web.getPublicContent("home")).glow).toBe(true);
  });
});

describe("varios a la vez", () => {
  beforeEach(() => freshData());
  const load = async () => ({ r: await import("@/lib/data/records"), a: await import("@/lib/data/agenda"), s: await import("@/lib/data/store") });
  test("borra los que puede, conserva los que se usan y dice cuáles", async () => {
    const { r, s } = await load(), used = (await s.store.read("slots")).find((x) => x.kind === "activity")!.catalogId;
    const made = await r.saveRecord("activity", null, { name: { values: { es: "Prueba" } }, startTime: "10:00", endTime: "11:00", guestPrice: 0, externalPrice: 0 });
    const id = "id" in made ? made.id! : "";
    expect(await r.deleteRecords("activity", [used, id, "no-existe"])).toEqual({ removed: [id], kept: [used] });
    expect((await s.store.read("activities")).some((x) => x.id === used)).toBe(true);
  });
  test("cambia un dato permitido en varios y rechaza los demás", async () => {
    const { r, s } = await load(), ids = (await s.store.read("promos")).map((p) => p.id);
    expect(await r.changeRecords("promo", ids, "active", false)).toEqual({ ok: true, changed: ids.length });
    expect((await s.store.read("promos")).every((p) => p.active === false)).toBe(true);
    await expect(r.changeRecords("promo", ids, "name", "x")).rejects.toThrow("Dato desconocido");
    expect(await r.changeRecords("link", ["x"], "categoryId", "inventada")).toEqual({ ok: false });
  });
  test("en la semana, quien solo lleva la noche no toca las actividades", async () => {
    const { r, a, s } = await load(), slots = await s.store.read("slots"), day = slots.find((x) => x.kind === "activity")!, night = slots.find((x) => x.kind === "night")!;
    as("dj");
    expect(await a.setSlotsStatus([day.id, night.id], "cancelled")).toBe(1);
    const after = await s.store.read("slots");
    expect([day, night].map((x) => after.find((y) => y.id === x.id)!.status)).toEqual([day.status, "cancelled"]);
    await expect(a.setSlotsStatus([night.id], "rara")).rejects.toThrow();
    as("reader");
    await expect(r.deleteRecords("activity", ["x"])).rejects.toThrow("Sin permiso");
    await expect(r.changeRecords("promo", ["x"], "active", true)).rejects.toThrow("Sin permiso");
  });
});
