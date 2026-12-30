import { beforeEach, describe, expect, test, vi } from "vitest";
import { as, freshData } from "./setup";
import { mocks } from "./mocks";

vi.mock("next/headers", () => mocks.headers);
vi.mock("next/cache", () => mocks.cache);
vi.mock("next/navigation", () => mocks.navigation);
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));

let r: typeof import("@/lib/data/records"), docs: typeof import("@/lib/data/docs"), m: typeof import("@/lib/data/metrics"), s: typeof import("@/lib/data/monitoring");
beforeEach(async () => { freshData(); r = await import("@/lib/data/records"); docs = await import("@/lib/data/docs"); m = await import("@/lib/data/metrics"); s = await import("@/lib/data/monitoring"); });

describe("listas desplegables", () => {
  test("el + agrega una opción y no la repite", async () => {
    const made = await r.addOption("linkCategories", "  Legal ");
    expect(made).toMatchObject({ ok: true, label: "Legal" });
    expect(await r.addOption("linkCategories", "legal")).toEqual(made);
    if (!made.ok) return;
    expect(await r.saveRecord("link", null, { title: "Contrato", url: "https://example.com", categoryId: made.value, tags: ["Firma", "firma", " notaría "] })).toMatchObject({ ok: true });
    const { links, categories } = await docs.listLinks();
    expect(categories.find((c) => c.id === made.value)?.name).toEqual({ es: "Legal", en: "Legal" });
    expect(links.find((l) => l.title === "Contrato")?.tags).toEqual(["Firma", "notaría"]);
    expect(await r.deleteRecord("link_category", made.value)).toEqual({ ok: false, reason: "in_use" });
  });
  test("cada lista funciona desde su menú", async () => {
    for (const key of ["linkCategories", "categories", "contactStatuses", "types", "genres", "themes", "dresscodes", "talents"] as const) {
      const made = await r.addOption(key, "Opción nueva");
      expect(made.ok, key).toBe(true);
      if (made.ok) expect((await r.getChoices("es"))[key].map((c) => c.value), key).toContain(made.value);
    }
  });
  test("sin permiso no se agrega ni se administra", async () => {
    as("reader");
    await expect(r.addOption("linkCategories", "X")).rejects.toThrow("Sin permiso");
    await expect(r.getLists()).rejects.toThrow("Sin permiso");
    as("dj");
    await expect(r.addOption("categories", "X")).rejects.toThrow("Sin permiso");
    as("admin");
    expect((await r.getLists()).uses["lc-ops"]).toBe(2);
  });
  test("dar permiso de listas alcanza para administrarlas", async () => {
    await (await import("@/lib/data/settings")).saveUser("u-reader", { overrides: { sections: { lists: { actions: ["view", "create", "edit"] } } } });
    as("reader");
    expect(await r.saveRecord("contact_status", "cs-pending", { nameEs: "En espera", nameEn: "On hold", tone: "arena" })).toMatchObject({ ok: true });
    await expect(r.deleteRecord("contact_status", "cs-inactive")).rejects.toThrow("Sin permiso");
  });
});

describe("minutas y calendario", () => {
  test("se enlaza a una reunión o va sola", async () => {
    const { events, me } = await docs.listMinutes();
    const base = { title: "Junta", date: events[0].date, startTime: "10:00", attendeeIds: [me] };
    const linked = await r.saveRecord("minute", null, { ...base, calendarEventId: events[0].id });
    expect(linked).toMatchObject({ ok: true });
    expect(await r.saveRecord("minute", null, base)).toMatchObject({ ok: true });
    expect(await r.saveRecord("minute", null, { ...base, calendarEventId: "inventada" })).toMatchObject({ ok: false, errors: ["calendarEventId"] });
    const id = "id" in linked ? linked.id! : "";
    expect((await docs.getMinute(id))?.minute.calendarEventId).toBe(events[0].id);
    as("admin");
    expect(await docs.getMinute(id)).toBeNull();
  });
  test("el registro de cambios no dice de qué trata una minuta", async () => {
    await r.saveRecord("minute", null, { title: "Tema privado", date: "2027-01-10", startTime: "10:00" });
    const { audit } = await s.getMonitoring();
    expect(audit[0]).toMatchObject({ action: "minute_saved" });
    expect(JSON.stringify(audit)).not.toContain("Tema privado");
  });
});

describe("operación", () => {
  test("las promociones manuales conviven con las de Cloudbeds", async () => {
    const promo = { name: "Prueba", discount: 15, minNights: 2, validFrom: "2027-03-01", validTo: "2027-03-10", active: true };
    expect(await r.saveRecord("promotion", null, promo)).toMatchObject({ ok: true });
    expect(await r.saveRecord("promotion", null, { ...promo, discount: 120 })).toMatchObject({ errors: ["discount"] });
    expect(await r.saveRecord("promotion", null, { ...promo, validTo: "2027-02-01" })).toMatchObject({ errors: ["validTo"] });
    const all = await m.getPromotions();
    expect(all.manual.map((p) => p.name)).toContain("Prueba");
    expect(await r.saveRecord("promotion", all.promotions[0].id, promo)).toEqual({ ok: false, reason: "gone" });
    as("reader");
    await expect(r.saveRecord("promotion", null, promo)).rejects.toThrow("Sin permiso");
  });
  test("cuartos libres por periodo", async () => {
    const today = await m.getRooms();
    expect([today.period, today.days.length]).toEqual(["today", 1]);
    expect((await m.getRooms({ r: "month" })).days).toHaveLength(30);
    expect((await m.getRooms({ r: "custom", from: "2099-01-01", to: "2099-01-03" })).days).toEqual(["2099-01-01", "2099-01-02", "2099-01-03"]);
    expect((await m.getRooms({ r: "custom", from: "2099-01-05", to: "2099-01-01" })).period).toBe("today");
    expect((await m.getRooms({ r: "custom", from: "2099-01-01", to: "2199-01-01" })).days).toHaveLength(92);
    for (const room of today.rooms) expect(room.free[0]).toBeLessThanOrEqual(room.units);
  });
});
