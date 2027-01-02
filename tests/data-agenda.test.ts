import { beforeEach, describe, expect, test, vi } from "vitest";
import { as, freshData } from "./setup";
import { mocks } from "./mocks";

vi.mock("next/headers", () => mocks.headers);
vi.mock("next/cache", () => mocks.cache);
vi.mock("next/navigation", () => mocks.navigation);
// `cache` de React guarda por solicitud; en pruebas cada llamada es nueva.
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));

let agenda: typeof import("@/lib/data/agenda"), records: typeof import("@/lib/data/records");
beforeEach(async () => {
  freshData();
  agenda = await import("@/lib/data/agenda"); records = await import("@/lib/data/records");
});
const week = "2026-12-21";
const slot = { kind: "activity", catalogId: "yoga", date: "2026-12-22", startTime: "08:00", endTime: "09:00", guestPrice: 0, externalPrice: 100, status: "approved", talent: "inherit" };

describe("repetir un evento", () => {
  const event = { typeId: "ty-party", name: "Noche Inventada", talentId: "t-marea", startTime: "21:00", endTime: "01:00", guestPrice: 0, externalPrice: 100 };
  const plan = { days: [3, 6], from: "2027-02-03", to: "2027-02-17", inWeek: true };
  const dates = ["2027-02-03", "2027-02-06", "2027-02-10", "2027-02-13", "2027-02-17"];
  test("crea uno por noche, lo agrega a su semana y repetirlo no lo duplica", async () => {
    expect(await agenda.repeatEvent(event, plan)).toEqual({ ok: true, created: 5, existing: 0, placed: 5, full: [] });
    const { getEvents } = await import("@/lib/data/catalogs");
    const made = (await getEvents()).events.filter((e) => e.name === event.name);
    expect(made.map((e) => e.date)).toEqual(dates);
    const view = await agenda.getWeek("2027-02-08");
    expect(view.slots.map((s) => [s.date, s.name.es, s.status, s.talentId, s.startTime])).toEqual([["2027-02-10", event.name, "scheduled", "t-marea", "21:00"], ["2027-02-13", event.name, "scheduled", "t-marea", "21:00"]]);
    // Cambiar una noche no toca las demás, y el menú de la semana solo trae los suyos.
    await records.saveField("event", made[0].id, "genreId", "g-house");
    expect((await getEvents()).events.filter((e) => e.name === event.name && e.genreId)).toHaveLength(1);
    expect(view.catalog.filter((c) => c.label.startsWith(event.name))).toHaveLength(2);
    expect(await agenda.repeatEvent(event, { ...plan, to: "2027-02-20" })).toMatchObject({ created: 1, existing: 5, placed: 1 });
  });
  test("una noche llena se avisa y las demás entran; sin marcarlo no toca la semana", async () => {
    for (let i = 0; i < 3; i++) await agenda.saveSlot(null, { ...slot, kind: "night", catalogId: "talent", date: dates[0] });
    expect(await agenda.repeatEvent(event, plan)).toMatchObject({ created: 5, placed: 4, full: [dates[0]] });
    expect(await agenda.repeatEvent({ ...event, name: "Otra" }, { ...plan, inWeek: false })).toMatchObject({ created: 5, placed: 0 });
  });
  test("revisa datos, fechas, límite y permisos", async () => {
    expect(await agenda.repeatEvent({ ...event, name: "" }, { ...plan, days: [] })).toEqual({ ok: false, errors: ["name", "repeat"] });
    expect(await agenda.repeatEvent(event, { ...plan, to: "2027-01-01" })).toMatchObject({ errors: ["repeat"] });
    expect(await agenda.repeatEvent(event, { ...plan, to: "2099-01-01" })).toMatchObject({ errors: ["repeat"] });
    as("dj");
    expect(await agenda.repeatEvent(event, plan)).toMatchObject({ ok: true, placed: 5 });
    as("staff");
    await expect(agenda.repeatEvent(event, plan)).rejects.toThrow("Sin permiso");
  });
});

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
  test("qué se muestra lo elige quien maneja la semana completa", async () => {
    await agenda.saveShownField("card", "price", true); await agenda.saveShownField("web", "endTime", false);
    expect((await agenda.getWeek(week)).shows).toEqual({ card: ["talent", "price", "attended", "status", "notes"], web: ["talent", "details", "description"] });
    await expect(agenda.saveShownField("web", "notes", true)).rejects.toThrow("Dato desconocido");
    for (const who of ["dj", "reader"]) { as(who); await expect(agenda.saveShownField("card", "price", false), who).rejects.toThrow("Sin permiso"); }
  });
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

