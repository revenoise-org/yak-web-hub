import { describe, expect, test } from "vitest";
import { media as seedMedia } from "@/client/content/media";
import { levels } from "@/data/seed/levels";
import { users } from "@/data/seed/users";
import { seedPages } from "@/client/content/pages";
import type { Localized, MediaFile, WebPage, WebRecord } from "@/lib/data/types";
import { detectFile } from "@/lib/files";
import { usersWho } from "@/lib/hub/recipients";
import { confirmText, editText, pendingByLang, safeUrl, sanitizePage } from "@/lib/web/edit";
import { publicPage, withNewBlocks } from "@/lib/web/content";
import { discardDraft, MAX_VERSIONS, publishDraft, restoreVersion, saveDraft } from "@/lib/web/record";
import { WEB_LANGS } from "@/lib/web/langs";

const page = (slug: string) => structuredClone(seedPages.find((p) => p.slug === slug)!);
const image: MediaFile = { id: "m1", url: "/media/m1.webp", name: "a", kind: "image", width: 10, height: 10, createdAt: "" };
const video: MediaFile = { ...image, id: "v1", kind: "video" };

describe("traducciones pendientes", () => {
  const base: Localized = { values: { es: "Hola", en: "Hi", fr: "Salut", de: "Hallo", nl: "Hoi", pt: "Oi", it: "Ciao" } };
  const others = WEB_LANGS.filter((l) => l !== "es");
  test("cambiar un idioma deja pendientes los demás y conserva su texto", () => {
    const next = editText(base, base, "es", "Buenas");
    expect(next.pending).toEqual(others);
    expect(next.values.fr).toBe("Salut");
  });
  test("volver al texto original quita los pendientes", () => {
    expect(editText(base, editText(base, base, "es", "X"), "es", "Hola").pending).toBeUndefined();
  });
  test("traducir un pendiente solo quita ese", () => {
    const saved = editText(base, base, "es", "Buenas");
    expect(editText(saved, saved, "fr", "Bonjour").pending).toEqual(others.filter((l) => l !== "fr"));
  });
  test("editar dos idiomas a la vez no marca ninguno de los dos", () => {
    const next = editText(base, editText(base, base, "es", "Buenas"), "en", "Hey");
    expect(next.pending).toEqual(others.filter((l) => l !== "en"));
  });
  test("dar por buena una traducción la quita, y seguir escribiendo no la regresa", () => {
    const ok = confirmText(editText(base, base, "es", "Buenas"), "fr");
    expect(ok.pending).not.toContain("fr");
    expect(editText(base, ok, "es", "Buenas tardes").pending).not.toContain("fr");
  });
  test("cuenta pendientes por idioma en toda la página", () => {
    const p = page("home");
    const hero = p.blocks[0];
    hero.texts.title = editText(hero.texts.title, hero.texts.title, "es", "Otro");
    expect(pendingByLang(p)).toEqual({ en: 1, fr: 1, de: 1, nl: 1, pt: 1, it: 1 });
  });
});

