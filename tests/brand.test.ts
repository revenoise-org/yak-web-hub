import { existsSync, readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { builtInSubBrands } from "@/lib/hub/brand-files";
import { brandLogos } from "@/lib/hub/brandbook";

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
