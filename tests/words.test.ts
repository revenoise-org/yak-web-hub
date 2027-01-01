import { expect, test } from "vitest";
import { media } from "@/client/content/media";
import { seedPages } from "@/client/content/pages";
import type { WebBlock, WebPage } from "@/lib/data/types";
import { WEB_LANGS } from "@/lib/web/langs";
import { webStrings } from "@/lib/i18n/web";
import { withNewBlocks } from "@/lib/web/content";
import { sanitizePage } from "@/lib/web/edit";
import { readTableForm, tableRules } from "@/lib/web/table-form";
import { altFromName, webTexts, withAlts, withPhotoItems } from "@/lib/web/words";

const page = (slug: string) => structuredClone(seedPages.find((p) => p.slug === slug)!);
const of = (p: WebPage, type: string) => p.blocks.find((b) => b.type === type)!;
const save = (base: WebPage, block: WebBlock) => sanitizePage(base, { ...base, blocks: base.blocks.map((b) => (b.id === block.id ? block : b)) }, media);

test("los textos iniciales son los de siempre, en los 7 idiomas", () => {
  for (const l of WEB_LANGS) expect(webTexts(l, of(page("site"), "site_words"))).toEqual(webStrings[l]);
});
test("un texto cambiado sale en su idioma; vacío, sale el original", () => {
  const words = of(page("site"), "site_words");
  words.texts.payText = { values: { es: "Pagas aquí", en: "" } };
  expect(webTexts("es", words).booking.payOnArrival).toBe("Pagas aquí");
  for (const l of ["en", "fr"] as const) expect(webTexts(l, words).booking.payOnArrival).toBe(webStrings[l].booking.payOnArrival);
  expect(webTexts("es").consent).toEqual(webStrings.es.consent);
});

test("una página guardada antes conserva los servicios que se habían quitado", () => {
  const initial = page("site"), old = { ...initial, blocks: initial.blocks.filter((b) => b.type !== "site_services") };
  of(old, "site").features = ["bar", "wifi"];
  expect(of(withNewBlocks(old, initial), "site_services").items!.filter((i) => i.visible).map((i) => i.id)).toEqual(["bar", "wifi", "coworking"]);
});
test("un servicio nuevo se guarda con su dibujo; uno desconocido usa la estrella", () => {
  const base = page("site"), services = of(base, "site_services");
  services.items = [...services.items!, ...["parking", "<svg>"].map((icon, i) => ({ id: `n${i}`, visible: true, texts: { name: { values: { es: "Nuevo" } } }, plain: { icon } }))];
  expect(of(save(base, services).page!, "site_services").items!.slice(-2).map((i) => i.plain.icon)).toEqual(["parking", "star"]);
});

test("mesas: guarda días, horario y máximo, y rechaza un máximo imposible", () => {
  const base = page("restaurant"), table = { ...of(base, "table_form"), off: true, features: ["5", "6", "9"], facts: { fromTime: "18:00", untilTime: "23:00", maxPeople: "12" } };
  const saved = of(save(base, table).page!, "table_form");
  expect(saved).toMatchObject({ off: true, features: ["5", "6"] });
  expect(tableRules(saved)).toEqual({ from: "18:00", until: "23:00", max: 12, days: [5, 6] });
  for (const maxPeople of ["0", "41", "2.5", "x"]) expect(save(base, { ...table, facts: { ...table.facts, maxPeople } }).errors).toEqual([`${table.id}.maxPeople`]);
});
test("mesas: el formulario respeta las reglas, también pasada la medianoche", () => {
  const read = (over: Record<string, string>, facts: Record<string, string>, features?: string[]) => {
    const f = new FormData();
    for (const [k, v] of Object.entries({ name: "Ana", email: "ana@example.com", date: "2027-01-02", time: "19:30", people: "4", ...over })) f.set(k, v);
    return readTableForm(f, "2026-12-29", tableRules({ facts, features })).errors;
  };
  expect(read({}, {})).toBeUndefined();
  expect(read({ people: "9" }, { maxPeople: "8" })).toEqual(["people"]);
  expect(read({}, {}, ["7"])).toEqual(["day"]); // 2 de enero de 2027: sábado.
  expect(read({}, {}, ["6"])).toBeUndefined();
  expect(read({ time: "12:00" }, { fromTime: "18:00", untilTime: "01:00" })).toEqual(["time"]);
  expect(read({ time: "00:30" }, { fromTime: "18:00", untilTime: "01:00" })).toBeUndefined();
  expect(read({ time: "12:00" }, { fromTime: "18:00" })).toBeUndefined();
});

