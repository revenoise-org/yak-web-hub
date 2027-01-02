import { generateKeyPairSync } from "node:crypto";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { planFlyers, type FlyerSlot } from "@/lib/flyers/build";
import { flyerPrint } from "@/lib/flyers/print";
import { FLYER_START } from "@/lib/flyers/settings";
import { hubPolicy } from "@/lib/security";
import { as, freshData } from "./setup";
import { mocks } from "./mocks";

vi.mock("next/headers", () => mocks.headers);
vi.mock("next/cache", () => mocks.cache);
vi.mock("next/navigation", () => mocks.navigation);
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));

const ROOT = "carpeta-inventada-01", WEEK = "2027-01-04", PRINT = "a".repeat(32), ORIGIN = "https://hub.example", key = generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey.export({ type: "pkcs8", format: "pem" }).toString();
type File = { id: string; name: string; parent: string; mimeType: string; appProperties?: { print: string } };
let files: File[], about: object | null, calls: { method: string; url: URL; headers: Headers }[], m: typeof import("@/lib/data/flyer-drive");
beforeEach(async () => {
  freshData(); files = []; calls = []; about = { mimeType: "application/vnd.google-apps.folder", driveId: "unidad", capabilities: { canAddChildren: true } };
  vi.stubEnv("YAK_FLYERS_FOLDER_ID", `https://drive.google.com/drive/folders/${ROOT}?usp=sharing`); vi.stubEnv("YAK_FLYERS_CLIENT_EMAIL", "robot@example.com"); vi.stubEnv("YAK_FLYERS_PRIVATE_KEY", key.replaceAll("\n", "\\n"));
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", async (input: string, init: RequestInit = {}) => {
    const url = new URL(input), method = init.method ?? "GET";
    if (url.host === "oauth2.googleapis.com") return Response.json({ access_token: "pase", expires_in: 3600 });
    calls.push({ method, url, headers: new Headers(init.headers) });
    const body = typeof init.body === "string" ? JSON.parse(init.body) as Partial<File> & { parents?: string[] } : {};
    if (url.pathname.startsWith("/upload/")) {
      const id = url.pathname.split("/files/")[1] ?? `f${files.length}`;
      files = [...files.filter((f) => f.id !== id), { ...files.find((f) => f.id === id), ...body, id, ...(body.parents && { parent: body.parents[0] }) } as File];
      return new Response(null, { headers: { location: `https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&upload_id=${id}` } });
    }
    if (method === "POST") { files.push({ id: "semana", name: body.name!, mimeType: body.mimeType!, parent: body.parents![0] }); return Response.json({ id: "semana" }); }
    const q = url.searchParams.get("q");
    if (!q) return about ? Response.json(about) : new Response("", { status: 404 });
    return Response.json({ files: files.filter((f) => q.includes(`'${f.parent}' in parents`) && q.includes(`mimeType = '${f.mimeType}'`) && (!q.includes("name =") || q.includes(`name = '${f.name}'`))) });
  });
  m = await import("@/lib/data/flyer-drive");
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

