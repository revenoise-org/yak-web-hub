import { client } from "@/client";
import { FONTS, type FontId } from "@/lib/hub/fonts";
import qrcode from "qrcode-generator";
import { flyerWords } from "./build";
import type { Flyer, FlyerStyle, Picture } from "./draw";
import { shortLink, type FlyerSettings } from "./settings";

/** Lo que se necesita para dibujar, ya cargado en el navegador. */
async function bitmap(url: string): Promise<Picture> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`No abre ${url}`);
  const image = await createImageBitmap(await r.blob());
  return { image, width: image.width, height: image.height, focus: [0.5, 0.42] };
}
async function drawing(url: string): Promise<Picture> {
  const image = new Image();
  image.src = url; await image.decode();
  return { image, width: image.naturalWidth, height: image.naturalHeight };
}
/** QR nítido del enlace, en el color de la marca y con su margen blanco. */
export function qrPicture(link: string, ink: string): Picture {
  const code = qrcode(0, "M");
  code.addData(link); code.make();
  const n = code.getModuleCount(), cell = 12, quiet = 3, side = (n + quiet * 2) * cell, canvas = document.createElement("canvas");
  canvas.width = canvas.height = side;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#ffffff"; c.fillRect(0, 0, side, side); c.fillStyle = ink;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (code.isDark(y, x)) c.fillRect((x + quiet) * cell, (y + quiet) * cell, cell, cell);
  return { image: canvas, width: side, height: side };
}

const photos = new Map<string, Promise<Picture | undefined>>();
/** Una foto que no abre no detiene el flyer: sale el color de la marca. */
const photo = (url?: string) => { if (!url) return undefined; if (!photos.has(url)) photos.set(url, bitmap(url).catch(() => { photos.delete(url); return undefined; })); return photos.get(url); };

export async function flyerStyle(s: FlyerSettings): Promise<FlyerStyle> {
  const css = getComputedStyle(document.documentElement), family = (id: FontId) => css.getPropertyValue(FONTS.find((f) => f.id === id)!.css).trim() || "sans-serif";
  const heading = family(client.fonts.heading), body = family(client.fonts.body), { colors } = client.flyers;
  await Promise.all([`700 40px ${heading}`, `800 40px ${heading}`, `500 40px ${body}`, `700 40px ${body}`].map((f) => document.fonts.load(f, "Añ1")));
  const [symbol, symbolDark, own] = await Promise.all([drawing(client.logos.symbol.dark), drawing(client.logos.symbol.light), s.qr === "own" && s.qrImage ? bitmap(s.qrImage).catch(() => undefined) : undefined]);
  return {
    heading, body, colors, symbol, symbolDark, call: s.call || flyerWords[s.lang].call, place: client.flyers.place, more: flyerWords[s.lang].more,
    ...(s.note && { note: s.note }), ...(s.link && { link: s.linkText || shortLink(s.link) }), ...(!s.link && s.linkText && { link: s.linkText }),
    qr: s.qr === "auto" && s.link ? qrPicture(s.link, colors.ink) : own,
  };
}
export async function withPhotos(f: Flyer<string>): Promise<Flyer> {
  const items = (list: { photo?: string }[]) => Promise.all(list.map(async (i) => ({ ...i, photo: await photo(i.photo) })));
  if (f.kind === "activity") return { ...f, item: (await items([f.item]))[0] } as Flyer;
  if (f.kind === "promo") return { ...f, item: (await items([f.item]))[0] } as Flyer;
  if (f.kind === "promos") return { ...f, cover: await photo(f.cover), items: await items(f.items) } as Flyer;
  if (f.kind === "day") return { ...f, cover: await photo(f.cover), day: { ...f.day, items: await items(f.day.items) } } as Flyer;
  return { ...f, cover: await photo(f.cover), days: await Promise.all(f.days.map(async (d) => ({ ...d, items: await items(d.items) }))) } as Flyer;
}
