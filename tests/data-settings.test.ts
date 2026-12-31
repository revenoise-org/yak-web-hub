import { existsSync, readdirSync } from "node:fs";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { as, freshData } from "./setup";
import { mocks } from "./mocks";

vi.mock("next/headers", () => mocks.headers);
vi.mock("next/cache", () => mocks.cache);
vi.mock("next/navigation", () => mocks.navigation);
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));

let k: typeof import("@/lib/data/keys"), mon: typeof import("@/lib/data/monitoring"), s: typeof import("@/lib/data/settings"), m: typeof import("@/lib/data/metrics"), wall: typeof import("@/lib/data/wall"), docs: typeof import("@/lib/data/docs");
beforeEach(async () => {
  freshData();
  k = await import("@/lib/data/keys"); mon = await import("@/lib/data/monitoring"); s = await import("@/lib/data/settings"); m = await import("@/lib/data/metrics"); wall = await import("@/lib/data/wall"); docs = await import("@/lib/data/docs");
});

describe("usuarios", () => {
  test("nadie fuera de Super admin entra a Settings", async () => {
    for (const id of ["admin", "staff", "reader"]) {
      as(id);
      for (const f of [() => s.listPeople(), () => s.saveUser("u-admin", { levelId: "super_admin" }), () => s.invite("a@example.com", "staff"), () => s.listLevels(), () => s.saveLevel("staff", {}), () => k.listKeys(), () => mon.getMonitoring(), () => s.restoreSamples()]) await expect(f()).rejects.toThrow("Sin permiso");
    }
  });
  test("siempre queda un Super admin activo que puede entrar a Settings", async () => {
    expect(await s.saveUser("u-super", { active: false })).toEqual({ ok: false, reason: "last_admin" });
    expect(await s.saveUser("u-super", { levelId: "staff" })).toEqual({ ok: false, reason: "last_admin" });
    expect(await s.saveUser("u-admin", { levelId: "super_admin" })).toEqual({ ok: true });
    expect(await s.saveUser("u-super", { active: false })).toEqual({ ok: true });
  });
  test("una excepción cambia lo que la persona puede hacer, y se puede quitar", async () => {
    await s.saveUser("u-reader", { overrides: { sections: { wall: { actions: ["create"] }, inventada: { actions: ["view"] } }, fields: { phone: "all", income: "talent" } } });
    const row = (await s.listPeople()).users.find((u) => u.id === "u-reader")!;
    // Crear incluye ver; lo desconocido o fuera de lugar se descarta.
    expect(row.overrides).toEqual({ sections: { wall: { actions: ["view", "create"] } }, fields: { phone: "all" } });
    as("reader"); await wall.publish("Ya puedo");
    as("super"); await s.saveUser("u-reader", { overrides: {} });
    as("reader"); await expect(wall.publish("Ya no")).rejects.toThrow("Sin permiso");
  });
  test("Settings no se puede dar por excepción ni por nivel", async () => {
    await s.saveUser("u-staff", { overrides: { sections: { settings: { actions: ["view", "edit"] } } } });
    await s.saveLevel("staff", { sections: { settings: { actions: ["view", "edit"] } }, fields: {} });
    as("staff");
    await expect(s.listPeople()).rejects.toThrow("Sin permiso");
  });
  test("invitaciones: 7 días, sin repetir correo y se pueden cancelar", async () => {
    expect(await s.invite("no es correo", "staff")).toEqual({ ok: false, reason: "email" });
    expect(await s.invite("staff@example.com", "staff")).toEqual({ ok: false, reason: "taken" });
    expect(await s.invite(" Nueva@Example.com ", "staff")).toEqual({ ok: true });
    expect(await s.invite("nueva@example.com", "volunteer")).toEqual({ ok: false, reason: "taken" });
    const [i] = (await s.listPeople()).invitations;
    expect(i.email).toBe("nueva@example.com");
    expect(Date.parse(i.expiresAt) - Date.parse(i.createdAt)).toBe(7 * 864e5);
    await s.cancelInvitation(i.id);
    expect((await s.listPeople()).invitations).toEqual([]);
  });
});

