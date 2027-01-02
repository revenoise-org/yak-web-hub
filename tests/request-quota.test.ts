import { beforeEach, describe, expect, test, vi } from "vitest";
import { cleanLimit } from "@/lib/hub/request-quota";
import { mocks } from "./mocks";
import { as, freshData } from "./setup";

vi.mock("next/headers", () => mocks.headers);
vi.mock("next/cache", () => mocks.cache);
vi.mock("next/navigation", () => mocks.navigation);
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));

let web: typeof import("@/lib/data/hub-web"), look: typeof import("@/lib/data/appearance");
beforeEach(async () => {
  freshData();
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-15T18:00:00Z") });
  web = await import("@/lib/data/hub-web"); look = await import("@/lib/data/appearance");
  as("super");
  return () => { vi.useRealTimers(); };
});
const send = async (title: string) => { const r = await web.createRequest({ title, description: "", files: [] }); if ("error" in r) throw new Error(r.error); return r.id; };
const quota = async () => { const { used, limit } = await web.getRequestQuota("es"); return [used, limit]; };

describe("límite de cambios al mes", () => {
  test("solo cuentan las aprobadas, una vez cada una", async () => {
    const id = await send("Uno");
    expect(await quota()).toEqual([0, 4]);
    await web.setRequestStatus(id, "in_review"); expect(await quota()).toEqual([0, 4]);
    await web.setRequestStatus(id, "in_progress"); await web.setRequestStatus(id, "done"); expect(await quota()).toEqual([1, 4]);
    await web.setRequestStatus(id, "rejected"); expect(await quota()).toEqual([0, 4]);
  });
  test("al llegar al límite no aprueba más, pero sí recibe solicitudes y termina las aprobadas", async () => {
    expect(await look.saveRequestLimit("1")).toBe(true);
    const [a, b] = [await send("A"), await send("B")];
    await web.setRequestStatus(a, "in_progress");
    expect(await web.setRequestStatus(b, "done")).toBe("limit");
    expect((await web.getRequest(b))?.status).toBe("new");
    expect(await web.setRequestStatus(a, "done")).toBeUndefined();
    await look.saveRequestLimit("0");
    expect(await web.setRequestStatus(b, "done")).toBeUndefined();
    expect(await quota()).toEqual([2, 0]);
  });
  test("cuenta el mes en que se aprobó, en hora de la casa, y terminarla después no la mueve", async () => {
    const id = await send("Uno");
    vi.setSystemTime(new Date("2027-02-01T03:00:00Z")); // Todavía es 31 de enero en la casa.
    await web.setRequestStatus(id, "in_progress"); expect(await quota()).toEqual([1, 4]);
    expect((await web.getRequestQuota("es")).renews).toBe("1 de febrero");
    vi.setSystemTime(new Date("2027-02-10T18:00:00Z"));
    await web.setRequestStatus(id, "done"); expect(await quota()).toEqual([0, 4]);
  });
  test("todos ven el mismo conteo, pero solo Super admin cambia el límite", async () => {
    await web.setRequestStatus(await send("Uno"), "done");
    as("staff"); expect(await quota()).toEqual([1, 4]);
    for (const who of ["staff", "admin"]) { as(who); expect((await web.getRequestQuota("es")).canEdit, who).toBe(false); await expect(look.saveRequestLimit("9"), who).rejects.toThrow("Sin permiso"); }
  });
  test("guardar Apariencia o Módulos no borra el límite", async () => {
    await look.saveRequestLimit("7"); await look.saveAppearance({}); await look.saveModules([]);
    expect(await quota()).toEqual([0, 7]);
  });
  test("solo acepta números enteros del 0 al 99", () => {
    for (const bad of ["", "-1", "100", "2.5", "x", null, NaN]) expect(cleanLimit(bad), String(bad)).toBeNull();
    expect([cleanLimit("0"), cleanLimit(" 4 "), cleanLimit(99)]).toEqual([0, 4, 99]);
  });
});