test("fotos: usa la descripción del idioma; el nombre del Hub solo sirve en español", () => {
  const photo = media.find((m) => m.kind === "image")!, block = of(page("site"), "site_photos");
  const alt = (b: WebBlock, l: "es" | "en") => withAlts({ [photo.id]: photo }, b, l)[photo.id].alt;
  expect([alt(block, "es"), alt(block, "en")]).toEqual([photo.name, ""]);
  const described = { ...block, items: [{ id: photo.id, visible: true, plain: {}, texts: { alt: { values: { en: "The dock" } } } }] };
  expect([alt(described, "es"), alt(described, "en")]).toEqual([photo.name, "The dock"]);
  expect(["IMG_2031", "foto.jpg", " Muelle "].map(altFromName)).toEqual(["", "", "Muelle"]);
});
test("fotos: una ficha por foto, sin las vacías ni las que ya no existen", () => {
  const base = page("site"), block = withPhotoItems(of(base, "site_photos"), media, WEB_LANGS), images = media.filter((m) => m.kind === "image");
  expect(block.items).toHaveLength(images.length);
  const [first, ...rest] = block.items!;
  const saved = of(save(base, { ...block, items: [{ ...first, texts: { alt: { values: {} } } }, ...rest, { ...first, id: "no-existe" }] }).page!, "site_photos");
  expect(saved.items!.map((i) => i.id)).toEqual(rest.map((i) => i.id));
});

test("un servicio que se sumó después llega una vez; si se quita, no regresa", () => {
  const initial = page("site"), services = of(structuredClone(initial), "site_services"), ids = (p: WebPage) => of(p, "site_services").items!.map((i) => i.id);
  const before = { ...initial, blocks: initial.blocks.map((b) => (b.type === "site_services" ? { ...services, features: undefined, items: services.items!.filter((i) => i.id !== "coworking") } : b)) };
  const now = withNewBlocks(before, initial);
  expect(ids(now).at(-1)).toBe("coworking");
  const removed = save(now, { ...of(now, "site_services"), items: of(now, "site_services").items!.filter((i) => i.id !== "coworking") }).page!;
  expect(ids(withNewBlocks(removed, initial))).not.toContain("coworking");
});
test("un texto inicial retirado se cambia por el nuevo; uno escrito a mano se respeta", () => {
  const initial = page("book"), engine = initial.blocks.find((b) => b.type === "engine")!;
  const saved = { ...initial, blocks: initial.blocks.map((b) => (b === engine ? { ...b, texts: { ...b.texts, cardText: { values: { ...b.texts.cardText.values, es: "En la siguiente pantalla confirmas tu habitación y dejas tus datos y una tarjeta en Cloudbeds, nuestro sistema seguro de reservas. No se cobra nada hasta que llegues.", en: "My own text" } } } } : b)) };
  const text = withNewBlocks(saved, initial).blocks.find((b) => b.type === "engine")!.texts.cardText.values;
  expect(text.es).toBe(engine.texts.cardText.values.es); expect(text.en).toBe("My own text");
});
test("ningún texto de la reserva le habla de Cloudbeds al huésped", () => {
  const engine = page("book").blocks.find((b) => b.type === "engine")!;
  expect(JSON.stringify([webStrings, engine.texts])).not.toMatch(/cloudbeds/i);
});
