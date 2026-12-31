import { existsSync, readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { builtInSubBrands } from "@/lib/hub/brand-files";
import { renderToStaticMarkup } from "react-dom/server";
import { BrandExample } from "@/components/brand/demos";
import { contrast } from "@/lib/hub/contrast";
import { BRAND_DEMOS, brandbook, brandLogos } from "@/lib/hub/brandbook";

const files = brandLogos.flatMap((x) => [".svg", ".png", ...(x.print ? ["_cmyk.pdf"] : [])].map((end) => x.file + end));

test("cada logo de Branding tiene sus archivos", () => {
  for (const f of files) expect(existsSync(`public/brand/${f}`), f).toBe(true);
});
test("no hay logos sueltos fuera de Branding", () => {
  expect(readdirSync("public/brand").filter((f) => !f.startsWith(".") && f !== "submarcas").sort()).toEqual([...files].sort());
});
test("cada sub-marca trae sus cinco versiones y no hay archivos sueltos", () => {
  const areas = builtInSubBrands(), names = areas.flatMap((a) => a.variants.flatMap((v) => v.files.map((f) => f.name)));
  expect(areas.map((a) => a.variants.length)).toEqual(Array(8).fill(5));
  expect(readdirSync("public/brand/submarcas").filter((f) => !f.startsWith(".")).sort()).toEqual(names.sort());
});

test("cada ejemplo del brandbook se usa una vez y sus imágenes existen", () => {
  const used = Object.values(brandbook).flat().flatMap((s) => s.cards.flatMap((c) => c.demo ?? []));
  expect([...used].sort()).toEqual([...BRAND_DEMOS].sort());
  for (const id of BRAND_DEMOS) for (const lang of ["es", "en"] as const) {
    const html = renderToStaticMarkup(BrandExample({ id, lang }));
    expect(html, id).not.toBe("");
    for (const [path] of html.matchAll(/\/(?:brand|photos)\/[\w.-]+/g)) expect(existsSync(`public${path}`), path).toBe(true);
  }
});
test("las combinaciones de color marcadas como buenas sí se leen", () => {
  expect(contrast("#ffffff", "#000000")).toBeCloseTo(21);
  for (const back of ["#ffffff", "#74b4b6", "#feddaa", "#f07d5e"]) expect(contrast("#3d2c5e", back), back).toBeGreaterThanOrEqual(4.5);
  for (const [a, b] of [["#ffffff", "#74b4b6"], ["#f07d5e", "#ffffff"]]) expect(contrast(a, b)).toBeLessThan(4.5);
});
