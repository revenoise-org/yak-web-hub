import { expect, test } from "vitest";
import { client } from "@/client";
import { media } from "@/client/content/media";
import { seedPages } from "@/client/content/pages";
import type { WebPage } from "@/lib/data/types";
import { blockDefs, HOUSE_BLOCKS } from "@/lib/web/blocks";
import { NAV_PAGES, withNewBlocks } from "@/lib/web/content";
import { sanitizePage } from "@/lib/web/edit";
import { seoTexts } from "@/lib/web/seo";
import { socialLinks } from "@/lib/web/social";

const page = (slug: string) => structuredClone(seedPages.find((p) => p.slug === slug)!);
const photo = media.find((m) => m.kind === "image")!.id;
const block = (p: WebPage, type: string) => p.blocks.find((b) => b.type === type)!;

test("cada dato general de la casa sale en una pestaña, y solo en una", () => {
  const shown = HOUSE_BLOCKS.flatMap((h) => ("only" in h ? h.only : [])) as string[];
  expect([...shown].sort()).toEqual([...blockDefs.site.links!, ...blockDefs.site.facts!, "amenities"].sort());
});
test("el menú guarda orden, nombre y lugar, sin perder ni inventar páginas", () => {
  const site = page("site"), frame = block(site, "site_frame"), [home, rooms] = frame.items!;
  frame.items = [{ ...rooms, features: ["footer", "otro"] }, home, { ...home, id: "admin" }];
  const out = block(sanitizePage(page("site"), site, media).page!, "site_frame").items!;
  expect(out.map((i) => i.id).slice(0, 2)).toEqual(["rooms", "home"]);
  expect(out.map((i) => i.id).sort()).toEqual([...NAV_PAGES].sort());
  expect(out[0].features).toEqual(["footer"]);
});
test("una web guardada antes recibe el menú y conserva sus enlaces", () => {
  const old = page("site");
  old.blocks = old.blocks.filter((b) => b.type === "site");
  block(old, "site").links.instagram = "https://example.com/casa";
  const now = withNewBlocks(old, page("site"));
  expect(block(now, "site_frame").items).toHaveLength(NAV_PAGES.length);
  expect(block(now, "site").links.instagram).toBe("https://example.com/casa");
});
test("teléfono, correo y enlaces se revisan", () => {
  const site = page("site"), b = block(site, "site");
  Object.assign(b.facts!, { phone: "abc", email: "sin-arroba" }); b.links.youtube = "javascript:alert(1)";
  expect(sanitizePage(page("site"), site, media).errors.sort()).toEqual(["links.email", "links.phone", "links.youtube"]);
  expect(socialLinks({ youtube: "https://example.com/v", whatsapp: "x" })).toEqual([{ name: "YouTube", url: "https://example.com/v" }]);
});
test("imagen para compartir e ícono: solo fotos que existen, y el ícono solo para todo el sitio", () => {
  const clean = (slug: string, extra: object) => sanitizePage(page(slug), { ...page(slug), ...extra }, media).page!;
  expect(clean("site", { seoImage: photo, icon: photo })).toMatchObject({ seoImage: photo, icon: photo });
  expect(clean("home", { seoImage: "nada", icon: photo })).not.toHaveProperty("icon");
  expect(clean("home", { seoImage: "nada" })).not.toHaveProperty("seoImage");
});
test("una habitación usa su título para buscadores; en otro idioma, su nombre", () => {
  const rooms = page("rooms"), list = block(rooms, "rooms_list"), room = list.items![0];
  room.texts.seoTitle = { values: { es: "Cama en dormitorio" } };
  room.texts.seoDescription = { values: {} };
  const saved = block(sanitizePage(page("rooms"), rooms, media).page!, "rooms_list").items![0];
  expect(saved.texts).not.toHaveProperty("seoDescription");
  expect(seoTexts(rooms, "es", saved).title).toBe(`Cama en dormitorio | ${client.name}`);
  expect(seoTexts(rooms, "en", saved).title).toBe(`${saved.texts.name.values.en} | ${client.name}`);
  expect(seoTexts(rooms, "es", saved).description).toBe(saved.texts.text.values.es);
});