describe("limpieza de lo que manda el editor", () => {
  const clean = (base: WebPage, input: unknown) => sanitizePage(base, input, [image, video, ...seedMedia]);
  test("todas las páginas iniciales pasan sin cambios", () => {
    for (const p of seedPages) expect(clean(p, structuredClone(p)), p.slug).toEqual({ page: p, errors: [] });
  });
  test("no deja quitar, agregar ni duplicar bloques", () => {
    const p = page("home");
    const input = { ...p, blocks: [p.blocks[2], p.blocks[2], { ...p.blocks[1], id: "nuevo" }] };
    expect(clean(p, input).page!.blocks.map((b) => b.id).sort()).toEqual(p.blocks.map((b) => b.id).sort());
  });
  test("respeta el orden nuevo, con la portada siempre primero", () => {
    const p = page("home");
    const ids = clean(p, { ...p, blocks: [...p.blocks].reverse() }).page!.blocks.map((b) => b.id);
    expect(ids).toEqual(["hero", ...p.blocks.slice(1).map((b) => b.id).reverse()]);
  });
  test("ignora campos desconocidos y no deja cambiar el tipo", () => {
    const p = page("home");
    const input = structuredClone(p) as unknown as { blocks: Record<string, unknown>[] };
    Object.assign(input.blocks[0], { type: "legal", extra: 1 });
    expect(clean(p, input).page).toEqual(p);
  });
  test("rechaza enlaces peligrosos y señala el campo", () => {
    const p = page("site");
    p.blocks[0].links.instagram = "javascript:alert(1)";
    expect(clean(page("site"), p).errors).toEqual(["links.instagram"]);
    expect(["https://a.co", "/es", "mailto:a@b.co", "tel:+52", ""].map(safeUrl)).toEqual([true, true, true, true, true]);
    expect(["//mal.co", "data:text/html,x", "hola", "/\\mal.co"].map(safeUrl)).toEqual([false, false, false, false]);
  });
  test("la foto debe existir y ser del tipo correcto", () => {
    const p = page("home");
    p.blocks[0].media = { image: "m1", video: "v1" };
    expect(clean(page("home"), p).page!.blocks[0].media).toEqual({ image: "m1", video: "v1" });
    p.blocks[0].media = { image: "v1", video: "no-existe" };
    expect(clean(page("home"), p).page!.blocks[0].media).toEqual({});
  });
  test("valida precio, días y hora de cada ficha", () => {
    const p = page("activities");
    const items = p.blocks[2].items!;
    Object.assign(items[0], { price: -5, days: [1, 1, 9, 3], time: "99:00" });
    const r = clean(page("activities"), p);
    expect(r.errors).toEqual(["list.talent.price", "list.talent.time"]);
    items[0].price = 0; items[0].time = "21:15";
    expect(clean(page("activities"), p).page!.blocks[2].items![0]).toMatchObject({ price: 0, days: [1, 3], time: "21:15" });
  });
  test("se pueden agregar y quitar fichas", () => {
    const p = page("activities");
    p.blocks[2].items = [{ id: "nueva", visible: true, texts: { name: { values: { es: "Fogata" } } }, plain: {} }, p.blocks[2].items![0]];
    const items = clean(page("activities"), p).page!.blocks[2].items!;
    expect(items.map((i) => i.id)).toEqual(["nueva", "talent"]);
    expect(items[0].texts).toEqual({ name: { values: { es: "Fogata" } }, text: { values: {} } });
  });
  test("una reseña solo se publica con texto, autor y fuente reales", () => {
    const p = page("home");
    const reviews = p.blocks.find((b) => b.type === "reviews")!;
    reviews.items![0] = { ...reviews.items![0], example: false };
    reviews.items![1].plain = { quote: "Bonito lugar", author: "Ana", source: "", url: "" };
    reviews.items![2].plain = { quote: "Bonito lugar", author: "Ana", source: "Google", url: "" };
    const out = clean(page("home"), p).page!;
    expect(publicPage(out).blocks.find((b) => b.type === "reviews")!.items).toHaveLength(1);
  });
  test("algo que no es una página se rechaza", () => {
    for (const bad of [null, "x", {}, { blocks: 3 }]) expect(clean(page("home"), bad).errors.length).toBeGreaterThan(0);
  });
});

describe("borrador, publicar y versiones", () => {
  const start = (): WebRecord => ({ slug: "home", rev: 0, published: page("home"), versions: [] });
  const changed = (text: string) => { const p = page("home"); p.blocks[0].texts.title.values.es = text; return p; };
  const title = (p?: WebPage) => p?.blocks[0].texts.title.values.es;
  const by = { by: "u-super", at: "2026-12-29T10:00:00Z" };

  test("el borrador no toca lo publicado", () => {
    const r = saveDraft(start(), 0, changed("Nuevo"), by)!;
    expect([title(r.draft), title(r.published), r.rev]).toEqual(["Nuevo", title(page("home")), 1]);
  });
  test("publicar guarda la versión anterior y se puede volver a ella", () => {
    let r = publishDraft(saveDraft(start(), 0, changed("Nuevo"), by)!, 1, by)!;
    expect([title(r.published), r.draft, title(r.versions[0].page)]).toEqual(["Nuevo", undefined, title(page("home"))]);
    r = restoreVersion(r, 2, r.versions[0].id, page("home"), by)!;
    expect([title(r.published), title(r.draft)]).toEqual(["Nuevo", title(page("home"))]);
  });
  test("se puede volver al contenido inicial y descartar el borrador", () => {
    const r = saveDraft(start(), 0, changed("Nuevo"), by)!;
    expect(title(restoreVersion(r, 1, "initial", page("home"), by)!.draft)).toBe(title(page("home")));
    expect(discardDraft(r, 1)!.draft).toBeUndefined();
  });
  test("si alguien más guardó antes, no se pisa", () => {
    const r = saveDraft(start(), 0, changed("A"), by)!;
    expect(saveDraft(r, 0, changed("B"), by)).toBeNull();
    expect(publishDraft(r, 0, by)).toBeNull();
    expect(restoreVersion(r, 1, "no-existe", page("home"), by)).toBeNull();
  });
  test("conserva un máximo de versiones", () => {
    let r = start();
    for (let i = 0; i < MAX_VERSIONS + 5; i++) r = publishDraft(saveDraft(r, r.rev, changed(`v${i}`), by)!, r.rev + 1, by)!;
    expect(r.versions).toHaveLength(MAX_VERSIONS);
    expect(title(r.versions[0].page)).toBe(`v${MAX_VERSIONS + 3}`);
  });
});

