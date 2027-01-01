import type { WebItem, WebPage } from "@/lib/data/types";
import { safeUrl } from "./edit";

/** Cada entrada del blog tiene su página dentro de esta. */
export const BLOG_PAGE = "blog";
export const postPath = (item: WebItem) => `${BLOG_PAGE}/${item.plain.slug}`;

/** Entradas con título y dirección, de la más nueva a la más vieja. Con `today`, las de fecha futura esperan su día. */
export function postsOf(content: { lists: { posts: WebPage["blocks"] } }, today?: string): WebItem[] {
  return content.lists.posts.flatMap((b) => (b.type === "posts_list" ? (b.items ?? []) : []))
    .filter((i) => i.plain.slug && Object.values(i.texts.name?.values ?? {}).some((v) => v?.trim()) && (!today || (i.plain.date ?? "") <= today))
    .toSorted((a, b) => (b.plain.date ?? "").localeCompare(a.plain.date ?? ""));
}
export const findPost = (posts: WebItem[], path: string) => posts.find((p) => postPath(p) === path);

export type Inline = { text: string; bold?: boolean; href?: string };
export type RichBlock = { type: "h" | "p"; parts: Inline[] } | { type: "ul"; items: Inline[][] };

/** **negritas** y [texto](enlace). Un enlace que no es seguro se queda como texto. */
function inline(line: string): Inline[] {
  const out: Inline[] = [];
  let at = 0;
  for (const m of line.matchAll(/\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    if (m.index > at) out.push({ text: line.slice(at, m.index) });
    out.push(m[1] ? { text: m[1], bold: true } : m[3] && safeUrl(m[3]) ? { text: m[2], href: m[3] } : { text: m[2] });
    at = m.index + m[0].length;
  }
  if (at < line.length) out.push({ text: line.slice(at) });
  return out;
}
/** El texto de una entrada: "## " es subtítulo, "- " es lista y un renglón vacío separa párrafos. Nunca lleva HTML. */
export function readRich(text: string): RichBlock[] {
  const out: RichBlock[] = [];
  let open: string[] = [];
  const close = () => { if (open.length) out.push({ type: "p", parts: inline(open.join("\n")) }); open = []; };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(), last = out.at(-1);
    if (!line) close();
    else if (/^#{1,3}\s/.test(line)) { close(); out.push({ type: "h", parts: inline(line.replace(/^#+\s+/, "")) }); }
    else if (/^[-*•]\s/.test(line)) { const wasOpen = open.length > 0; close(); const item = inline(line.slice(2).trim()); if (!wasOpen && last?.type === "ul") last.items.push(item); else out.push({ type: "ul", items: [item] }); }
    else open.push(line);
  }
  close();
  return out;
}

export const RICH_KINDS = ["h", "bold", "list", "link"] as const;
export type RichKind = (typeof RICH_KINDS)[number];
/** Un botón del editor: pone el formato en lo elegido y dice qué queda seleccionado. En subtítulos y listas, otra vez lo quita. */
export function formatRich(text: string, from: number, to: number, kind: RichKind, sample: string): { text: string; from: number; to: number } {
  if (kind === "bold" || kind === "link") {
    const word = text.slice(from, to) || sample, before = kind === "bold" ? "**" : "[", after = kind === "bold" ? "**" : "](https://)";
    const at = from + before.length, end = at + word.length;
    return { text: text.slice(0, from) + before + word + after + text.slice(to), ...(kind === "bold" ? { from: at, to: end } : { from: end + 2, to: end + after.length - 1 }) };
  }
  const start = text.lastIndexOf("\n", from - 1) + 1, next = text.indexOf("\n", to), stop = next < 0 ? text.length : next, mark = kind === "h" ? "## " : "- ";
  const lines = (text.slice(start, stop) || sample).split("\n"), off = lines.every((l) => l.startsWith(mark));
  const made = lines.map((l) => (off ? l.slice(mark.length) : mark + l.replace(/^(#{1,3}|[-*•])\s+/, ""))).join("\n");
  return { text: text.slice(0, start) + made + text.slice(stop), from: start, to: start + made.length };
}
