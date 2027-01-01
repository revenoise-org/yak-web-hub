import { describe, expect, test, vi } from "vitest";
import type { Outage, SiteCheck } from "@/lib/data/types";
import { funnelOf } from "@/lib/hub/funnel";
import { addMonths, downMinutes, stateOfKpi, techKpis, type KpiId } from "@/lib/hub/tech-kpis";

vi.mock("server-only", () => ({}));

describe("embudo", () => {
  const now = [{ key: "visit", label: "Visitas", count: 1000 }, { key: "rooms", label: "Habitaciones", count: 400 }, { key: "purchase", label: "Reservas", count: 20 }];
  test("porcentaje del total, de la etapa anterior y lo que se pierde", () => {
    const { stages, worst } = funnelOf(now, [{ key: "visit", count: 800 }, { key: "rooms", count: 400 }]);
    expect(stages[1]).toMatchObject({ share: 40, rate: 40, lost: 600, change: 0, rateChange: -10 });
    expect(stages[2]).toMatchObject({ share: 2, rate: 5, lost: 380 }); expect(stages[2].change).toBeUndefined();
    expect(worst).toBe("purchase");
  });
  test("sin visitas no divide entre cero", () => expect(funnelOf(now.map((s) => ({ ...s, count: 0 })), []).stages.every((s) => s.share === 0 && s.rate === undefined)).toBe(true));
});

describe("indicadores técnicos", () => {
  const fall = (startedAt: string, endedAt: string | undefined, more: Partial<Outage> = {}): Outage => ({ id: startedAt, service: "vercel", cause: "platform", title: "Falla inventada", impact: "major", startedAt, endedAt, detectedAt: startedAt, updates: [], ...more });
  const check = (checkedAt: string, performance: number, device: SiteCheck["device"] = "mobile"): SiteCheck => ({ id: checkedAt + device, checkedAt, device, url: "https://ejemplo.test/es", scores: { performance, accessibility: 95, seo: 60, practices: 100 }, vitals: { lcp: 2000, tbt: 700, cls: 0.05 }, hidden: true });
  const base = { outages: [] as Outage[], checks: [] as SiteCheck[], since: "2026-10-15T00:00:00Z", month: "2026-12", device: "mobile" as const, now: "2026-12-20T12:00:00Z", zone: "America/Cancun" };
  const get = (id: KpiId, more: Partial<typeof base> = {}) => techKpis({ ...base, ...more }).find((k) => k.id === id)!;

  test("dos fallas a la vez cuentan una sola vez, y las menores o ajenas no cuentan", () => {
    const list = [fall("2026-12-01T10:00:00Z", "2026-12-01T11:00:00Z"), fall("2026-12-01T10:30:00Z", "2026-12-01T12:00:00Z", { service: "supabase" }), fall("2026-12-02T00:00:00Z", "2026-12-03T00:00:00Z", { impact: "minor" }), fall("2026-12-02T00:00:00Z", "2026-12-03T00:00:00Z", { service: "claude" })];
    expect(downMinutes(list, 0, Date.parse(base.now), Date.parse(base.now))).toBe(120);
    expect(get("downtime", { outages: list }).value).toBe(120); expect(get("recovery", { outages: list }).value).toBe(75);
  });
  test("una falla abierta cuenta hasta ahora", () => expect(get("downtime", { outages: [fall("2026-12-20T11:00:00Z", undefined)] }).value).toBe(60));
  test("sin datos no hay calificación", () => {
    for (const id of ["performance", "seo"] as const) expect(get(id)).toMatchObject({ value: null, state: "none", trend: null });
    expect(get("uptime", { since: null as unknown as string }).state).toBe("none");
    expect(get("uptime").history.map((h) => h.value)).toEqual([null, null, null, 100, 100, 100]);
  });
  test("compara contra el mes anterior, por equipo", () => {
    const checks = [check("2026-11-10T00:00:00Z", 70), check("2026-12-01T12:00:00Z", 80), check("2026-12-10T00:00:00Z", 92), check("2026-12-10T00:00:00Z", 40, "desktop")];
    expect(get("performance", { checks })).toMatchObject({ value: 92, before: 70, state: "good", trend: "better" });
    expect(get("performance", { checks, device: "desktop" as "mobile" })).toMatchObject({ value: 40, before: null, state: "bad", trend: null });
    expect(get("lcp", { checks }).trend).toBe("same"); expect(get("tbt", { checks }).state).toBe("bad");
  });
  test("semáforos y meses", () => {
    expect([stateOfKpi("uptime", 99.9), stateOfKpi("uptime", 99.6), stateOfKpi("uptime", 98)]).toEqual(["good", "warn", "bad"]);
    expect(addMonths("2026-01", -1)).toBe("2025-12");
  });
  test("lee la respuesta de Google y no inventa si falta algo", async () => {
    const { readAudit } = await import("@/lib/integrations/pagespeed");
    const categories = { performance: { score: 0.914 }, accessibility: { score: 1 }, seo: { score: 0.66 }, "best-practices": { score: 0.96 } };
    const audits = { "largest-contentful-paint": { numericValue: 2100.4 }, "total-blocking-time": { numericValue: 90 }, "cumulative-layout-shift": { numericValue: 0.01234 }, "is-crawlable": { score: 0 } };
    expect(readAudit({ lighthouseResult: { categories, audits } })).toEqual({ scores: { performance: 91, accessibility: 100, seo: 66, practices: 96 }, vitals: { lcp: 2100, tbt: 90, cls: 0.012 }, hidden: true });
    expect(readAudit({ lighthouseResult: { categories: { ...categories, seo: { score: null } }, audits } })).toBeNull(); expect(readAudit(null)).toBeNull();
  });
});
