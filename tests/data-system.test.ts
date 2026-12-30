import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { as, freshData } from "./setup";
import { mocks } from "./mocks";

vi.mock("next/headers", () => mocks.headers);
vi.mock("next/cache", () => mocks.cache);
vi.mock("next/navigation", () => mocks.navigation);
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));
const claude = vi.hoisted(() => ({ writeReport: vi.fn(), testClaudeKey: vi.fn(async () => ({ ok: true })) }));
vi.mock("@/lib/integrations/claude", () => claude);
const status = vi.hoisted(() => ({ incidents: [] as object[] }));
vi.mock("@/lib/integrations/status", async (original) => ({ ...(await original<object>()), readService: async (service: string) => ({ status: { service, state: "ok", checkedAt: new Date().toISOString() }, incidents: service === "vercel" ? status.incidents : [] }) }));

let k: typeof import("@/lib/data/keys"), mon: typeof import("@/lib/data/monitoring"), rep: typeof import("@/lib/data/reports"), dash: typeof import("@/lib/data/dashboards"), data: typeof import("@/lib/data");
beforeEach(async () => {
  freshData(); status.incidents = []; claude.writeReport.mockReset();
  k = await import("@/lib/data/keys"); mon = await import("@/lib/data/monitoring"); rep = await import("@/lib/data/reports"); dash = await import("@/lib/data/dashboards"); data = await import("@/lib/data");
});
const KEY = "llave-inventada-para-prueba-4321";

describe("llaves", () => {
  test("se guardan cifradas y nunca regresan completas", async () => {
    expect(await k.saveKey("YAK_METRICOOL_TOKEN", ` ${KEY} `)).toEqual({ ok: true });
    expect(readFileSync(`${process.env.YAK_DATA_DIR}/keys.json`, "utf8")).not.toContain("inventada");
    const shown = await k.listKeys();
    expect(JSON.stringify(shown)).not.toContain("inventada");
    expect(shown.providers.flatMap((p) => p.vars).find((v) => v.name === "YAK_METRICOOL_TOKEN")).toMatchObject({ from: "hub", last4: "4321" });
    expect(await k.readKey("YAK_METRICOOL_TOKEN")).toBe(KEY);
    await k.removeKey("YAK_METRICOOL_TOKEN");
    expect(await k.readKey("YAK_METRICOOL_TOKEN")).toBeUndefined();
  });
  test("rechaza espacios, vacíos y nombres desconocidos", async () => {
    expect(await k.saveKey("YAK_METRICOOL_TOKEN", "con espacio")).toEqual({ ok: false });
    expect(await k.saveKey("YAK_METRICOOL_TOKEN", "")).toEqual({ ok: false });
    await expect(k.saveKey("PATH", "x")).rejects.toThrow();
  });
  test("una llave copiada a otro renglón no se puede leer", async () => {
    await k.saveKey("YAK_METRICOOL_TOKEN", KEY);
    const { store } = await import("@/lib/data/store");
    await store.update("keys", (rows) => rows.map((r) => ({ ...r, id: "YAK_CLOUDBEDS_API_KEY" })));
    await expect(k.readKey("YAK_CLOUDBEDS_API_KEY")).rejects.toThrow();
  });
  test("se pueden dar por permiso, y ver no alcanza para cambiar", async () => {
    as("admin"); await expect(k.listKeys()).rejects.toThrow("Sin permiso");
    as("super"); await (await import("@/lib/data/settings")).saveUser("u-admin", { overrides: { sections: { keys: { actions: ["view"] } } } });
    as("admin"); expect((await k.listKeys()).can).toEqual({ edit: false, create: false, delete: false });
    await expect(k.saveKey("YAK_METRICOOL_TOKEN", KEY)).rejects.toThrow("Sin permiso");
    await expect(k.removeKey("YAK_METRICOOL_TOKEN")).rejects.toThrow("Sin permiso");
  });
  test("la llave de Claude es de cada persona", async () => {
    await k.saveOwnKey(KEY);
    expect(await k.getOwnKey()).toMatchObject({ last4: "4321" });
    expect(JSON.stringify(await k.listKeys())).not.toContain("4321");
    as("admin"); expect(await k.getOwnKey()).toBeNull();
  });
});