test("reconoce archivos por su contenido, no por su nombre", () => {
  const b = (...parts: (string | number[])[]) => Buffer.concat(parts.map((p) => Buffer.from(p as string, "latin1")));
  expect(detectFile(b([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
  expect(detectFile(b([0x89], "PNG\r\n", [0x1a, 0x0a]))).toBe("image/png");
  expect(detectFile(b("RIFF", [0, 0, 0, 0], "WEBP"))).toBe("image/webp");
  expect(detectFile(b("%PDF-1.7"))).toBe("application/pdf");
  expect(detectFile(b([0, 0, 0, 24], "ftypmp42"))).toBe("video/mp4");
  expect(detectFile(b([0x1a, 0x45, 0xdf, 0xa3]))).toBe("video/webm");
  for (const bad of [b([0, 0, 0, 24], "ftypheic"), b("<svg xmlns"), b("<html>"), b("")]) expect(detectFile(bad)).toBeNull();
});

test("los avisos llegan solo a quien puede actuar", () => {
  expect(usersWho(users, levels, "requests", "edit")).toEqual(["u-super", "u-admin"]);
  expect(usersWho(users, levels, "table_reservations", "edit")).toEqual(["u-super", "u-admin", "u-staff", "u-exception"]);
  expect(usersWho(users.map((u) => ({ ...u, active: u.id !== "u-super" })), levels, "web_editor", "edit")).toEqual([]);
});

test("una página guardada antes recibe los bloques nuevos en su lugar, sin tocar lo editado", () => {
  const initial = page("activities");
  const old = { ...initial, blocks: initial.blocks.filter((b) => b.id !== "agenda").map((b) => ({ ...b, visible: false })) };
  const out = withNewBlocks(old, initial);
  expect(out.blocks.map((b) => [b.id, b.visible])).toEqual([["title", false], ["agenda", true], ["list", false]]);
  expect(withNewBlocks(initial, initial)).toBe(initial);
});

describe("habitaciones y experiencias", () => {
  const image = (id: string) => ({ id, name: id, kind: "image" as const, url: `/x/${id}`, width: 1, height: 1, createdAt: "" });
  const item = (slug: string, change: object) => {
    const base = seedPages.find((p) => p.slug === slug)!, input = structuredClone(base), list = input.blocks.find((b) => b.items)!;
    Object.assign(list.items![0], change);
    const out = sanitizePage(base, input, [image("a"), image("b")]);
    return { errors: out.errors, item: out.page?.blocks.find((b) => b.items)?.items?.[0] };
  };
  test("la galería solo guarda fotos que existen, sin repetir la principal", () => {
    const { item: room } = item("rooms", { mediaId: "a", mediaIds: ["a", "b", "b", "nada", 3], features: ["ac", "alberca"], roomKind: "otro" });
    expect(room).toMatchObject({ mediaId: "a", mediaIds: ["b"], features: ["ac"], roomKind: "private" });
  });
  test("el enlace del botón debe ser seguro", () => {
    expect(item("experiences", { plain: { link: "https://example.com/tour" } }).item?.plain.link).toBe("https://example.com/tour");
    expect(item("experiences", { plain: { link: "javascript:alert(1)" } }).errors).toEqual(["list.sunrise.link"]);
  });
});
