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

const ROOT = "carpeta-inventada-01", WEEK = "2027-01-04", PRINT = "a".repeat(32), ORIGIN = "https://hub.example", BACK = "https://hub.example/google/drive";
type File = { id: string; name: string; parent: string; mimeType: string; appProperties?: { print: string; flyer?: string; week?: string } };
let grant: "ok" | "gone" | "once", files: File[], about: object | null, calls: { method: string; url: URL; headers: Headers }[], m: typeof import("@/lib/data/flyer-drive");
beforeEach(async () => {
  freshData(); files = []; calls = []; about = { name: "Mis flyers", mimeType: "application/vnd.google-apps.folder", capabilities: { canAddChildren: true } };
  vi.stubEnv("YAK_GOOGLE_CLIENT_ID", "app-inventada"); vi.stubEnv("YAK_GOOGLE_CLIENT_SECRET", "secreto-inventado"); grant = "ok";
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", async (input: string, init: RequestInit = {}) => {
    const url = new URL(input), method = init.method ?? "GET";
    if (url.host === "oauth2.googleapis.com") return grant === "gone" ? new Response("", { status: 400 }) : Response.json({ access_token: "pase", expires_in: 3600, ...(grant === "ok" && String(init.body).includes("authorization_code") && { refresh_token: "duradero" }) });
    calls.push({ method, url, headers: new Headers(init.headers) });
    const body = typeof init.body === "string" ? JSON.parse(init.body) as Partial<File> & { parents?: string[] } : {};
    if (url.pathname.startsWith("/upload/")) {
      const id = url.pathname.split("/files/")[1] ?? `f${files.length}`;
      files = [...files.filter((f) => f.id !== id), { ...files.find((f) => f.id === id), ...body, id, ...(body.parents && { parent: body.parents[0] }), ...(url.searchParams.has("addParents") && { parent: url.searchParams.get("addParents") }) } as File];
      return new Response(null, { headers: { location: `https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&upload_id=${id}` } });
    }
    if (method === "POST") { files.push({ id: "semana", name: body.name!, mimeType: body.mimeType!, parent: body.parents![0] }); return Response.json({ id: "semana" }); }
    const q = url.searchParams.get("q");
    if (!q) return about ? Response.json(about) : new Response("", { status: 404 });
    return Response.json({ files: files.filter((f) => q.includes(`'${f.parent}' in parents`) && q.includes(`mimeType = '${f.mimeType}'`) && (!q.includes("name =") || q.includes(`name = '${f.name}'`)) && (!q.includes("appProperties has") || q.includes(`value='${f.appProperties?.week}'`))) });
  });
  m = await import("@/lib/data/flyer-drive");
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