describe("niveles", () => {
  test("Super admin no se modifica", async () => { await expect(s.saveLevel("super_admin", { sections: {}, fields: {} })).rejects.toThrow(); });
  test("un cambio se aplica al momento y se puede volver al inicial", async () => {
    await s.saveLevel("volunteer", { sections: { links: { actions: ["view"] } }, fields: {} });
    as("volunteer"); await expect(docs.getBranding()).rejects.toThrow("Sin permiso");
    as("super"); await s.resetLevel("volunteer");
    as("volunteer"); expect((await docs.getBranding()).logos).toEqual([]);
  });
  test("las minutas siempre son solo las propias", async () => {
    await s.saveLevel("staff", { sections: { minutes: { actions: ["view"], scope: "all" }, agenda_week: { actions: ["view"], scope: "night" } }, fields: {} });
    const staff = (await s.listLevels()).levels.find((l) => l.id === "staff")!;
    expect(staff.sections).toEqual({ minutes: { actions: ["view"], scope: "own" }, agenda_week: { actions: ["view"], scope: "night" } });
  });
});

describe("llaves y monitoreo", () => {
  test("de una llave solo salen los últimos 4 caracteres", async () => {
    vi.stubEnv("YAK_CLOUDBEDS_API_KEY", "secreto-de-prueba-9876");
    const text = JSON.stringify(await k.listKeys());
    expect(text).toContain("9876");
    expect(text).not.toContain("secreto");
    vi.stubEnv("YAK_CLOUDBEDS_API_KEY", "corta");
    expect(JSON.stringify(await k.listKeys())).not.toContain("orta");
    vi.unstubAllEnvs();
  });
  test("comprobar una conexión deja registro", async () => {
    await mon.checkConnection("cloudbeds");
    const row = (await mon.getMonitoring()).integrations.find((i) => i.provider === "cloudbeds")!;
    expect(row).toMatchObject({ state: "sample" });
    expect(row.lastCallAt).toBeTruthy();
  });
  test("los cambios quedan con nombre y sin datos sensibles", async () => {
    await s.saveUser("u-staff", { active: false });
    const [entry] = (await mon.getMonitoring()).audit;
    expect(entry).toMatchObject({ author: "Renata Ejemplo", action: "user_changed", target: "Camila Ejemplo" });
  });
  test.skipIf(process.env.YAK_TEST_DB)("restaurar los ejemplos guarda antes un respaldo", async () => {
    await wall.publish("Se va al respaldo");
    await s.restoreSamples();
    expect(JSON.stringify(await wall.getWall())).not.toContain("Se va al respaldo");
    const dir = process.env.YAK_DATA_DIR!;
    const backup = readdirSync(dir).find((f) => f.startsWith("respaldo-"))!;
    expect(existsSync(`${dir}/${backup}/wallPosts.json`)).toBe(true);
  });
});

describe("métricas", () => {
  test("sin permiso no se abren", async () => { as("staff"); await expect(m.webMetrics({ d: "28" })).rejects.toThrow("Sin permiso"); });
  test("quien ve métricas pero no ingresos no recibe dinero del hostal", async () => {
    as("exception");
    const report = await m.operationMetrics({ d: "28" });
    expect(report.showIncome).toBe(false);
    expect(JSON.stringify(report)).not.toMatch(/"(revenue|adr)"/);
    as("admin");
    expect((await m.operationMetrics({ d: "28" })).now.revenue).toBeGreaterThan(0);
  });
  test("el periodo termina ayer, se compara con uno igual y lo que no existe vuelve a 28", async () => {
    const r = await m.webMetrics({ d: "7" });
    expect(r.days).toHaveLength(7);
    expect((await m.webMetrics({ d: "99999" })).days).toHaveLength(28);
  });
  test("el embudo nunca crece de un paso al siguiente", async () => {
    const { funnel } = await m.webMetrics({ d: "90" });
    funnel.slice(1).forEach((f, i) => expect(f.count).toBeLessThanOrEqual(funnel[i].count));
  });
  test("todo dice que es de ejemplo mientras no haya conexión", async () => {
    for (const r of [await m.webMetrics({ d: "7" }), await m.adsMetrics({ d: "7" }), await m.organicMetrics({ d: "7" }), await m.operationMetrics({ d: "7" }), await m.getRooms(), await m.getPromotions(), await m.getAvailability()]) expect(r.sample).toBe(true);
  });
  test("disponibilidad: 14 días desde hoy o después, nunca más cuartos de los que hay", async () => {
    const a = await m.getAvailability("2020-01-01");
    expect(a.days).toHaveLength(14);
    expect(a.days[0]).toBe(a.today);
    for (const r of a.rooms) for (const n of r.free) { expect(n).toBeGreaterThanOrEqual(0); expect(n).toBeLessThanOrEqual(r.units); }
  });
});