describe("reportes", () => {
  const content = { headline: "Los domingos traen más visitas", context: "c", findings: [{ title: "t", explanation: "e", chart: "sources", highlight: ["inventado"], so_what: "s" }, { title: "falsa", explanation: "e", chart: "no-existe", highlight: [], so_what: "s" }], actions: [], limits: "l" };
  test("sin llave no se pide nada", async () => {
    expect(await rep.createReport("metrics_web", {}, "")).toEqual({ ok: false, reason: "no_key" });
    expect(claude.writeReport).not.toHaveBeenCalled();
  });
  test("guarda solo gráficas y datos que existen, y nadie más lo ve", async () => {
    await k.saveOwnKey(KEY); claude.writeReport.mockResolvedValue({ ok: true, content, model: "m" });
    const made = await rep.createReport("metrics_web", { d: "7" }, "¿Qué hago?");
    if (!made.ok) throw new Error(made.reason);
    const saved = (await rep.getReport(made.id))!;
    expect(saved.content.findings).toHaveLength(1);
    expect(saved.content.findings[0].highlight).toEqual([]);
    expect(saved.charts.map((c) => c.id)).toEqual(["sources"]);
    as("admin"); expect(await rep.getReport(made.id)).toBeNull(); expect((await rep.listReports()).reports).toEqual([]);
    await rep.deleteReport(made.id);
    as("super"); expect(await rep.getReport(made.id)).not.toBeNull();
  });
  test("lo que no se puede ver tampoco se manda a Claude", async () => {
    await (await import("@/lib/data/settings")).saveUser("u-exception", { overrides: { sections: { metrics: { actions: ["view"] }, reports: { actions: ["view", "create"] } } } });
    as("exception"); await k.saveOwnKey(KEY); claude.writeReport.mockResolvedValue({ ok: false, reason: "busy" });
    expect(await rep.createReport("metrics_operation", {}, "")).toEqual({ ok: false, reason: "busy" });
    expect(JSON.stringify(claude.writeReport.mock.calls[0][1])).not.toMatch(/\$|"money"|revenue/i);
    expect((await dash.getDashboard("metrics_operation", {}, "es")).modules.some((m) => "unit" in m && m.unit === "money")).toBe(false);
  });
});

describe("tableros", () => {
  test("todos tienen datos, sin módulos repetidos, en los dos idiomas", async () => {
    for (const id of dash.DASHBOARDS) for (const lang of ["es", "en"] as const) {
      const d = await dash.getDashboard(id, { d: "28" }, lang), ids = d.modules.map((m) => m.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const m of d.modules) if ("rows" in m) expect(m.rows.length, `${id} ${m.id}`).toBeGreaterThan(0);
    }
  });
  test("periodo libre: respeta las fechas, nunca pasa de ayer ni de un año", async () => {
    const d = await dash.getDashboard("metrics_web", { d: "custom", from: "2026-01-05", to: "2026-01-09" }, "es");
    expect([d.range.from, d.range.to, d.span, d.current]).toEqual(["2026-01-05", "2026-01-09", 5, "custom"]);
    const big = await dash.getDashboard("metrics_web", { d: "custom", from: "2020-01-01", to: "2999-01-01" }, "es");
    expect(big.span).toBe(366); expect(big.range.to).toBe(big.last);
    expect((await dash.getDashboard("metrics_web", { d: "custom", from: "2026-02-01", to: "2026-01-01" }, "es")).span).toBe(28);
  });
  test("cada quien guarda su acomodo", async () => {
    await data.saveBoard("metrics_web", [{ id: "funnel", w: 12, h: 6, type: "column" }]);
    expect((await data.requireViewer()).preference.boards?.metrics_web).toEqual([{ id: "funnel", w: 12, h: 6, type: "column" }]);
    as("admin"); expect((await data.requireViewer()).preference.boards?.metrics_web).toBeUndefined();
    await expect(data.saveBoard("otro", [])).rejects.toThrow();
  });
});

