import { existsSync, readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { brandLogos } from "@/lib/hub/brandbook";

const files = brandLogos.flatMap((x) => [".svg", ".png", ...(x.print ? ["_cmyk.pdf"] : [])].map((end) => x.file + end));

test("cada logo de Branding tiene sus archivos", () => {
  for (const f of files) expect(existsSync(`public/brand/${f}`), f).toBe(true);
});
test("no hay logos sueltos fuera de Branding", () => {
  expect(readdirSync("public/brand").filter((f) => !f.startsWith(".")).sort()).toEqual([...files].sort());
});
