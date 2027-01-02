import { beforeEach, describe, expect, test, vi } from "vitest";
import { as, freshData } from "./setup";
import { mocks } from "./mocks";

vi.mock("next/headers", () => mocks.headers);
vi.mock("next/cache", () => mocks.cache);
vi.mock("next/navigation", () => mocks.navigation);
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));

let records: typeof import("@/lib/data/records"), docs: typeof import("@/lib/data/docs"), wall: typeof import("@/lib/data/wall"), web: typeof import("@/lib/data/hub-web");
beforeEach(async () => {
  freshData();
  records = await import("@/lib/data/records"); docs = await import("@/lib/data/docs"); wall = await import("@/lib/data/wall"); web = await import("@/lib/data/hub-web");
});

describe("minutas", () => {
  const minute = { title: "Junta", date: "2027-01-05", startTime: "10:00", attendeeIds: ["u-staff"], topics: "Uno\n\n Dos ", notes: "", agreements: "Comprar hielo" };
  test("solo las ven sus asistentes, ni siquiera Super admin", async () => {
    as("staff");
    expect(await records.saveRecord("minute", null, minute)).toMatchObject({ ok: true });
    const mine = (await docs.listMinutes()).minutes.find((m) => m.title === "Junta")!;
    expect(mine.topics).toEqual(["Uno", "Dos"]);
    as("super");
    expect((await docs.listMinutes()).minutes.some((m) => m.id === mine.id)).toBe(false);
    expect(await records.saveRecord("minute", mine.id, minute)).toEqual({ ok: false, reason: "gone" });
    expect(await records.deleteRecord("minute", mine.id)).toEqual({ ok: false, reason: "gone" });
  });
  test("quien la escribe siempre queda como asistente, y los nuevos reciben aviso", async () => {
    as("admin");
    await records.saveRecord("minute", null, minute);
    const mine = (await docs.listMinutes()).minutes.find((m) => m.title === "Junta")!;
    expect(mine.attendeeIds.toSorted()).toEqual(["u-admin", "u-staff"]);
    as("staff");
    const before = (await web.myNotifications()).filter((n) => n.path.includes(mine.id));
    expect(before).toHaveLength(1);
    as("admin");
    await records.saveRecord("minute", mine.id, { ...minute, title: "Junta 2" });
    as("staff");
    expect((await web.myNotifications()).filter((n) => n.path.includes(mine.id))).toHaveLength(1);
  });
  test("sin permiso no se abren, ni acepta asistentes inventados o sin acceso", async () => {
    expect(await records.saveRecord("minute", null, { ...minute, attendeeIds: ["nadie"] })).toMatchObject({ ok: false, errors: ["attendeeIds"] });
    expect(await records.saveRecord("minute", null, { ...minute, attendeeIds: ["u-volunteer"] })).toMatchObject({ ok: false, errors: ["attendeeIds"] });
    as("volunteer");
    await expect(docs.listMinutes()).rejects.toThrow("Sin permiso");
  });
});

describe("links y logos", () => {
  test("solo enlaces seguros, y solo los cambia quien puede", async () => {
    expect(await records.saveRecord("link", null, { categoryId: "lc-web", title: "X", url: "javascript:alert(1)" })).toMatchObject({ errors: ["url"] });
    expect(await records.saveRecord("link", null, { categoryId: "lc-web", title: "X", url: "https://example.com" })).toMatchObject({ ok: true });
    as("staff");
    await expect(records.saveRecord("link", null, { categoryId: "lc-web", title: "b", url: "https://example.com" })).rejects.toThrow("Sin permiso");
    expect((await docs.listLinks()).links.some((l) => l.title === "X")).toBe(true);
  });
  test("las plantillas de mensajes conservan sus renglones, y solo las cambia quien puede con Links", async () => {
    const message = "¡Hola!\n\nEscríbenos aquí: example.com/hola";
    expect(await records.saveRecord("message", null, { title: "Saludo", message: " " })).toMatchObject({ errors: ["message"] });
    expect(await records.saveRecord("message", null, { title: "Saludo", message })).toMatchObject({ ok: true });
    as("volunteer");
    const { messages, can } = await docs.listMessages(), mine = messages.find((m) => m.title === "Saludo")!;
    expect(mine.message).toBe(message);
    expect(can).toEqual({ create: false, edit: false, delete: false });
    await expect(records.saveRecord("message", mine.id, { title: "b", message })).rejects.toThrow("Sin permiso");
    await expect(records.deleteRecords("message", [mine.id])).rejects.toThrow("Sin permiso");
    as("super");
    expect(await records.deleteRecords("message", [mine.id])).toMatchObject({ removed: [mine.id] });
  });
  test("un logo se sube, se descarga y se borra; otros tipos no entran", async () => {
    const png = new File([Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), Buffer.alloc(20)])], "logo.png");
    expect(await docs.addLogo("Logo morado", new File(["<svg onload=alert(1)>"], "x.svg"))).toBe(false);
    expect(await docs.addLogo("Logo morado", png)).toBe(true);
    const [logo] = (await docs.getBranding()).logos;
    as("volunteer");
    expect((await docs.getFile(logo.id))?.info.type).toBe("image/png");
    await expect(docs.addLogo("X", png)).rejects.toThrow("Sin permiso");
    await expect(docs.deleteLogo(logo.id)).rejects.toThrow("Sin permiso");
    as("super");
    await docs.deleteLogo(logo.id);
    expect(await docs.getFile(logo.id)).toBeNull();
  });
});

describe("Wall", () => {
  test("publicar, comentar y avisar a quien escribió", async () => {
    as("volunteer");
    await wall.publish("Hola equipo");
    const [post] = (await wall.getWall()).posts;
    expect(post).toMatchObject({ text: "Hola equipo", canDelete: true });
    as("staff");
    await wall.commentPost(post.id, "Hola Sam");
    expect((await wall.getWall()).posts[0]).toMatchObject({ canDelete: false, comments: [{ text: "Hola Sam", canDelete: true }] });
    as("volunteer");
    expect((await web.myNotifications())[0].text.es).toContain("Camila");
  });
  test("cada quien borra lo suyo; Super admin, todo; al borrar se van sus comentarios", async () => {
    as("volunteer"); await wall.publish("Mío");
    const [post] = (await wall.getWall()).posts;
    as("staff"); await wall.commentPost(post.id, "Comentario");
    await expect(wall.removeFromWall("post", post.id)).rejects.toThrow("Sin permiso");
    as("super"); await wall.removeFromWall("post", post.id);
    expect(JSON.stringify(await wall.getWall())).not.toMatch(/Mío|"Comentario"/);
  });
  test("solo lectura no publica y un texto vacío no se guarda", async () => {
    await expect(wall.publish("   ")).rejects.toThrow();
    as("reader");
    await expect(wall.publish("Hola")).rejects.toThrow("Sin permiso");
    expect((await wall.getWall()).canPost).toBe(false);
  });
});

describe("favoritos del menú", () => {
  test("cada persona guarda los suyos, sin repetir, y solo de pantallas que puede abrir", async () => {
    const { requireViewer, saveFavorite } = await import("@/lib/data");
    await saveFavorite("links", true);
    await saveFavorite("links", true);
    await saveFavorite("no_existe", true);
    expect((await requireViewer()).preference.favorites).toEqual(["links"]);
    as("volunteer");
    await saveFavorite("settings_users", true);
    expect((await requireViewer()).preference.favorites ?? []).toEqual([]);
    as("super");
    await saveFavorite("links", false);
    expect((await requireViewer()).preference.favorites).toEqual([]);
  });
});
