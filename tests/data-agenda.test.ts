import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, describe, expect, test, vi } from "vitest";

const session = vi.hoisted(() => ({ user: "u-super" }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (k: string) => (k === "yak_demo_user" ? { value: session.user } : undefined) }), headers: async () => new Headers({ host: "hub.localhost:3000" }) }));
vi.mock("next/cache", () => ({ revalidatePath: () => {}, refresh: () => {} }));
vi.mock("next/navigation", () => ({ redirect: () => { throw new Error("redirect"); } }));
// `cache` de React guarda por solicitud; en pruebas cada llamada es nueva.
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));

let agenda: typeof import("@/lib/data/agenda"), records: typeof import("@/lib/data/records");
const as = (id: string) => { session.user = `u-${id}`; };
beforeEach(async () => {
  process.env.YAK_DATA_DIR = mkdtempSync(join(tmpdir(), "yak-"));
  vi.resetModules();
  agenda = await import("@/lib/data/agenda"); records = await import("@/lib/data/records");
  as("super");
});
const week = "2026-12-21";
const slot = { kind: "activity", catalogId: "yoga", date: "2026-12-22", startTime: "08:00", endTime: "09:00", guestPrice: 0, externalPrice: 100, status: "approved", talent: "inherit" };

describe("fichas de la semana", () => {
  test("se crean hasta 5 actividades por día y la sexta no entra", async () => {
    for (let i = 0; i < 3; i++) expect(await agenda.saveSlot(null, slot)).toEqual({ ok: true });
    expect(await agenda.saveSlot(null, slot)).toEqual({ ok: false, reason: "full" });
    expect((await agenda.getWeek(week)).slots.filter((s) => s.date === slot.date)).toHaveLength(5);
  });
  test("señala lo que falta sin guardar nada", async () => {
    expect(await agenda.saveSlot(null, { ...slot, catalogId: "no", startTime: "25:00", status: "x" })).toMatchObject({ ok: false, errors: ["catalogId", "startTime", "status"] });
  });
  test("quien coordina DJs solo ve y cambia la noche", async () => {
    as("dj");
    const view = await agenda.getWeek(week);
    expect(view.slots.every((s) => s.kind === "night")).toBe(true);
    expect(view.catalog.every((c) => c.kind === "night")).toBe(true);
    await expect(agenda.saveSlot(null, slot)).rejects.toThrow("Sin permiso");
    // Tampoco puede convertir una actividad en evento ni borrarla.
    expect(await agenda.saveSlot(`${week}-1-yoga`, { ...slot, kind: "night", catalogId: "party" })).toEqual({ ok: false, reason: "gone" });
    expect(await agenda.deleteSlot(`${week}-1-yoga`)).toEqual({ ok: false, reason: "gone" });
    await expect(agenda.publishWeek(week)).rejects.toThrow("Sin permiso");
    await expect(agenda.duplicateWeek(week, "2027-02-01", true)).rejects.toThrow("Sin permiso");
  });
  test("quien solo lee no guarda", async () => {
    as("reader");
    await expect(agenda.saveSlot(null, slot)).rejects.toThrow("Sin permiso");
    expect(JSON.stringify((await agenda.getWeek(week)).slots)).not.toContain("result");
  });
});

describe("semanas", () => {
  test("solo una queda en la web", async () => {
    await agenda.publishWeek("2027-01-04");
    expect((await agenda.getWeek(week)).weeks.filter((w) => w.active).map((w) => w.startsOn)).toEqual(["2027-01-04"]);
  });
  test("duplicar pide confirmar si hay contenido y no copia resultados", async () => {
    expect(await agenda.duplicateWeek(week, "2026-12-14", false)).toEqual({ ok: false, count: 12 });
    expect(await agenda.duplicateWeek(week, "2026-12-14", true)).toEqual({ ok: true });
    const copy = await agenda.getWeek("2026-12-14");
    expect(copy.slots).toHaveLength(12);
    expect(copy.slots.some((s) => s.result)).toBe(false);
    expect((await agenda.getWeek(week)).slots.some((s) => s.result)).toBe(true);
  });
});

describe("resultados", () => {
  test("no se guardan antes de que ocurra", async () => {
    await agenda.saveSlot(null, { ...slot, date: "2030-01-01" }, { guestPax: 5, externalPax: 5, revenue: 10 });
    expect((await agenda.getWeek("2029-12-31")).slots[0].result).toBeUndefined();
  });
  test("asistencia en números enteros", async () => {
    expect(await agenda.saveSlot(null, slot, { guestPax: 2.5, externalPax: 1, revenue: 10 })).toMatchObject({ ok: false, errors: ["guestPax"] });
  });
  test("objetivos: se copian a las semanas siguientes y se borran por semana", async () => {
    await agenda.saveGoals("2027-02-01", { pax: 50, byCatalogId: { yoga: { pax: 5 }, inventado: { pax: 1 } } }, 2);
    const range = { from: "2027-02-01", to: "2027-02-07" };
    const mine = (await agenda.getResults(range)).goals.filter((g) => g.weekId >= "w-2027-02");
    expect(mine.map((g) => [g.weekId, g.pax, Object.keys(g.byCatalogId)])).toEqual([["w-2027-02-01", 50, ["yoga"]], ["w-2027-02-08", 50, ["yoga"]], ["w-2027-02-15", 50, ["yoga"]]]);
    await agenda.deleteGoals("2027-02-08");
    expect((await agenda.getResults(range)).goals.some((g) => g.weekId === "w-2027-02-08")).toBe(false);
  });
});

describe("contactos", () => {
  const talent = { categoryId: "talent", firstName: "Lucía", lastName: "Nueva", stageName: "DJ Marea", hasPlayedAtYak: true };
  test("quien coordina DJs solo ve talento", async () => {
    as("dj");
    const { contacts, categories } = await records.listContacts();
    expect(new Set(contacts.map((c) => c.category.id))).toEqual(new Set(["talent"]));
    expect(categories.map((c) => c.id)).toEqual(["talent"]);
    await expect(records.getBank("c-hielo")).rejects.toThrow("Sin permiso");
  });
  test("lo que no se puede ver no viaja y no se pierde al guardar", async () => {
    as("activities");
    const row = (await records.listContacts()).contacts.find((c) => c.contact.id === "t-marea");
    expect(row?.contact.phone).toBeUndefined();
    expect(row?.hasBank).toBe(false);
    await expect(records.getBank("t-marea")).rejects.toThrow("Sin permiso");
    as("dj");
    await records.saveRecord("contact", "t-marea", talent).catch(() => {});
    as("super");
    expect(await records.getBank("t-marea")).toMatchObject({ clabe: "000000000000000011" });
  });
  test("la lista nunca trae cuentas, ni para Super admin", async () => {
    expect(JSON.stringify(await records.listContacts())).not.toContain("000000000000000011");
  });
  test("no se aceptan números de tarjeta", async () => {
    expect(await records.saveRecord("contact", null, { ...talent, notes: "4242 4242 4242 4242" })).toMatchObject({ ok: false, errors: ["notes"] });
  });
  test("lo que está en uso no se borra", async () => {
    expect(await records.deleteRecord("contact", "t-marea")).toEqual({ ok: false, reason: "in_use" });
    expect(await records.deleteRecord("activity", "yoga")).toEqual({ ok: false, reason: "in_use" });
    expect(await records.deleteRecord("category", "team")).toEqual({ ok: false, reason: "in_use" });
    expect(await records.deleteRecord("contact", "c-hielo")).toEqual({ ok: true });
    await expect(records.getBank("c-hielo")).rejects.toThrow("Sin permiso");
  });
});
