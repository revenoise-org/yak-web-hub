import { beforeEach, describe, expect, test, vi } from "vitest";
import { accessLights, baseState, certificateLight, lockState, mailState, MANUAL, manualState, oldSiteState } from "@/lib/hub/security-checks";
import { hubOrigin } from "@/lib/routing";
import { BASE_HEADERS, hubPolicy, webPolicy } from "@/lib/security";
import { as, freshData } from "./setup";
import { mocks } from "./mocks";

vi.mock("next/headers", () => mocks.headers);
vi.mock("next/cache", () => mocks.cache);
vi.mock("next/navigation", () => mocks.navigation);
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));
vi.mock("@/lib/integrations/security", () => ({ readSecurity: async () => (["web", "hub", "base", "old", "mail", "certificate"] as const).map((id) => ({ id, state: "good" })) }));

const now = Date.parse("2027-01-01T12:00:00Z"), ago = (days: number) => new Date(now - days * 864e5).toISOString();

describe("semáforos de seguridad", () => {
  test("los candados que pone la app pasan, y sin ellos no", () => {
    const all = (csp: string) => new Headers([...BASE_HEADERS.map((h) => [h.key, h.value] as [string, string]), ["Content-Security-Policy", csp]]);
    expect([lockState(all(webPolicy("/es")), "web", true), lockState(all(hubPolicy("abc")), "hub", true)]).toEqual(["good", "good"]);
    expect(lockState(all(webPolicy("/es")), "hub", true)).toBe("bad");
    expect(lockState(new Headers(), "web", true)).toBe("bad");
    const plain = new Headers({ "content-security-policy": webPolicy("/es"), "x-content-type-options": "nosniff", "referrer-policy": "origin" });
    expect([lockState(plain, "web", true), lockState(plain, "web", false)]).toEqual(["warn", "good"]);
  });
  test("lo que no contesta queda sin revisar, nunca en verde", () => {
    expect([null, 200, 302, 403, 404, 410, 503].map(oldSiteState)).toEqual(["none", "bad", "bad", "none", "good", "good", "none"]);
    expect([baseState(200, []), baseState(401, {}), baseState(200, [{ id: "x" }]), baseState(500, null), baseState(200, {})]).toEqual(["good", "good", "bad", "none", "none"]);
    expect([null, [], ["v=DMARC1; p=none"], ["v=DMARC1; p=quarantine; rua=x"], ["v=DMARC1; sp=none; p=reject"]].map(mailState)).toEqual(["none", "bad", "warn", "good", "good"]);
    expect([certificateLight(null, now), certificateLight(ago(-60), now), certificateLight(ago(-3), now)]).toEqual([{ state: "none" }, { state: "good", n: 60 }, { state: "bad", n: 3 }]);
  });
  test("cuentas, intentos y llaves", () => {
    const user = (levelId: string, active = true, authId?: string) => ({ levelId, active, authId });
    const get = (f: Partial<Parameters<typeof accessLights>[0]>) => accessLights({ users: [], denied: [], keys: [], now, ...f }).map((l) => [l.state, l.n]);
    expect(get({ users: [user("super_admin", true, "a"), user("super_admin", false), user("staff")], denied: [ago(1), ago(9)], keys: [ago(200), ago(2)] })).toEqual([["good", 1], ["warn", 1], ["good", 1], ["warn", 200]]);
    expect(get({})[3]).toEqual(["none", undefined]);
  });
  test("una confirmación vale 90 días", () => expect([undefined, ago(1), ago(91)].map((at) => manualState(at, now))).toEqual(["none", "good", "warn"]));
  test("solo visita direcciones propias", () => expect([hubOrigin("hub.localhost:3000"), hubOrigin("malo.example")]).toEqual(["http://hub.localhost:3000", expect.stringMatching(/^https:\/\/(?!malo)/)]));
});

describe("confirmar a mano", () => {
  beforeEach(() => freshData());
  const load = () => import("@/lib/data/security");
  test("queda quién y cuándo, y suma un verde", async () => {
    const s = await load(), before = await s.getSecurity("hub.localhost:3000");
    expect(before.manual.map((m) => m.state)).toEqual(MANUAL.map(() => "none"));
    await s.confirmSecurity("backups");
    const after = await s.getSecurity("hub.localhost:3000"), good = (d: typeof after) => d.counts.find((c) => c.state === "good")!.n;
    expect(after.manual.find((m) => m.id === "backups")).toMatchObject({ state: "good", by: expect.stringMatching(/\w/) });
    expect(good(after)).toBe(good(before) + 1);
    await expect(s.confirmSecurity("otra")).rejects.toThrow("Revisión desconocida");
  });
  test("sin permiso no se ve ni se confirma", async () => {
    const s = await load(); as("staff");
    await expect(s.getSecurity(null)).rejects.toThrow(); await expect(s.confirmSecurity("backups")).rejects.toThrow();
  });
});