test("crea la carpeta de la semana una vez, y volver a subir reemplaza el mismo archivo", async () => {
  expect(await m.saveDriveLink("codigo", ROOT, BACK)).toEqual({}); calls = [];
  expect(await m.flyersInDrive(WEEK)).toEqual({ url: `https://drive.google.com/drive/folders/${ROOT}`, files: [], name: "Mis flyers" });
  const made = await m.openFlyerUpload(WEEK, "yoga", "2027-01-04-yoga", PRINT, 5000, ORIGIN);
  expect(made).toEqual({ to: expect.stringContaining("upload_id=f1"), url: "https://drive.google.com/drive/folders/semana" });
  await m.openFlyerUpload(WEEK, "yoga", "2027-01-04-yoga", "b".repeat(32), 5000, ORIGIN);
  expect(files.map((f) => [f.name, f.parent])).toEqual([[`Semana ${WEEK}`, ROOT], ["2027-01-04-yoga.mp4", "semana"]]);
  expect(await m.flyersInDrive(WEEK)).toMatchObject({ files: [{ key: "yoga", name: "2027-01-04-yoga", print: "b".repeat(32) }] });
  // Con otro nombre es el mismo archivo.
  await m.openFlyerUpload(WEEK, "yoga", "Yoga al amanecer", PRINT, 5000, ORIGIN);
  expect(files.filter((f) => f.parent === "semana").map((f) => f.name)).toEqual(["Yoga al amanecer.mp4"]);
  const up = calls.filter((c) => c.url.pathname.startsWith("/upload/"));
  expect(up.map((c) => [c.method, c.headers.get("origin")])).toEqual([["POST", ORIGIN], ["PATCH", ORIGIN], ["PATCH", ORIGIN]]);
  // Sin esto Google no busca ni guarda en unidades compartidas. El pase nunca va en la dirección.
  for (const c of calls) { expect(c.url.searchParams.get("supportsAllDrives")).toBe("true"); expect(c.headers.get("authorization")).toBe("Bearer pase"); expect(c.url.href).not.toContain("pase"); }
  expect(JSON.stringify(made)).not.toContain("pase");
});
test("directo en la carpeta: cada semana conserva los suyos, y al cambiar de opción se mueven", async () => {
  await m.saveDriveLink("codigo", ROOT, BACK);
  const up = (week: string, flat: boolean) => m.openFlyerUpload(week, "day-0", "Sunday", PRINT, 5000, ORIGIN, flat), videos = () => files.filter((f) => f.mimeType === "video/mp4").map((f) => [f.appProperties?.week, f.parent]);
  expect(await up(WEEK, true)).toMatchObject({ url: `https://drive.google.com/drive/folders/${ROOT}` });
  await up("2027-01-11", true); await up(WEEK, true);
  expect(videos().toSorted()).toEqual([[WEEK, ROOT], ["2027-01-11", ROOT]]);
  expect(files.some((f) => f.name.startsWith("Semana"))).toBe(false);
  expect(await m.flyersInDrive(WEEK, true)).toMatchObject({ files: [{ key: "day-0", print: PRINT }] });
  // En el otro lugar sale por actualizar, y al subirlo se mueve sin duplicarse.
  expect(await m.flyersInDrive(WEEK)).toMatchObject({ files: [{ key: "day-0", print: "" }] });
  await up(WEEK, false);
  expect(videos().toSorted()).toEqual([[WEEK, "semana"], ["2027-01-11", ROOT]]);
  await up(WEEK, true);
  expect(videos().toSorted()).toEqual([[WEEK, ROOT], ["2027-01-11", ROOT]]);
});
test("conectar: pide permiso solo para la carpeta, la revisa antes de guardar, y se puede quitar", async () => {
  const problem = async () => ((await m.flyersInDrive(WEEK)) as { problem?: string }).problem, save = (picked = ROOT) => m.saveDriveLink("codigo", picked, BACK);
  expect(await problem()).toBe("connect");
  const url = new URL(((await m.startDriveLink(BACK, "marca")) as { url: string }).url);
  expect(Object.fromEntries(url.searchParams)).toMatchObject({ scope: "https://www.googleapis.com/auth/drive.file", redirect_uri: BACK, state: "marca", access_type: "offline", trigger_onepick: "true", allow_folder_selection: "true" });
  expect(url.href).not.toContain("secreto");
  expect(await save("")).toEqual({ problem: "pick" });
  grant = "once"; expect(await save()).toEqual({ problem: "access" }); grant = "ok";
  const good = about;
  about = { mimeType: "video/mp4" }; expect(await save()).toEqual({ problem: "pick" });
  about = { ...good, capabilities: { canAddChildren: false } }; expect(await save()).toEqual({ problem: "read" });
  expect(await problem()).toBe("connect");
  about = good; expect(await save()).toEqual({}); expect(await problem()).toBeUndefined();
  about = null; expect(await problem()).toBe("closed");
  about = good; await m.removeDriveLink(); expect(await problem()).toBe("connect");
  vi.stubEnv("YAK_GOOGLE_CLIENT_SECRET", ""); expect(await problem()).toBe("unset");
});
test("si se quita el permiso en Google, pide conectar otra vez", async () => {
  await m.saveDriveLink("codigo", ROOT, BACK); grant = "gone";
  expect(await m.flyersInDrive(WEEK)).toEqual({ problem: "access" });
});
test("solo conecta quien maneja las llaves", async () => {
  for (const who of ["activities", "volunteer"]) { as(who); for (const f of [() => m.startDriveLink(BACK, "x"), () => m.saveDriveLink("c", ROOT, BACK), () => m.removeDriveLink()]) await expect(f(), who).rejects.toThrow("Sin permiso"); }
});
test("sube quien edita toda la semana, y solo flyers", async () => {
  for (const who of ["volunteer", "dj"]) { as(who); await expect(m.flyersInDrive(WEEK), who).rejects.toThrow("Sin permiso"); await expect(m.openFlyerUpload(WEEK, "x", "x", PRINT, 1, ORIGIN), who).rejects.toThrow("Sin permiso"); }
  as("super");
  for (const [week, name, print, size] of [["2027-01-05", "x", PRINT, 1], [WEEK, "../x", PRINT, 1], [WEEK, "x", "corta", 1], [WEEK, "x", PRINT, 1e12]] as const) await expect(m.openFlyerUpload(week, "x", name, print, size, ORIGIN)).rejects.toThrow("inválid");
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
