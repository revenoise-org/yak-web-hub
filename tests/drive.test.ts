import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { as, freshData } from "./setup";
import { mocks } from "./mocks";

vi.mock("next/headers", () => mocks.headers);
vi.mock("next/cache", () => mocks.cache);
vi.mock("next/navigation", () => mocks.navigation);
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));

const ROOT = "carpeta-inventada-01", KEY = "llave-inventada-123456";
const folder = (id: string, name: string) => ({ id, name, mimeType: "application/vnd.google-apps.folder", modifiedTime: "2027-01-01T00:00:00Z" });
const file = (id: string, name: string) => ({ id, name, mimeType: "image/*", modifiedTime: "2027-01-01T00:00:00Z" });
const tree: Record<string, object[]> = {
  [ROOT]: [folder("v1", "01_Marca_2026-12"), folder("v10", "10_Marca_2027-05"), folder("v2", "02_Marca_2027-01"), folder("x", "99 Borradores")],
  v10: [folder("svg", "SVG"), folder("png", "PNG"), folder("pdf", "PDF_imprenta"), folder("sub", "Submarcas"), folder("font", "Tipografia"), folder("src", "Fuente")],
  svg: [file("nuevo", "yak_isotipo_noche.svg"), file("viejo", "yak_isotipo_noche.svg"), file("otro", "yak_mascota_blanco.svg"), file("nota", "leeme.txt")],
  png: [file("p1", "yak_isotipo_noche.png")],
  pdf: [file("d1", "yak_isotipo_noche_cmyk.pdf")],
  sub: [file("s1", "yak_submarca_bar_icono.svg"), file("s2", "yak_submarca_bar_logo_noche.png"), file("s3", "yak_submarca_spa_icono.png"), file("s4", "yak_submarca_spa_borrador.svg"), file("s5", "yak_submarca_vacia_logo_noche.svg")],
  font: [file("f0", "DMSans-Italic.ttf"), file("f3", "DMSans.ttf"), file("f1", "Outfit-VariableFont_wght.ttf"), file("f2", "OFL.txt")],
  src: [file("secreto", "original.svg")],
};
const calls: { url: string; key: string | null }[] = [];
let down = false;
beforeEach(() => {
  freshData(); calls.length = 0; down = false;
  vi.stubEnv("YAK_DRIVE_API_KEY", KEY); vi.stubEnv("YAK_DRIVE_FOLDER_ID", `https://drive.google.com/drive/folders/${ROOT}?usp=sharing`);
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", async (input: string, init?: RequestInit) => {
    calls.push({ url: input, key: new Headers(init?.headers).get("x-goog-api-key") });
    if (down) return new Response("no", { status: 403 });
    const url = new URL(input), id = /^'(.+?)' in parents/.exec(url.searchParams.get("q") ?? "")?.[1];
    return id ? Response.json({ files: tree[id] ?? [] }) : new Response(`contenido de ${url.pathname.split("/").pop()}`);
  });
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const docs = () => import("@/lib/data/docs");

test("lee la versión con el número más alto y junta los formatos", async () => {
  const { official } = await (await docs()).getBranding();
  expect(official.from).toBe("drive");
  expect(official.logos.map((l) => l.file)).toEqual(["yak_isotipo_noche", "yak_mascota_blanco"]);
  expect(official.logos[0].files.map((f) => f.format)).toEqual(["SVG", "PNG", "PDF"]);
  expect(official.logos[1]).toMatchObject({ name: ["Mascota blanco", "Mascota blanco"], on: "bg-noche" });
});
test("sub-marcas y tipografías salen de sus carpetas, sin mezclarse con los logos", async () => {
  const { official } = await (await docs()).getBranding();
  expect(official.areas.map((a) => [a.name, a.variants.map((v) => v.id)])).toEqual([["yak bar", ["logo_noche", "icono"]], ["yak spa", ["icono"]]]);
  expect(official.fonts.map((f) => f.name)).toEqual(["DMSans.ttf", "Outfit-VariableFont_wght.ttf", "DMSans-Italic.ttf"]);
  expect(official.logos.some((l) => l.file.includes("submarca"))).toBe(false);
  expect(official.areasFrom).toBe("drive");
});
test("la llave viaja en el encabezado y nunca en la dirección", async () => {
  await (await docs()).getBranding();
  expect(calls.length).toBeGreaterThan(0);
  for (const c of calls) { expect(c.key).toBe(KEY); expect(c.url).not.toContain(KEY); }
});
test("descarga por nombre el más reciente, y solo lo que está en la carpeta oficial", async () => {
  const { getOfficialFile } = await docs();
  expect(await new Response(await getOfficialFile("yak_isotipo_noche.svg")).text()).toBe("contenido de nuevo");
  for (const name of ["original.svg", "secreto", "../secreto", "leeme.txt"]) expect(await getOfficialFile(name)).toBeNull();
});
test("sin permiso de Branding no se descarga ni se consulta Drive", async () => {
  const { store } = await import("@/lib/data/store"), { getOfficialFile } = await docs();
  await store.update("levels", (rows) => rows.map((l) => (l.id === "volunteer" ? { ...l, sections: { ...l.sections, branding: { actions: [] } } } : l)));
  as("volunteer");
  expect(await getOfficialFile("yak_isotipo_noche.svg")).toBeNull();
  expect(calls).toEqual([]);
});
test("si Drive falla o no está conectado, quedan los logos del Hub", async () => {
  const { getBranding } = await docs();
  down = true;
  const failed = (await getBranding()).official;
  expect(failed.from).toBe("failed");
  expect(failed.logos).toHaveLength(11);
  expect(failed.areas).toHaveLength(8);
  vi.stubEnv("YAK_DRIVE_API_KEY", "");
  calls.length = 0;
  expect((await getBranding()).official.from).toBe("hub");
  expect(calls).toEqual([]);
});
test("Monitoreo distingue conectada, con error y sin conectar", async () => {
  const m = await import("@/lib/data/monitoring");
  const state = async () => { await m.checkConnection("google_drive"); return (await m.getMonitoring()).integrations.find((i) => i.provider === "google_drive")!.state; };
  expect(await state()).toBe("ok");
  down = true;
  expect(await state()).toBe("error");
  vi.stubEnv("YAK_DRIVE_API_KEY", "");
  expect(await state()).toBe("sample");
});

test("los externos bajan archivos de marca sin entrar, y nada más", async () => {
  as("");
  const { getPublicBrand, getPublicBrandFile } = await docs(), brand = await getPublicBrand("es");
  expect(Object.keys(brand).sort()).toEqual(["areas", "fonts", "logos"]);
  expect(brand.logos[0].files[0].href).toBe("/es/brandbook/files/yak_isotipo_noche.svg");
  expect(await new Response(await getPublicBrandFile("yak_isotipo_noche.svg")).text()).toBe("contenido de nuevo");
  for (const name of ["original.svg", "secreto", "../secreto", "leeme.txt"]) expect(await getPublicBrandFile(name)).toBeNull();
});
