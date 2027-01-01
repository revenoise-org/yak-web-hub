import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { WebPageView } from "@/components/web/page-view";
import { media } from "@/client/content/media";
import { seedPages } from "@/client/content/pages";
import type { SiteContent } from "@/lib/data/web";
import { blockDefs } from "@/lib/web/blocks";
import type { WebBlock } from "@/lib/data/types";
import { parseMark } from "@/lib/web/marks";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({}), useSearchParams: () => new URLSearchParams() }));
const list = (slug: string, type: string) => seedPages.find((p) => p.slug === slug)?.blocks.filter((b) => b.type === type) ?? [];
const content = { site: { whatsapp: "https://wa.me/0", map: "https://example.com/map" }, media: Object.fromEntries(media.map((m) => [m.id, m])), lists: { faq: [], activities: list("activities", "activities_list"), rooms: list("rooms", "rooms_list"), experiences: list("experiences", "tours_list"), posts: [] }, services: list("site", "site_services")[0].items, map: list("site", "site_map")[0], tables: true, agenda: null, promos: [] } as unknown as SiteContent;
const html = (slug: string, edit: boolean) => renderToStaticMarkup(<WebPageView lang="es" page={seedPages.find((p) => p.slug === slug)!} content={content} preview edit={edit ? {} : undefined} />);

describe("editor sobre la página", () => {
  test.each(seedPages.filter((p) => p.slug !== "site").map((p) => p.slug))("%s: cada texto con contenido y cada ficha se puede elegir con un clic", (slug) => {
    const out = html(slug, true);
    for (const b of seedPages.find((p) => p.slug === slug)!.blocks) {
      expect(out, b.type).toContain(`data-block="${b.id}"`);
      // La agenda, las promos y el botón del menú solo salen cuando hay datos; se eligen desde la lista de secciones.
      const later = (x: WebBlock, k: string) => ["agenda", "agenda_preview"].includes(x.type) || x.type === "promos" || (x.type === "menu" && k === "button" && !x.links.menu) || (x.type === "groups" && k === "button" && !x.links.button);
      for (const k of blockDefs[b.type].texts) if (b.texts[k]?.values.es && !later(b, k)) expect(out, `${b.type}.${k}`).toContain(`data-edit="${b.id}||${k}"`);
      for (const i of b.items ?? []) if (i.visible && !i.example) expect(out, `${b.type}/${i.id}`).toContain(`data-edit="${b.id}|${i.id}|`);
    }
  });
  test("la web pública no lleva marcas del editor", () => {
    expect(html("home", false)).not.toMatch(/data-(edit|block)=/);
  });
  test("lee la marca de un clic y rechaza lo que no es", () => {
    expect(parseMark("b1|i2|name")).toEqual({ block: "b1", item: "i2", field: "name" });
    expect(parseMark("b1||title")).toEqual({ block: "b1", item: undefined, field: "title" });
    for (const bad of [null, "", "b1", 3]) expect(parseMark(bad)).toBeNull();
  });
});
