import type { WebItem } from "@/lib/data/types";
import type { SiteContent } from "@/lib/data/web";
import { webStrings } from "@/lib/i18n/web";
import { addressLine } from "./config";
import { pickText } from "./localized";
import { BLOG_PAGE, postPath, postsOf } from "./posts";
import { roomPath, roomsOf } from "./rooms";
import { absolute } from "./seo";

const LANG = "en";
const one = (s: string) => s.replace(/\s+/g, " ").trim();
const say = (item: Pick<WebItem, "texts">, key: string) => one(pickText(item.texts[key], LANG));

/** Contenido de /llms.txt: un solo texto, en inglés, con lo que una IA necesita para recomendar la casa sin inventar. */
export function aiGuide([home, faq]: SiteContent[], today: string): string {
  const { site, services } = home, t = webStrings[LANG], rooms = roomsOf(home), posts = postsOf(home, today);
  const items = (blocks: SiteContent["lists"]["rooms"]) => blocks.flatMap((b) => (b.type.endsWith("_list") || b.type === "faq" ? (b.items ?? []) : []));
  const list = (title: string, lines: string[]) => (lines.length ? `## ${title}\n\n${lines.map((l) => `- ${l}`).join("\n")}\n` : "");
  const link = (name: string, slug: string, text = "") => `[${name}](${absolute(LANG, slug)})${text && `: ${text}`}`;
  const facts = [["Address", addressLine(site)], ["Check-in", site.checkIn], ["Check-out", site.checkOut], ["Amenities", services.filter((s) => s.visible).map((s) => say(s, "name")).join(", ")], ["Phone", site.phone], ["Email", site.email], ["Price range", site.priceRange]];
  const questions = [...items(home.lists.faq), ...items(faq.page?.blocks ?? [])];
  return [
    `# ${site.businessName}\n\n> ${one(pickText(home.page?.seoDescription, LANG))}\n`,
    list("Facts", facts.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`)),
    list("Rooms", rooms.map((r) => link(say(r, "name"), roomPath(r, rooms, LANG), say(r, "text")))),
    list("Weekly activities", items(home.lists.activities).map((a) => `${say(a, "name")}: ${say(a, "text")}`)),
    list("Tours", items(home.lists.experiences).map((e) => `${say(e, "name")}: ${say(e, "text")}${e.price ? ` ${e.price} MXN ${say(e, "priceNote")}.` : ""}`)),
    questions.length ? `## Questions and answers\n\n${questions.map((q) => `### ${say(q, "question")}\n\n${say(q, "answer")}\n`).join("\n")}` : "",
    list("Pages", [...(["book", "rooms", "activities", "experiences", "restaurant", "groups", "faq", "rules", "contact"] as const).map((p) => link(t.nav[p], p)), ...(posts.length ? [link(t.nav.blog, BLOG_PAGE), ...posts.map((p) => link(say(p, "name"), postPath(p)))] : [])]),
  ].filter(Boolean).join("\n");
}