describe("monitoreo", () => {
  const down = { service: "vercel", cause: "platform", title: "Falla inventada", impact: "major", startedAt: "2026-12-01T10:00:00.000Z", url: "https://example.com/1", updates: [] };
  const bell = async () => (await (await import("@/lib/data/store")).store.read("notifications")).filter((n) => n.path.includes("/monitoring/"));
  test("una caída se documenta una vez, avisa, y avisa al terminar", async () => {
    status.incidents = [down]; await mon.checkServices(); await mon.checkServices();
    const { outages, audit } = await mon.getMonitoring();
    expect(outages.filter((o) => o.title === "Falla inventada")).toHaveLength(1);
    expect(audit.filter((a) => a.action === "outage_found")).toHaveLength(1);
    expect(await bell()).toHaveLength(1);
    status.incidents = [{ ...down, endedAt: "2026-12-01T11:00:00.000Z" }]; await mon.checkServices();
    expect(await bell()).toHaveLength(2);
    expect((await mon.getOutage(outages[0].id))?.outage.endedAt).toBeTruthy();
  });
  test("una caída vieja y ya resuelta se guarda sin avisar", async () => {
    status.incidents = [{ ...down, endedAt: "2026-12-01T11:00:00.000Z" }]; await mon.checkServices();
    expect((await mon.getMonitoring()).outages).toHaveLength(1); expect(await bell()).toHaveLength(0);
  });
  test("los avisos respetan lo configurado y solo llegan a quien puede abrir Monitoreo", async () => {
    await mon.saveAlerts([{ id: "platform", active: true, userIds: ["u-super", "u-admin", "nadie"], channels: ["hub", "humo"], minImpact: "critical" }]);
    expect((await mon.getAlerts()).rules[0]).toEqual({ id: "platform", active: true, userIds: ["u-super"], channels: ["hub"], minImpact: "critical" });
    status.incidents = [down]; await mon.checkServices();
    expect(await bell()).toHaveLength(0);
  });
  test("un error de la app queda con ruta y persona, sin su mensaje, y los iguales se juntan", async () => {
    const e = Object.assign(new TypeError("dato privado"), { digest: "123" });
    await mon.recordAppError(e, "/metrics/web?q=privado", "render", "u-staff"); await mon.recordAppError(e, "/metrics/web", "render", "u-staff");
    await mon.recordAppError(new Error("Sin permiso para ver metrics"), "/x", "render");
    const { outages } = await mon.getMonitoring();
    expect(outages).toHaveLength(1);
    expect(outages[0]).toMatchObject({ cause: "app", path: "/metrics/web", count: 2, userId: "u-staff" });
    expect(JSON.stringify(outages)).not.toContain("privado");
    expect((await mon.getOutage(outages[0].id))?.person).toBe("Camila Ejemplo");
  });
  test("un acceso negado queda en el registro con su nombre", async () => {
    as("staff"); await expect(mon.getMonitoring()).rejects.toThrow("Sin permiso");
    as("super"); expect((await mon.getMonitoring()).audit[0]).toMatchObject({ action: "denied", target: "monitoring", author: "Camila Ejemplo" });
  });
});

describe("avisos públicos de las plataformas", () => {
  test("se leen las dos formas y lo que no se entiende se descarta", async () => {
    const { readIncidents, stateOf } = await import("@/lib/integrations/status");
    expect(stateOf({ status: { indicator: "none", description: "All good" } })).toEqual({ state: "ok", text: "All good" });
    expect(stateOf({ status: { indicator: "critical" } }).state).toBe("down");
    expect(stateOf({ page: { status: "UP" } }).state).toBe("ok");
    expect(stateOf("<html>").state).toBe("unknown");
    const raw = { incidents: [{ id: "abc", name: "<b>Lento</b>", impact: "raro", status: "resolved", created_at: "2026-12-10T10:00:00Z", resolved_at: "2026-12-10T12:00:00Z", incident_updates: [{ created_at: "2026-12-10T10:00:00Z", status: "investigating", body: "Revisando" }] }, { name: "sin fecha" }, { id: "vieja", name: "Vieja", created_at: "2020-01-01T00:00:00Z" }] };
    const out = readIncidents("github", raw, "2026-12-01T00:00:00Z");
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ title: "Lento", impact: "minor", endedAt: "2026-12-10T12:00:00.000Z", url: "https://www.githubstatus.com/incidents/abc" });
  });
});
