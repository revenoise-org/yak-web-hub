import type { Localized, Scene, WebBlock, WebItem, WebLang, WebPage } from "@/lib/data/types";
import { client } from "@/client";
import { AMENITIES, type RoomFeature } from "@/lib/web/house";
import { BARS, HOME, LEFT, RESTAURANTS, SIGHTS } from "@/client/map";
import { houseTexts } from "@/client/web-texts";
import { webStrings } from "@/lib/i18n/web";
import { NAV_PAGES, NAV_PLACES } from "@/lib/web/content";
import { WEEK } from "@/lib/web/table-form";
import { firstWords } from "@/lib/web/words";
import { WEB_LANGS } from "@/lib/web/langs";
import de from "./de";
import en, { type SeedTexts } from "./en";
import es from "./es";
import fr from "./fr";
import it from "./it";
import nl from "./nl";
import pt from "./pt";

type Key = keyof SeedTexts;
const text = (key: Key): Localized => ({ values: { en: en[key], es: es[key], fr: fr[key], de: de[key], nl: nl[key], pt: pt[key], it: it[key] } });
const each = (get: (lang: WebLang) => string): Localized => ({ values: Object.fromEntries(WEB_LANGS.map((l) => [l, get(l)])) });
/** También lo usan los ejemplos de la agenda. */
export const seedText = text;
const texts = (map: Record<string, Key>) => Object.fromEntries(Object.entries(map).map(([k, key]) => [k, text(key)]));

const block = (id: string, type: WebBlock["type"], map: Record<string, Key> = {}, extra: Partial<WebBlock> = {}): WebBlock =>
  ({ id, type, visible: true, texts: texts(map), media: {}, links: {}, ...extra });
const item = (id: string, map: Record<string, Key>, extra: Partial<WebItem> = {}): WebItem =>
  ({ id, visible: true, texts: texts(map), plain: {}, ...extra });
const page = (slug: string, title: Key, description: Key, blocks: WebBlock[]): WebPage =>
  ({ slug, seoTitle: text(title), seoDescription: text(description), blocks });
const titled = (slug: "activities" | "rooms" | "experiences" | "gallery" | "restaurant" | "groups" | "contact" | "book" | "blog" | "rules" | "privacy" | "cookies", blocks: WebBlock[]) =>
  page(slug, slug === "privacy" || slug === "cookies" ? `${slug}.title` : `${slug}.seo.title`, slug === "privacy" || slug === "cookies" ? `${slug}.text` : `${slug}.seo.text`, [block("title", "page_title", { title: `${slug}.title`, text: `${slug}.text` }), ...blocks]);

const pic = (id: string) => ({ mediaId: `foto-${id}` });
const activity = (id: "talent" | "mixology" | "party" | "karaoke" | "dance" | "dinner" | "yoga" | "pilates", extra: Partial<WebItem> = {}) =>
  item(id, { name: `act.${id}.n`, text: `act.${id}.t` }, { toConfirm: true, ...extra });
const room = (id: "mixed" | "female" | "private" | "suite", scene: Scene, photo: string, roomKind: "private" | "shared", features: RoomFeature[], more?: string) =>
  item(id, { name: `room.${id}.n`, text: `room.${id}.t` }, { toConfirm: true, scene, plain: { people: "", cloudbedsId: "", code: "" }, ...pic(photo), roomKind, features: [...features, "ac", "cleaning"], ...(more && { mediaIds: [`foto-${more}`] }) });
const tour = (id: "sunrise" | "sunset" | "private" | "sail" | "boat" | "rental", scene: Scene, price?: number) =>
  item(id, { name: `tour.${id}.n`, text: `tour.${id}.t`, priceNote: `tour.${id}.p`, button: "tour.button" }, { toConfirm: true, scene, plain: { link: "" }, ...(price && { price }) });
const question = (id: "vibe" | "solo" | "lagoon" | "times" | "age" | "pay" | "wifi" | "visit" | "where" | "rooms" | "included" | "tours" | "kitchen" | "safe" | "arrive") =>
  item(id, { question: `faq.${id}.q`, answer: `faq.${id}.a` }, { toConfirm: true });
const reason = (id: "people" | "water" | "work", scene: Scene, photo: string) => item(id, { name: `why.${id}.n`, text: `why.${id}.t` }, { scene, ...pic(photo) });
const clause = (id: "rules.times" | "rules.pay" | "rules.cancel" | "rules.drugs" | "rules.alcohol" | "rules.visits" | "rules.band" | "rules.damage" | "privacy.who" | "privacy.what" | "privacy.why" | "privacy.rights" | "cookies.needed" | "cookies.stats" | "cookies.change") =>
  item(id.replace(".", "-"), { title: `${id}.n`, text: `${id}.t` }, { toConfirm: true });

