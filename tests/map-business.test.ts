import { expect, test } from "vitest";
import { HOME, RESTAURANTS, SIGHTS } from "@/client/map";
import { client } from "@/client";
import { media } from "@/client/content/media";
import { seedPages } from "@/client/content/pages";
import type { SiteContent } from "@/lib/data/web";
import type { WebPage } from "@/lib/data/types";
import { googleCode, readGeo } from "@/lib/web/business";
import { withNewBlocks } from "@/lib/web/content";
import { sanitizePage } from "@/lib/web/edit";
import { homeOf, pointsOf } from "@/lib/web/map";
import { seoTexts, structuredData } from "@/lib/web/seo";

const page = (slug: string) => structuredClone(seedPages.find((p) => p.slug === slug)!);
const of = (p: WebPage, type: string) => p.blocks.find((b) => b.type === type)!;
const clean = (p: unknown) => sanitizePage(page("site"), p, media);

test("el mapa inicial es el de siempre, y una web guardada antes lo recibe", () => {
  const site = page("site"), map = of(site, "site_map"), points = pointsOf(map, "en");
  expect(homeOf(map)).toEqual(HOME);
  expect(points.filter((p) => p.kind === "sight").map(({ id, x, y }) => ({ id, x, y }))).toEqual(SIGHTS.map(({ id, x, y }) => ({ id, x, y })));
  expect(points.filter((p) => p.kind === "restaurant").map((p) => [p.name, p.x, p.y])).toEqual(RESTAURANTS);
  const old = { ...page("site"), blocks: page("site").blocks.filter((b) => b.type !== "site_map") };
  expect(of(withNewBlocks(old, site), "site_map")).toEqual(map);
});
test("el mapa guarda puntos nuevos y no acepta lugares fuera del dibujo", () => {
  const site = page("site"), map = of(site, "site_map"), point = (x: string) => ({ id: "nuevo", visible: true, texts: { name: { values: { es: "Café" } } }, plain: { kind: "bar", x, y: "500.04", extra: "no" } });
  map.facts = { homeX: "600", homeY: "510.5" }; map.items = [...map.items!, point("610")];
  const saved = of(clean(site).page!, "site_map");
  expect(homeOf(saved)).toEqual({ x: 600, y: 510.5 });
  expect(saved.items!.at(-1)!.plain).toEqual({ kind: "bar", x: "610", y: "500" });
  for (const x of ["-1", "9999", "", "abc"]) { map.items = [point(x)]; expect(clean(site).errors, x).toEqual(["map.nuevo.x"]); }
  map.items = []; map.facts.homeX = "9999";
  expect(clean(site).errors).toEqual(["map.homeX"]);
});

test("coordenadas copiadas de Google Maps", () => {
  expect(readGeo(" 18.5, -88.25 ")).toEqual({ latitude: 18.5, longitude: -88.25 });
  for (const bad of ["", "18.5", "95, 10", "18.5, -190", "18,5, -88,2", "a, b"]) expect(readGeo(bad), bad).toBeNull();
});
test("los datos del negocio se revisan y salen para buscadores", () => {
  const site = page("site"), facts = of(site, "site").facts!;
  Object.assign(facts, { businessType: "Banco", priceRange: "barato", geo: "aquí" });
  expect(clean(site).errors.sort()).toEqual(["links.businessType", "links.geo", "links.priceRange"]);
  Object.assign(facts, { businessName: "Casa Ejemplo", businessType: "Hotel", priceRange: "$$", geo: "18.5, -88.25" });
  const content = { site: of(clean(site).page!, "site").facts, media: {}, services: [], lists: { rooms: [], activities: [], experiences: [], faq: [] } } as unknown as SiteContent;
  expect(structuredData(page("home"), content, "es")[0]).toMatchObject({ "@type": "Hotel", name: "Casa Ejemplo", priceRange: "$$", geo: { "@type": "GeoCoordinates", latitude: 18.5, longitude: -88.25 } });
  const title = { seoTitle: { values: { es: "Cuartos" } }, seoDescription: { values: {} } };
  expect([seoTexts(title, "es").title, seoTexts(title, "es", undefined, "Casa Ejemplo").title]).toEqual([`Cuartos | ${client.name}`, "Cuartos | Casa Ejemplo"]);
});

test("Search Console: acepta la etiqueta completa o el código, solo para todo el sitio", () => {
  const code = "abcDEF_123-ejemplo-inventado-456";
  expect([googleCode(`<meta name="google-site-verification" content="${code}" />`), googleCode(` ${code} `)]).toEqual([code, code]);
  expect(clean({ ...page("site"), google: code, listed: true }).page).toMatchObject({ google: code, listed: true });
  expect(clean({ ...page("site"), google: '"><script>' }).errors).toEqual(["google"]);
  const home = sanitizePage(page("home"), { ...page("home"), google: code, listed: true }, media).page!;
  expect(home).not.toHaveProperty("google"); expect(home).not.toHaveProperty("listed");
});
test("la web empieza fuera de los buscadores", () => { expect(page("site").listed).toBeUndefined(); expect(clean({ ...page("site"), listed: "sí" }).page).not.toHaveProperty("listed"); });