describe("tablas editables", () => {
  let catalogs: typeof import("@/lib/data/catalogs");
  beforeEach(async () => { catalogs = await import("@/lib/data/catalogs"); });
  test("dos cambios seguidos en la misma fila se conservan", async () => {
    const before = (await catalogs.getEvents()).events.find((e) => e.id === "nye")!;
    await Promise.all([records.saveField("event", "nye", "guestPrice", 300), records.saveField("event", "nye", "startTime", "22:00")]);
    expect((await catalogs.getEvents()).events.find((e) => e.id === "nye")).toEqual({ ...before, guestPrice: 300, startTime: "22:00" });
  });
  test("un dato mal escrito no se guarda", async () => {
    expect(await records.saveField("event", "nye", "startTime", "25:00")).toEqual({ ok: false, errors: ["startTime"] });
    expect(await records.saveField("event", "nye", "talentId", "nadie")).toEqual({ ok: false, errors: ["talentId"] });
    expect(await records.saveField("event", "no-existe", "guestPrice", 1)).toEqual({ ok: false, reason: "gone" });
    await expect(records.saveField("event", "nye", "id", "otro")).rejects.toThrow("Dato desconocido");
  });
  test("pide el mismo permiso que la ficha, y los contactos no entran por aquí", async () => {
    await expect(records.saveField("contact", "t-marea", "phone", "1")).rejects.toThrow("Formulario desconocido");
    as("dj");
    expect(await records.saveField("event", "nye", "guestPrice", 10)).toMatchObject({ ok: true });
    await expect(records.saveField("activity", "yoga", "guestPrice", 10)).rejects.toThrow("Sin permiso");
    as("reader");
    await expect(records.saveField("event", "nye", "guestPrice", 10)).rejects.toThrow("Sin permiso");
  });
  test("el talento trae sus fechas, sin teléfono, correo ni banco", async () => {
    const { talents } = await catalogs.getEvents();
    expect(talents!.find((t) => t.id === "t-norte")!.dates).toContain("2026-12-31");
    for (const t of talents!) expect(Object.keys(t).filter((k) => ["phone", "email", "bank", "account", "clabe"].includes(k))).toEqual([]);
  });
});

describe("resultados por tipo de evento", () => {
  test("las noches y sus objetivos se juntan por tipo", async () => {
    const r = await agenda.getResults({ from: week, to: "2026-12-27" });
    expect(r.sessions.filter((s) => s.kind === "night").every((s) => s.groupId?.startsWith("ty-"))).toBe(true);
    expect(r.goal.byCatalogId["ty-party"]).toEqual({ pax: 60, revenue: 6000 });
    expect(r.goal.byCatalogId.party).toBeUndefined();
    await agenda.saveGoals("2027-02-01", { byCatalogId: { "ty-party": { guestPax: 10, externalPax: 4 } } });
    expect((await agenda.getResults({ from: "2027-02-01", to: "2027-02-07" })).goal.byCatalogId["ty-party"]).toEqual({ guestPax: 10, externalPax: 4 });
  });
  test("cuenta lo programado aunque falte su resultado", async () => {
    const r = await agenda.getResults({ from: week, to: "2026-12-27" });
    expect(r.planned).toBeGreaterThanOrEqual(r.sessions.length);
    expect(r.calendar.flatMap((d) => d.slots).filter((x) => x.pax !== undefined)).toHaveLength(r.sessions.length);
  });
});

describe("contactos", () => {
  const talent = { categoryId: "talent", firstName: "Lucía", lastName: "Nueva", stageName: "DJ Marea" };
  test("quien coordina DJs solo ve talento", async () => {
    as("dj");
    const { contacts, categories } = await records.listContacts("talent");
    expect(new Set(contacts.map((c) => c.category.id))).toEqual(new Set(["talent"]));
    expect(categories.map((c) => c.id)).toEqual(["talent"]);
    await expect(records.getBank("c-hielo")).rejects.toThrow("Sin permiso");
  });
  test("lo que no se puede ver no viaja y no se pierde al guardar", async () => {
    as("activities");
    const row = (await records.listContacts("talent")).contacts.find((c) => c.contact.id === "t-marea");
    expect(row?.contact.phone).toBeUndefined();
    expect(row?.hasBank).toBe(false);
    await expect(records.getBank("t-marea")).rejects.toThrow("Sin permiso");
    as("dj");
    await records.saveRecord("contact", "t-marea", talent).catch(() => {});
    as("super");
    expect(await records.getBank("t-marea")).toMatchObject({ clabe: "000000000000000011" });
  });
  test("Contactos no trae talento, y quien solo ve talento no recibe a nadie más", async () => {
    const team = await records.listContacts("team"), talents = await records.listContacts("talent");
    expect(team.contacts.length).toBeGreaterThan(0);
    expect(team.categories.some((c) => c.kind === "talent")).toBe(false);
    expect(team.contacts.some((c) => talents.contacts.some((x) => x.contact.id === c.contact.id))).toBe(false);
    as("dj");
    expect((await records.listContacts("team")).contacts).toEqual([]);
  });
  test("la lista nunca trae cuentas, ni para Super admin", async () => {
    expect(JSON.stringify([await records.listContacts("team"), await records.listContacts("talent")])).not.toContain("000000000000000011");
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