/** Contenido tomado de yakbacalar.com y adventurelab.mx el 2026-12-29. Lo que Yak debe revisar va "por confirmar". */
export const seedPages: WebPage[] = [
  page("home", "home.seo.title", "home.seo.text", [
    block("hero", "hero", { title: "home.hero.title", text: "home.hero.text" }, { scene: "sunrise", media: { image: "foto-baile" } }),
    block("direct", "direct", { title: "home.direct.title", text: "home.direct.text" }),
    // El camino: por qué aquí, dónde duermo, con quién estoy, qué hago, qué incluye, mis dudas y cómo llego.
    block("reasons", "reasons", { title: "home.reasons.title" }, { items: [reason("people", "night", "lounge"), reason("water", "sunrise", "amanecer-paddle"), reason("work", "lagoon", "casa")] }),
    block("rooms", "rooms_preview", { title: "home.rooms.title", text: "home.rooms.text", button: "home.rooms.button" }, { toConfirm: true }),
    block("reviews", "reviews", { title: "home.reviews.title" }, {
      items: ["1", "2", "3"].map((n) => ({ id: `example-${n}`, visible: true, example: true, texts: {}, plain: { quote: "Reseña de ejemplo. Cámbiala por una real, con su fuente.", author: "Nombre", source: "Google", url: "" } })),
    }),
    block("activities", "activities_preview", { title: "home.activities.title", text: "home.activities.text", button: "home.activities.button" }),
    block("agenda", "agenda_preview", { title: "home.agenda.title", button: "home.agenda.button" }),
    block("lagoon", "lagoon", { title: "home.lagoon.title", text: "home.lagoon.text" }, { scene: "lagoon", media: { image: "foto-casa" } }),
    block("tours", "tours_preview", { title: "home.tours.title", text: "home.tours.text", button: "home.tours.button" }),
    block("amenities", "amenities", { title: "home.amenities.title", text: "home.amenities.text" }, { toConfirm: true }),
    block("faq", "faq", { title: "home.faq.title" }, { items: (["vibe", "solo", "lagoon", "times", "age", "pay", "wifi", "visit"] as const).map(question) }),
    block("location", "location", { title: "home.location.title", text: "home.location.text", button: "home.location.button" }, { toConfirm: true }),
    block("blog", "posts_preview", { title: "home.blog.title", button: "home.blog.button" }),
  ]),
  titled("activities", [block("agenda", "agenda", { title: "agenda.title", text: "agenda.text" }), block("list", "activities_list", {}, {
    items: [
      activity("talent", { days: [1], scene: "night", ...pic("talento") }), activity("mixology", { days: [2], scene: "table", ...pic("bar") }), activity("party", { days: [3], time: "20:00", price: 0, scene: "night", ...pic("fiesta") }),
      activity("karaoke", { scene: "night", ...pic("karaoke") }), activity("dance", { scene: "night", ...pic("pista") }), activity("dinner", { scene: "table", ...pic("mesa") }), activity("yoga", { scene: "sunrise", ...pic("yoga") }), activity("pilates", { scene: "lagoon", ...pic("muelle-clase") }),
    ],
  })]),
  titled("rooms", [block("list", "rooms_list", {}, { items: [room("mixed", "room", "cuarto-mixto", "shared", ["lagoon", "shared_bath"]), room("female", "room", "cuarto-femenino", "shared", ["lagoon", "shared_bath", "women"]), room("private", "lagoon", "cuarto-privado", "private", ["lagoon", "private_bath"], "cuarto-privado-2"), room("suite", "sunrise", "suite", "private", ["lagoon", "private_bath"])] })]),
  titled("experiences", [block("list", "tours_list", {}, {
    items: [{ ...tour("sunrise", "sunrise", 690), ...pic("amanecer-paddle") }, tour("sunset", "paddle", 600), tour("sail", "lagoon"), tour("boat", "lagoon"), tour("private", "paddle", 2100), { ...tour("rental", "paddle", 250), ...pic("casa") }],
  })]),
  titled("gallery", [block("photos", "gallery", {}, {
    items: ([["dock", "sunrise", "yoga"], ["lagoon", "lagoon", "casa"], ["night", "night", "fiesta"], ["room", "room", "cuarto-privado-2"], ["table", "table", "mesa"], ["paddle", "paddle", "amanecer-paddle"]] as const).map(([id, scene, photo]) => item(id, { caption: `gal.${id}` }, { scene, ...pic(photo) })),
  })]),
  titled("restaurant", [
    block("promos", "promos", { title: "promos.title" }),
    block("menu", "menu", { title: "menu.title", text: "menu.text", button: "menu.button" }, { scene: "table", media: { image: "foto-bar" }, toConfirm: true, items: [], facts: { openTime: "", closeTime: "" }, links: { menu: "https://toteat.app/r/mx/The-Yak-Lake-House/9910/checkin/menu" } }),
    block("table", "table_form", { title: "table.title", text: "table.text" }, { facts: { fromTime: "", untilTime: "", maxPeople: "" }, features: WEEK.map(String) }),
  ]),
  titled("groups", [block("groups", "groups", { title: "groups.block.title", text: "groups.block.text", button: "groups.block.button" }, { scene: "night", media: { image: "foto-lounge" }, links: { button: "https://rsv.yakbacalar.com/hello" } })]),
  titled("contact", [
    block("contact", "contact", { title: "contact.block.title", text: "contact.block.text" }),
    block("location", "location", { title: "home.location.title", text: "home.location.text", button: "home.location.button" }, { toConfirm: true }),
  ]),
  page("faq", "faqpage.seo.title", "faqpage.seo.text", [
    block("title", "page_title", { title: "faqpage.title", text: "faqpage.text" }),
    block("more", "faq_list", {}, { items: (["where", "rooms", "included", "tours", "kitchen", "safe", "arrive"] as const).map(question) }),
  ]),
  titled("book", [block("engine", "engine", { cardTitle: "engine.title", cardText: "engine.text", button: "engine.button" })]),
  titled("blog", [block("list", "posts_list", {}, { items: [] })]),
  titled("rules", [block("rules", "legal", {}, { items: [clause("rules.times"), clause("rules.pay"), clause("rules.cancel"), clause("rules.drugs"), clause("rules.alcohol"), clause("rules.visits"), clause("rules.band"), clause("rules.damage")] })]),
  titled("privacy", [block("legal", "legal", {}, { items: [clause("privacy.who"), clause("privacy.what"), clause("privacy.why"), clause("privacy.rights")] })]),
  titled("cookies", [block("legal", "legal", {}, { items: [clause("cookies.needed"), clause("cookies.stats"), clause("cookies.change")] })]),
  page("site", "home.seo.title", "home.seo.text", [block("links", "site", {}, {
    facts: { checkIn: client.business.checkIn, checkOut: client.business.checkOut, street: client.address.street, postalCode: client.address.postalCode, city: client.address.city, region: client.address.region, phone: "", email: "", businessName: client.name, businessType: client.business.type, priceRange: "", geo: "" },
    links: {
      whatsapp: "https://rsv.yakbacalar.com/hello",
      instagram: "https://www.instagram.com/theyaklakehouse/",
      facebook: "https://www.facebook.com/theyaklakehouse/",
      tiktok: "https://www.tiktok.com/@theyaklakehouse",
      youtube: "", tripadvisor: "", google: "",
      map: "https://www.google.com/maps/search/?api=1&query=The+Yak+Lake+House+Bacalar",
      booking: "https://hotels.cloudbeds.com/es/reservation/wIqNKR",
    },
  }), block("services", "site_services", {}, {
    items: [...AMENITIES, "coworking" as const].map((id) => ({ id, visible: true, texts: { name: each((l) => webStrings[l].amenities[id]) }, plain: { icon: id === "coworking" ? "laptop" : id } })),
    // Servicios que se sumaron después: llegan una sola vez a una lista ya guardada.
    features: ["coworking"],
  }),
  block("map", "site_map", {}, {
    texts: { mapAlt: each((l) => houseTexts[l].mapAlt) }, facts: { homeX: String(HOME.x), homeY: String(HOME.y) },
    items: [
      ...SIGHTS.map(({ id, x, y }) => ({ id, visible: true, texts: { name: each((l) => houseTexts[l].places[id]) }, plain: { kind: "sight", x: String(x), y: String(y), ...(LEFT.includes(id) && { side: "left" }) } })),
      ...([["restaurant", RESTAURANTS], ["bar", BARS]] as const).flatMap(([kind, list]) => list.map(([name, x, y], i) => ({ id: `${kind}-${i + 1}`, visible: true, texts: { name: each(() => name) }, plain: { kind, x: String(x), y: String(y) } }))),
    ],
  }),
  block("words", "site_words", {}, { texts: firstWords(each) }), block("photos", "site_photos", {}, { items: [] }), block("look", "site_look", {}, { off: true }),
  block("frame", "site_frame", {}, {
    texts: { title: each((l) => houseTexts[l].goodbye), text: each((l) => houseTexts[l].about) },
    items: NAV_PAGES.map((id) => ({ id, visible: true, texts: { name: each((l) => webStrings[l].nav[id]) }, plain: {}, /* Las dudas van solo en el pie. */ features: id === "faq" ? ["footer"] : [...NAV_PLACES] })),
  })]),
];