test("crea la carpeta de la semana una vez, y volver a subir reemplaza el mismo archivo", async () => {
  expect(await m.flyersInDrive(WEEK)).toEqual({ url: `https://drive.google.com/drive/folders/${ROOT}`, files: {} });
  const made = await m.openFlyerUpload(WEEK, "2027-01-04-yoga", PRINT, 5000, ORIGIN);
  expect(made).toEqual({ to: expect.stringContaining("upload_id=f1"), url: "https://drive.google.com/drive/folders/semana" });
  await m.openFlyerUpload(WEEK, "2027-01-04-yoga", "b".repeat(32), 5000, ORIGIN);
  expect(files.map((f) => [f.name, f.parent])).toEqual([[`Semana ${WEEK}`, ROOT], ["2027-01-04-yoga.mp4", "semana"]]);
  expect(await m.flyersInDrive(WEEK)).toMatchObject({ files: { "2027-01-04-yoga": "b".repeat(32) } });
  const up = calls.filter((c) => c.url.pathname.startsWith("/upload/"));
  expect(up.map((c) => [c.method, c.headers.get("origin")])).toEqual([["POST", ORIGIN], ["PATCH", ORIGIN]]);
  // Sin esto Google no busca ni guarda en unidades compartidas. El pase nunca va en la dirección.
  for (const c of calls) { expect(c.url.searchParams.get("supportsAllDrives")).toBe("true"); expect(c.headers.get("authorization")).toBe("Bearer pase"); expect(c.url.href).not.toContain("pase"); }
  expect(JSON.stringify(made)).not.toContain("pase");
});
test("dice qué falta en lugar de fallar al final", async () => {
  const problem = async () => ((await m.flyersInDrive(WEEK)) as { problem?: string }).problem;
  about = { mimeType: "application/vnd.google-apps.folder", capabilities: { canAddChildren: true } }; expect(await problem()).toBe("mine");
  about = { mimeType: "application/vnd.google-apps.folder", driveId: "x", capabilities: { canAddChildren: false } }; expect(await problem()).toBe("read");
  about = { mimeType: "image/png", driveId: "x" }; expect(await problem()).toBe("link");
  about = null; expect(await problem()).toBe("closed");
  vi.stubEnv("YAK_FLYERS_FOLDER_ID", "https://ejemplo.com/x"); expect(await problem()).toBe("link");
  vi.stubEnv("YAK_FLYERS_PRIVATE_KEY", "no-es-llave"); vi.stubEnv("YAK_FLYERS_FOLDER_ID", ROOT); expect(await problem()).toBe("access");
  vi.stubEnv("YAK_FLYERS_FOLDER_ID", ""); expect(await problem()).toBe("unset");
});
test("sube quien edita toda la semana, y solo flyers", async () => {
  for (const who of ["volunteer", "dj"]) { as(who); await expect(m.flyersInDrive(WEEK), who).rejects.toThrow("Sin permiso"); await expect(m.openFlyerUpload(WEEK, "x", PRINT, 1, ORIGIN), who).rejects.toThrow("Sin permiso"); }
  as("super");
  for (const [week, name, print, size] of [["2027-01-05", "x", PRINT, 1], [WEEK, "../x", PRINT, 1], [WEEK, "x", "corta", 1], [WEEK, "x", PRINT, 1e12]] as const) await expect(m.openFlyerUpload(week, name, print, size, ORIGIN)).rejects.toThrow("inválid");
  expect(calls).toEqual([]);
});
test("la huella cambia con la agenda, el pie y la canción, y no con lo demás", async () => {
  const slot: FlyerSlot = { date: WEEK, startTime: "08:00", endTime: "09:00", kind: "activity", catalogId: "yoga", name: "Yoga", guestPrice: 0, externalPrice: 0, who: [] };
  const plan = (s: Partial<FlyerSlot> = {}) => planFlyers(WEEK, [{ ...slot, ...s }], { lang: "en", prices: true })[2], song = { id: "s", name: "Ejemplo", mood: "calm" as const, startAt: 0, duration: 30 };
  const base = await flyerPrint(plan(), FLYER_START, song);
  expect(base).toMatch(/^[0-9a-f]{32}$/);
  expect(await flyerPrint(plan(), { ...FLYER_START, photos: { otra: "x" } }, { ...song, name: "Otro nombre" })).toBe(base);
  const others = await Promise.all([flyerPrint(plan({ startTime: "08:30" }), FLYER_START, song), flyerPrint(plan(), { ...FLYER_START, note: "Calle 1" }, song), flyerPrint(plan(), FLYER_START, { ...song, startAt: 5 }), flyerPrint(plan(), FLYER_START)]);
  expect(new Set([base, ...others]).size).toBe(5);
});
test("el Hub solo puede hablarle a Google para subir a Drive", () => {
  expect(/connect-src ([^;]*)/.exec(hubPolicy("abc"))?.[1]).toContain("https://www.googleapis.com/upload/drive/");
  expect(hubPolicy("abc")).not.toMatch(/googleapis\.com[ ;]/);
});
