import { existsSync, readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { client } from "@/client";
import { areaDrawings } from "@/client/areas";
import { links } from "@/client/content/links";
import { SIGHTS } from "@/client/map";
import { hubPhotos } from "@/client/theme";
import { houseTexts } from "@/client/web-texts";
import { subBrands } from "@/client/brandbook";
import { WEB_LANGS } from "@/lib/web/langs";

/** Nombres internos que nadie ve. Cambiarlos rompería lo publicado: llaves en Vercel, permisos en la base y preferencias guardadas. */
const INTERNAL = /YAK_[A-Z0-9_]+|admin_yak|yak-hub-section|yak_consent|yak-consent|yak_demo_user|yak_hub_lang|yak_lang/g;
const NAMES = new RegExp(`(?<!ka)(${client.titleWord}|${client.address.city})`, "i");

test("lo propio del cliente solo está en client/", () => {
  const found = ["app", "components", "lib", "data/seed"].flatMap((dir) => readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((f) => /\.(tsx?|css)$/.test(f)).flatMap((f) => readFileSync(`${dir}/${f}`, "utf8").split("\n")
      .flatMap((line, i) => (NAMES.test(line.replace(INTERNAL, "")) ? [`${dir}/${f}:${i + 1}`] : []))));
  expect(found).toEqual([]);
});
test("los archivos que nombra el cliente existen", () => {
  const { symbol, full, icon } = client.logos;
  for (const f of [symbol.dark, symbol.light, full.dark, full.light, icon.svg, icon.png, ...Object.values(hubPhotos).map(([id]) => `/photos/${id}.webp`)]) expect(existsSync(`public${f}`), f).toBe(true);
});
test("las frases de la casa están en los 7 idiomas y nombran cada punto del mapa", () => {
  const places = SIGHTS.map((s) => s.id).sort();
  for (const lang of WEB_LANGS) {
    const { places: named, ...rest } = houseTexts[lang];
    expect(Object.keys(named).sort(), lang).toEqual(places);
    for (const [key, value] of [...Object.entries(rest), ...Object.entries(named)]) expect(value.trim(), `${lang} ${key}`).not.toBe("");
  }
});
test("cada dibujo de área es una sub-marca, y los enlaces iniciales son seguros", () => {
  expect(subBrands.map((s) => s.id as string)).toEqual(expect.arrayContaining(Object.keys(areaDrawings)));
  for (const l of links) expect(l.url).toMatch(/^https:\/\//);
});