describe("apariencia", () => {
  test("solo Super admin la ve y la cambia; los demás la reciben aplicada", async () => {
    const look = { ...(await import("@/lib/data/appearance")), ...(await import("@/lib/data/look")) }, { listMedia } = await import("@/lib/data/web");
    const url = (await listMedia()).find((x) => x.kind === "image")!.url;
    for (const id of ["admin", "staff", "reader"]) {
      as(id);
      for (const f of [() => look.getAppearanceEditor(), () => look.saveAppearance({}), () => look.saveModules([]), () => look.saveBrandImage(new File(["x"], "x.png"), "logo")]) await expect(f(), id).rejects.toThrow("Sin permiso");
    }
    as("super");
    expect(await look.saveAppearance({ images: { home: { url: "/otra.webp" } } })).toBe(false);
    expect((await look.getAppearance()).images).toEqual({});
    expect(await look.saveAppearance({ images: { home: { url, focus: "top" } }, colors: { dark: { primary: "#feddaa" } } })).toBe(true);
    as("reader");
    expect(await look.getAppearance()).toMatchObject({ images: { home: { url, focus: "top" } }, colors: { dark: { primary: "#feddaa" } } });
    as("super");
    expect(await look.saveAppearance({})).toBe(true);
    expect(await look.getAppearance()).toMatchObject({ images: {}, colors: {} });
  });
});

describe("identidad y módulos", () => {
  const load = async () => ({ ...(await import("@/lib/data/appearance")), ...(await import("@/lib/data/look")) });
  test("logo e ícono: acepta SVG y lo vuelve imagen; el favicon solo entrega el que está en uso", async () => {
    const look = await load(), svg = (n: number) => new File([`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}"><script>alert(1)</script><rect width="${n}" height="${n}" fill="red"/></svg>`], "logo.svg");
    expect(await look.saveBrandImage(new File(["hola"], "logo.png"), "icon")).toEqual({ error: "type" });
    expect(await look.saveBrandImage(new File([new Uint8Array(5e6)], "logo.png"), "icon")).toEqual({ error: "size" });
    const saved = await look.saveBrandImage(svg(100), "icon") as { url: string };
    const file = saved.url.replace("/media/", "").replace(".webp", ".png");
    expect(await look.readAppIcon(file)).toBeNull();
    expect(await look.saveAppearance({ brand: { name: " Casa Demo ", icon: saved.url } })).toBe(true);
    expect((await look.getAppearance()).brand).toEqual({ name: "Casa Demo", icon: saved.url });
    const png = (await look.readAppIcon(file))!;
    expect(png.toString("latin1", 1, 4)).toBe("PNG");
    expect(await look.saveAppearance({ brand: { icon: "https://example.com/x.webp" } })).toBe(false);
  });
  test("apagar un módulo cierra sus pantallas para todos y no se pierde al cambiar la apariencia", async () => {
    const look = await load(), { getViewer } = await import("@/lib/data"), { canOpenPage, sectionsFor } = await import("@/lib/hub/pages");
    await look.saveModules(["metrics", "links", "wall", "settings", "settings_users", "rara"]);
    expect((await look.getAppearance()).modulesOff?.toSorted()).toEqual(["links", "metrics", "wall"]);
    await look.saveAppearance({ brand: { name: "Demo" } });
    const v = (await getViewer())!;
    expect(sectionsFor(v).map((s) => s.id)).not.toContain("metrics");
    for (const id of ["metrics_web", "links", "settings_account"] as const) expect(canOpenPage(v, id), id).toBe(false);
    for (const id of ["contacts", "settings_users", "settings_modules"] as const) expect(canOpenPage(v, id), id).toBe(true);
    await look.saveModules([]);
    expect(await look.getAppearance()).toMatchObject({ brand: { name: "Demo" } });
    expect(canOpenPage((await getViewer())!, "metrics_web")).toBe(true);
  });
});
