import { ART, type ArtId } from "./art";

/** Dibujo de los flyers en video. Cada cuadro depende solo del segundo `t`: la vista previa y el archivo salen idénticos. */
export const WIDTH = 1080, HEIGHT = 1920, FPS = 30;
/** Margen a los lados, y hasta dónde bajan los textos: más abajo los tapan los botones de las historias. */
const M = 80, TOP = 210, BOTTOM = 1680, INNER = WIDTH - M * 2;

export type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export interface Picture { image: CanvasImageSource; width: number; height: number; /** Qué parte se conserva al recortar, de 0 a 1. */ focus?: [number, number] }
export interface FlyerItem<P = Picture> { time: string; name: string; /** Talento, temática. */ who?: string; price?: string; night?: boolean; photo?: P }
export interface FlyerDay<P = Picture> { /** "Wednesday". */ weekday: string; /** "Wed". */ short: string; /** "January 6". */ date: string; items: FlyerItem<P>[] }
/** `P`: la foto ya cargada, o su dirección mientras no se dibuja. */
export type Flyer<P = Picture> =
  | { kind: "activity"; item: FlyerItem<P>; /** "Wednesday, January 6". */ when: string }
  | { kind: "day"; day: FlyerDay<P>; /** Una sola foto todo el video. Sin ella van pasando las de sus actividades. */ cover?: P }
  | { kind: "promo"; item: PromoItem<P> }
  | { kind: "promos"; title: string; range: string; items: PromoItem<P>[]; /** Una sola foto todo el video. */ cover?: P }
  | { kind: "week"; title: string; range: string; days: FlyerDay<P>[]; cover?: P };
export type PromoBack = "main" | "warm" | "accent" | "night";
export interface PromoItem<P = Picture> { name: string; /** "Every day". */ when: string; /** Todos sus horarios en una frase. */ time: string; /** Cada horario. */ times: string[]; /** El sello: precio o "2x1". */ badge?: string; text?: string; /** "Until January 31". */ until?: string; photo?: P; /** Sin foto: uno o dos dibujos. */ art: ArtId[]; /** Color del fondo del dibujo. "night": todo el flyer va en oscuro. */ back: PromoBack }
export interface FlyerStyle {
  heading: string; body: string;
  colors: { paper: string; white: string; ink: string; main: string; warm: string; accent: string };
  /** Símbolo para fondo claro y para fondo oscuro. */ symbol: Picture; symbolDark: Picture;
  /** La invitación y el lugar. */ call: string; place: string; /** Enlace, como se lee. */ link?: string; /** Dirección o aviso. */ note?: string; /** Cuadrado, con su margen blanco. */ qr?: Picture; /** "+2 more". */ more: (n: number) => string;
}

const INTRO = 1.8, PER_DAY = 2.1, BOARD = 5;
export function durationOf(f: Flyer | Flyer<string>): number {
  if (f.kind === "activity" || f.kind === "promo") return 8;
  if (f.kind === "promos") return Math.min(13, Math.max(8, 2 + f.items.length * 1.8));
  if (f.kind === "day") return Math.min(12, Math.max(8, 2 + f.day.items.length * 2));
  return INTRO + f.days.length * PER_DAY + BOARD;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => 1 - (1 - clamp(n)) ** 4;
const swing = (n: number) => { const x = clamp(n); return x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2; };
/** Avance de 0 a 1 entre `from` y `from + length`. */
const at = (t: number, from: number, length = 0.7) => ease((t - from) / length);

/** La entrada: la foto está desde el primer cuadro y todo lo demás aparece junto. En historias la gente pasa rápido. */
const enter = (t: number) => clamp(t / 0.35);
/** Cuándo empieza a pasar de una actividad a otra. */
const FIRST = 0.8;

function photo(c: Ctx, p: Picture | undefined, x: number, y: number, w: number, h: number, zoom = 1, radius: number | number[] = 0, fallback = "#74b4b6") {
  c.save();
  c.beginPath(); c.roundRect(x, y, w, h, radius); c.clip();
  if (!p) { c.fillStyle = fallback; c.fillRect(x, y, w, h); }
  else {
    const scale = Math.max(w / p.width, h / p.height) * zoom, [fx, fy] = p.focus ?? [0.5, 0.5], sw = w / scale, sh = h / scale;
    c.drawImage(p.image, (p.width - sw) * fx, (p.height - sh) * fy, sw, sh, x, y, w, h);
  }
  c.restore();
}
/** Parte en renglones y baja el tamaño hasta que cabe. */
function fit(c: Ctx, text: string, font: (size: number) => string, width: number, size: number, lines: number, least = 30) {
  for (let s = size; ; s -= 2) {
    c.font = font(s);
    const out: string[] = [];
    for (const word of text.split(" ")) {
      const next = out.length ? `${out.at(-1)} ${word}` : word;
      if (out.length && c.measureText(next).width <= width) out[out.length - 1] = next; else out.push(word);
    }
    if ((out.length <= lines && out.every((l) => c.measureText(l).width <= width)) || s <= least) return { size: s, lines: out.slice(0, lines) };
  }
}
/** Texto que sube desde su renglón. */
function rise(c: Ctx, text: string, x: number, y: number, size: number, k: number, align: CanvasTextAlign = "left") {
  if (k <= 0) return;
  c.save();
  c.beginPath(); c.rect(0, y - size * 1.05, WIDTH, size * 1.4); c.clip();
  c.globalAlpha *= clamp(k * 1.6); c.textAlign = align; c.textBaseline = "alphabetic";
  c.fillText(text, x, y + (1 - k) * size);
  c.restore();
}
function pill(c: Ctx, text: string, x: number, y: number, k: number, font: string, back: string, ink: string, h = 76) {
  c.save(); c.font = font;
  const w = c.measureText(text).width + h;
  c.beginPath(); c.roundRect(x, y, w * k, h, h / 2); c.clip();
  c.fillStyle = back; c.fillRect(x, y, w, h);
  c.fillStyle = ink; c.textBaseline = "middle"; c.textAlign = "left"; c.fillText(text, x + h / 2, y + h / 2 + 3);
  c.restore();
  return w;
}
function mark(c: Ctx, p: Picture, right: number, bottom: number, height: number, k = 1) {
  const w = (p.width / p.height) * height;
  c.save(); c.globalAlpha *= k; c.drawImage(p.image, right - w, bottom - height, w, height); c.restore();
}
const QR = 232, CALL = 88;
/** Alto de la acción, para que lo de arriba le deje lugar. */
const footPlan = (s: FlyerStyle) => ({ height: s.qr ? QR : CALL + (s.link ? 72 : 0) });
/** La acción: invitación y enlace a la izquierda, QR a la derecha. Termina en `BOTTOM`, donde nada la tapa. */
function foot(c: Ctx, s: FlyerStyle, dark: boolean, k: number) {
  const top = BOTTOM - footPlan(s).height, inner = CALL + (s.link ? 72 : 0), y = top + (footPlan(s).height - inner) / 2;
  c.save(); c.globalAlpha *= k;
  pill(c, s.call, M, y, 1, `700 40px ${s.heading}`, dark ? s.colors.warm : s.colors.ink, dark ? s.colors.ink : s.colors.white, CALL);
  if (s.link) {
    const font = (n: number) => `700 ${n}px ${s.body}`, one = fit(c, s.link, font, INNER - (s.qr ? QR + 60 : 0), 44, 1, 24);
    c.font = font(one.size); c.fillStyle = dark ? s.colors.white : s.colors.ink; c.textBaseline = "alphabetic"; c.textAlign = "left"; c.fillText(one.lines[0], M, y + inner - 6);
  }
  if (s.qr) photo(c, s.qr, WIDTH - M - QR, top, QR, QR, 1, 24);
  c.restore();
}
/** La marca: símbolo, lugar y nota, aparte y bajo una línea. Va hasta abajo porque no pasa nada si un botón la tapa. */
function brand(c: Ctx, s: FlyerStyle, dark: boolean, k: number) {
  const y = BOTTOM + 44, mid = y + 82, high = 68, wide = (s.symbol.width / s.symbol.height) * high, x = M + wide + 32, width = WIDTH - M - x;
  const font = (n: number) => `500 ${n}px ${s.body}`, note = s.note ? fit(c, s.note, font, width, 28, 2, 22) : { size: 28, lines: [] }, step = note.size * 1.35, first = mid + 12 - (note.lines.length * step) / 2;
  c.save(); c.globalAlpha *= k;
  c.fillStyle = `${s.colors.main}80`; c.fillRect(M, y, INNER, 3);
  mark(c, dark ? s.symbolDark : s.symbol, M + wide, mid + high / 2, high);
  c.fillStyle = dark ? s.colors.white : s.colors.ink; c.textBaseline = "alphabetic"; c.textAlign = "left";
  c.font = `700 32px ${s.body}`; c.fillText(s.place, x, first);
  c.font = font(note.size); note.lines.forEach((l, i) => c.fillText(l, x, first + 4 + (i + 1) * step));
  c.restore();
}

function activity(c: Ctx, f: Extract<Flyer, { kind: "activity" }>, s: FlyerStyle, t: number) {
  const { item } = f, dark = !!item.night, { colors } = s, ink = dark ? colors.white : colors.ink, zoom = 1.12 - 0.1 * ease(t / 8);
  const title = fit(c, item.name.toUpperCase(), (n) => `800 ${n}px ${s.heading}`, INNER, 190, 2, 70);
  const sub = [item.who, item.price].filter(Boolean) as string[], line = title.size * 1.02;
  // El bloque de texto se arma de abajo hacia arriba: así nunca se encima con el pie.
  const base = BOTTOM - footPlan(s).height - 72, subTop = base - (sub.length - 1) * 58, timeY = subTop - 76, lastTitle = timeY - 104, firstTitle = lastTitle - (title.lines.length - 1) * line, pillY = firstTitle - title.size * 0.8 - 120;
  if (dark) {
    // La foto termina detrás del título: las caras quedan limpias y el velo solo cubre el texto.
    const end = pillY + 420;
    c.fillStyle = colors.ink; c.fillRect(0, 0, WIDTH, HEIGHT);
    photo(c, item.photo, 0, 0, WIDTH, end, zoom, 0, colors.ink);
    const g = c.createLinearGradient(0, pillY - 180, 0, end);
    g.addColorStop(0, `${colors.ink}00`); g.addColorStop(0.5, `${colors.ink}c0`); g.addColorStop(1, colors.ink);
    c.fillStyle = g; c.fillRect(0, pillY - 180, WIDTH, end - pillY + 182);
  } else {
    c.fillStyle = colors.paper; c.fillRect(0, 0, WIDTH, HEIGHT);
    photo(c, item.photo, 0, 0, WIDTH, pillY + 38, zoom, 0, colors.main);
  }
  c.globalAlpha = enter(t);
  const when = fit(c, f.when, (n) => `700 ${n}px ${s.body}`, INNER - 76, 38, 1, 24);
  pill(c, when.lines[0], M, pillY, 1, `700 ${when.size}px ${s.body}`, colors.accent, colors.ink);
  c.fillStyle = ink; c.font = `800 ${title.size}px ${s.heading}`;
  title.lines.forEach((l, i) => rise(c, l, M - 4, firstTitle + i * line, title.size, 1));
  c.font = `700 76px ${s.heading}`; c.fillStyle = dark ? colors.warm : colors.ink; rise(c, item.time, M, timeY, 76, 1);
  c.fillStyle = ink; sub.forEach((x, i) => { const one = fit(c, x, (n) => `500 ${n}px ${s.body}`, INNER, 44, 1, 26); rise(c, one.lines[0], M, subTop + i * 58, one.size, 1); });
  foot(c, s, dark, 1); brand(c, s, dark, 1);
}

/** El fondo de los dibujos: sol o luna, laguna y destellos. */
function scene(c: Ctx, f: PromoItem, s: FlyerStyle, t: number, h: number) {
  const { colors } = s, back = f.back === "night" ? "#54417a" : colors[f.back], sun = f.back === "warm" ? colors.white : colors.warm, water = f.back === "main" ? "#4f979b" : colors.main, tall = h / 980;
  c.save(); c.beginPath(); c.rect(0, 0, WIDTH, h); c.clip();
  c.fillStyle = back; c.fillRect(0, 0, WIDTH, h);
  const cx = 500, cy = h * 0.55, big = h * 0.4;
  for (const [grow, alpha] of [[1.32, "30"], [1.15, "50"], [1, "ff"]] as const) { c.fillStyle = `${sun}${alpha}`; c.beginPath(); c.arc(cx, cy, big * grow + Math.sin(t * 0.9 + grow * 5) * 6, 0, Math.PI * 2); c.fill(); }
  for (const [x, up, r, p] of [[120, 300, 20, 0], [880, 250, 26, 1.6], [960, 470, 15, 3], [90, 560, 14, 4], [770, 150, 13, 2.3], [250, 190, 13, 5]]) {
    const y = up * tall, k = r * (0.7 + 0.3 * Math.sin(t * 2.2 + p)); c.fillStyle = colors.white; c.beginPath(); c.moveTo(x, y - k); c.quadraticCurveTo(x, y, x + k, y); c.quadraticCurveTo(x, y, x, y + k); c.quadraticCurveTo(x, y, x - k, y); c.quadraticCurveTo(x, y, x, y - k); c.fill();
  }
  const low = Math.max(0.6, Math.min(1, tall));
  [[150, `${water}99`, 0.6], [104, water, -0.9]].forEach(([up, color, speed], i) => {
    c.fillStyle = color as string; c.beginPath(); c.moveTo(0, h);
    for (let x = 0; x <= WIDTH; x += 20) c.lineTo(x, h - (up as number) * low + Math.sin(x / 110 + t * (speed as number) + i * 2) * 15);
    c.lineTo(WIDTH, h); c.fill();
  });
  const two = f.art.length > 1, size = ((h - 190 * low) / 690) * (two ? 0.78 : 0.9), apart = Math.min(175, size * 260);
  f.art.slice(0, 2).forEach((id, i) => { c.save(); c.translate(two ? 465 + (i ? apart : -apart) : cx - 40, h - 84 * low - (two && i ? 18 : 0) + Math.sin(t * 1.4 + i) * 5); c.scale(size, size); ART[id](c, t + i, s.heading); c.restore(); });
  c.restore();
}
const stamp = (c: Ctx, s: FlyerStyle, text: string, x: number, y: number, R: number, t: number, dark: boolean) => {
  const { colors } = s, font = (n: number) => `800 ${n}px ${s.heading}`, one = fit(c, text, font, R * 1.62, R * 0.73, 2, R * 0.2), step = one.size * 0.95;
  c.save(); c.translate(x, y); c.rotate(-0.13 + Math.sin(t * 1.7) * 0.035);
  c.fillStyle = dark ? colors.warm : colors.ink; c.beginPath();
  for (let i = 0; i <= 120; i++) { const a = (i / 120) * Math.PI * 2, r = R + Math.cos(a * 14) * R * 0.05; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.fill(); c.font = font(one.size); c.fillStyle = dark ? colors.ink : colors.warm; c.textAlign = "center"; c.textBaseline = "middle"; one.lines.forEach((l, i) => c.fillText(l, 0, one.size * 0.05 + (i - (one.lines.length - 1) / 2) * step)); c.restore();
};
/** Uno o dos horarios van cada uno en su renglón; tres o cuatro, de dos en dos. Ninguno se corta. */
function hoursLines(c: Ctx, times: string[], s: FlyerStyle) {
  const per = times.length > 2 ? 2 : 1, lines = Array.from({ length: Math.ceil(times.length / per) }, (_, i) => times.slice(i * per, (i + 1) * per).join("  ·  "));
  let size = lines.length > 1 ? 68 : 76;
  for (c.font = `700 ${size}px ${s.heading}`; size > 30 && lines.some((l) => c.measureText(l).width > INNER); c.font = `700 ${size}px ${s.heading}`) size -= 2;
  return { size, lines };
}
/** Promoción: la misma composición que una actividad, con el precio en un sello. Con foto o con dibujo. */
function promo(c: Ctx, f: PromoItem, s: FlyerStyle, t: number) {
  const dark = f.back === "night", { colors } = s, ink = dark ? colors.white : colors.ink, body = (n: number) => `500 ${n}px ${s.body}`;
  const detail = f.text ? fit(c, f.text, body, INNER, 44, 2, 30) : undefined, sub = [...(detail?.lines ?? []), ...(f.until ? [f.until] : [])];
  const title = fit(c, f.name.toUpperCase(), (n) => `800 ${n}px ${s.heading}`, INNER, sub.length > 2 ? 150 : 168, 2, 60), line = title.size * 1.0;
  const base = BOTTOM - footPlan(s).height - 76, subTop = base - Math.max(0, sub.length - 1) * 56, timeY = subTop - (sub.length ? 78 : 0), hours = hoursLines(c, f.times, s), lastTitle = timeY - (hours.lines.length - 1) * hours.size * 1.12 - hours.size - 40, firstTitle = lastTitle - (title.lines.length - 1) * line, edge = Math.min(980, firstTitle - title.size * 0.8 - 96);
  c.fillStyle = dark ? colors.ink : colors.paper; c.fillRect(0, 0, WIDTH, HEIGHT);
  if (f.photo) photo(c, f.photo, 0, 0, WIDTH, edge, 1.12 - 0.1 * ease(t / 8), 0, colors.main); else scene(c, f, s, t, edge);
  c.globalAlpha = enter(t);
  const when = fit(c, f.when, (n) => `700 ${n}px ${s.body}`, INNER - 76, 38, 1, 24);
  pill(c, when.lines[0], M, edge - 38, 1, `700 ${when.size}px ${s.body}`, colors.accent, colors.ink);
  if (f.badge) stamp(c, s, f.badge, WIDTH - M - 122, edge - 98, 142, t, dark);
  c.fillStyle = ink; c.font = `800 ${title.size}px ${s.heading}`;
  title.lines.forEach((l, i) => rise(c, l, M - 4, firstTitle + i * line, title.size, 1));
  c.font = `700 ${hours.size}px ${s.heading}`; c.fillStyle = dark ? colors.warm : colors.ink; hours.lines.forEach((l, i) => rise(c, l, M, timeY - (hours.lines.length - 1 - i) * hours.size * 1.12, hours.size, 1));
  c.fillStyle = ink; sub.forEach((x, i) => { const size = detail && i < detail.lines.length ? detail.size : 40; c.font = body(size); rise(c, x, M, subTop + i * 56, size, 1); });
  foot(c, s, dark, 1); brand(c, s, dark, 1);
}
/** Todas las promos juntas: arriba van pasando sus fotos o dibujos, y se marca la que toca. */
function promos(c: Ctx, f: Extract<Flyer, { kind: "promos" }>, s: FlyerStyle, t: number) {
  const { items } = f, count = items.length, { colors } = s, ink = colors.ink, foots = footPlan(s).height;
  c.fillStyle = colors.paper; c.fillRect(0, 0, WIDTH, HEIGHT);
  const title = fit(c, f.title.toUpperCase(), (n) => `800 ${n}px ${s.heading}`, INNER, 150, 1, 60), h = Math.min(820, Math.max(440, BOTTOM - foots - 172 - title.size * 0.72 - count * 150)), now = turn(t, FIRST, durationOf(f), count), k = now.n > 0 ? swing(now.k) : 1;
  const top = (n: number, dx: number) => { c.save(); c.beginPath(); c.rect(0, 0, WIDTH, h); c.clip(); c.translate(dx, 0); if (items[n].photo) photo(c, items[n].photo, 0, 0, WIDTH, h, 1.04, 0, colors.main); else scene(c, items[n], s, t, h); c.restore(); };
  if (f.cover) photo(c, f.cover, 0, 0, WIDTH, h, 1.02 + 0.008 * t, 0, colors.main);
  else { if (k < 1) top(now.n - 1, -k * WIDTH); top(now.n, (1 - k) * WIDTH); }
  const titleY = h + 96 + title.size * 0.72;
  c.globalAlpha = enter(t);
  pill(c, f.range, M, h - 38, 1, `700 38px ${s.body}`, colors.accent, colors.ink);
  c.fillStyle = ink; c.font = `800 ${title.size}px ${s.heading}`; rise(c, title.lines[0], M - 4, titleY, title.size, 1);
  const from = titleY + 46, row = Math.min(164, (BOTTOM - foots - 30 - from) / count), big = Math.min(52, row * 0.4), small = Math.min(35, row * 0.28), R = row * 0.4, x = M + R * 2 + 28;
  items.forEach((item, i) => {
    const on = now.n === i && t > FIRST ? swing(now.k) : now.n === i + 1 ? 1 - swing(now.k) : 0, y = from + i * row, mid = y + row / 2;
    c.save();
    if (on > 0) { c.save(); c.globalAlpha *= on; c.fillStyle = `${colors.main}55`; c.beginPath(); c.roundRect(M - 32, y + 5, INNER + 64, row - 10, 26); c.fill(); c.restore(); }
    c.save(); c.beginPath(); c.arc(M + R, mid, R, 0, Math.PI * 2); c.clip();
    if (item.photo) photo(c, item.photo, M, mid - R, R * 2, R * 2, 1, 0, colors.main);
    else { c.fillStyle = item.back === "night" ? "#54417a" : colors[item.back]; c.fillRect(M, mid - R, R * 2, R * 2); const size = R * 0.00212; c.translate(M + R, mid + R * 0.68); c.scale(size, size); ART[item.art[0]](c, t, s.heading); }
    c.restore();
    let right = WIDTH - M;
    if (item.badge) { const font = (n: number) => `800 ${n}px ${s.heading}`, one = fit(c, item.badge, font, 220, big, 1, 26); c.font = font(one.size); const w = c.measureText(one.lines[0]).width; c.fillStyle = ink; c.textAlign = "right"; c.textBaseline = "middle"; c.fillText(one.lines[0], right, mid + 3); c.textAlign = "left"; right -= w + 28; }
    c.fillStyle = ink; c.textBaseline = "alphabetic";
    const font = (n: number) => `500 ${n}px ${s.body}`, sentence = `${item.when} · ${item.time}`;
    // Con varios horarios, los días van en un renglón y las horas en otro si juntos no caben.
    c.font = font(small * 0.8);
    const subs = item.times.length > 1 && c.measureText(sentence).width > right - x ? [item.when, item.time] : [sentence], step = small * 0.95, nameY = mid - small * (subs.length > 1 ? 0.62 : 0.28);
    const name = fit(c, item.name, (n) => `700 ${n}px ${s.heading}`, right - x, subs.length > 1 ? big * 0.76 : big, 1, 26); c.fillText(name.lines[0], x, nameY);
    c.globalAlpha *= 0.86;
    subs.forEach((l, n) => { const one = fit(c, l, font, right - x, subs.length > 1 ? small * 0.84 : small, 1, 16); c.fillText(one.lines[0], x, nameY + small * (subs.length > 1 ? 1.1 : 1.4) + n * step); });
    c.restore();
  });
  foot(c, s, false, 1); brand(c, s, false, 1);
}

/** Cuál va al frente y cuánto lleva entrando, para repartir el tiempo entre varias. */
function turn(t: number, from: number, until: number, count: number) {
  const each = (until - from) / count, n = Math.min(count - 1, Math.max(0, Math.floor((t - from) / each)));
  return { n, k: clamp((t - from - n * each) / 0.6), local: t - from - n * each, each };
}

function oneDay(c: Ctx, f: Extract<Flyer, { kind: "day" }>, s: FlyerStyle, t: number) {
  const { day } = f, items = day.items.slice(0, 8), count = items.length, dark = items.some((i) => i.night), { colors } = s, ink = dark ? colors.white : colors.ink;
  c.fillStyle = dark ? colors.ink : colors.paper; c.fillRect(0, 0, WIDTH, HEIGHT);
  const foots = footPlan(s).height, title = fit(c, day.weekday.toUpperCase(), (n) => `800 ${n}px ${s.heading}`, INNER, 168, 1, 60);
  // La foto cede lugar para que los renglones se lean.
  const photoH = Math.min(900, Math.max(400, BOTTOM - foots - 172 - title.size * 0.72 - count * 142)), now = turn(t, FIRST, durationOf(f), count);
  // Las que no tienen foto toman la de otra del mismo día.
  const shot = (i: number) => items[i].photo ?? items.find((x) => x.photo)?.photo, zoom = (local: number) => 1.02 + 0.03 * Math.max(0, local);
  if (f.cover) photo(c, f.cover, 0, 0, WIDTH, photoH, 1.02 + 0.008 * t, 0, colors.main);
  else if (now.n > 0 && now.k < 1) photo(c, shot(now.n - 1), 0, 0, WIDTH, photoH, zoom(now.each + now.local), 0, colors.main);
  if (!f.cover) { c.save(); c.globalAlpha = now.n > 0 ? swing(now.k) : 1; photo(c, shot(now.n), 0, 0, WIDTH, photoH, zoom(now.n ? now.local : t), 0, colors.main); c.restore(); }
  const titleY = photoH + 96 + title.size * 0.72;
  c.globalAlpha = enter(t);
  pill(c, day.date, M, photoH - 38, 1, `700 38px ${s.body}`, colors.accent, colors.ink);
  c.fillStyle = ink; c.font = `800 ${title.size}px ${s.heading}`; rise(c, title.lines[0], M - 4, titleY, title.size, 1);
  const top = titleY + 46, row = Math.min(152, (BOTTOM - foots - 30 - top) / count), big = Math.min(54, row * 0.42), small = Math.min(36, row * 0.29), names = M + 196;
  items.forEach((item, i) => {
    const on = now.n === i && t > FIRST ? swing(now.k) : now.n === i + 1 ? 1 - swing(now.k) : 0, y = top + i * row, sub = [item.who, item.price].filter(Boolean).join(" · ");
    c.save();
    if (on > 0) { c.save(); c.globalAlpha *= on; c.fillStyle = dark ? `${colors.main}45` : `${colors.main}55`; c.beginPath(); c.roundRect(M - 32, y + 5, INNER + 64, row - 10, 26); c.fill(); c.restore(); }
    const mid = y + row / 2, first = sub ? mid - small * 0.28 : mid + big * 0.34;
    c.textBaseline = "alphabetic"; c.fillStyle = dark ? colors.warm : colors.ink; c.font = `700 ${big}px ${s.heading}`; c.fillText(item.time.slice(0, 5), M, first);
    c.fillStyle = ink; const name = fit(c, item.name, (n) => `700 ${n}px ${s.heading}`, WIDTH - M - names, sub ? big : big * 0.86, sub ? 1 : 2, 24);
    name.lines.forEach((l, j) => c.fillText(l, names, first + (j - (name.lines.length - 1) / 2) * name.size * 1.05));
    if (sub) { const second = fit(c, sub, (n) => `500 ${n}px ${s.body}`, WIDTH - M - names, small, 1, 20); c.globalAlpha *= 0.86; c.fillText(second.lines[0], names, first + small * 1.35); }
    c.restore();
  });
  foot(c, s, dark, 1); brand(c, s, dark, 1);
}

function week(c: Ctx, f: Extract<Flyer, { kind: "week" }>, s: FlyerStyle, t: number) {
  const { colors } = s, { days } = f, boardAt = INTRO + days.length * PER_DAY, MOVE = 0.55;
  c.fillStyle = colors.paper; c.fillRect(0, 0, WIDTH, HEIGHT);
  const scene = t < INTRO ? 0 : t < boardAt ? 1 + Math.floor((t - INTRO) / PER_DAY) : days.length + 1;
  const start = (n: number) => (n === 0 ? 0 : INTRO + (n - 1) * PER_DAY);

  const draw = (n: number) => {
    const local = t - start(n);
    if (n === 0) {
      const title = fit(c, f.title.toUpperCase(), (x) => `800 ${x}px ${s.heading}`, INNER, 176, 2, 70), first = title.size * 0.72, end = Math.min(980, BOTTOM - footPlan(s).height - 170 - first - (title.lines.length - 1) * title.size * 1.02);
      photo(c, f.cover, 0, 0, WIDTH, end, 1.02 + local * 0.03, 0, colors.main);
      c.save(); c.globalAlpha *= enter(t);
      pill(c, f.range, M, end - 38, 1, `700 38px ${s.body}`, colors.accent, colors.ink);
      c.fillStyle = colors.ink; c.font = `800 ${title.size}px ${s.heading}`;
      title.lines.forEach((l, i) => rise(c, l, M - 4, end + 110 + first + i * title.size * 1.02, title.size, 1));
      foot(c, s, false, 1); c.restore();
    } else if (n <= days.length) {
      const day = days[n - 1], shown = day.items.slice(0, 3), rest = day.items.length - shown.length, hero = day.items.find((i) => i.night && i.photo) ?? day.items.find((i) => i.photo);
      photo(c, hero?.photo, M, TOP + 110, INNER, 690, 1.02 + local * 0.03, 48, colors.main);
      const title = fit(c, day.weekday.toUpperCase(), (x) => `800 ${x}px ${s.heading}`, INNER, 140, 1, 60);
      c.fillStyle = colors.ink; c.font = `800 ${title.size}px ${s.heading}`; rise(c, title.lines[0], M - 4, 1186, title.size, at(local, 0.15));
      shown.forEach((item, i) => {
        const y = 1288 + i * 92, k = at(local, 0.25 + i * 0.08);
        c.fillStyle = colors.ink; c.font = `700 52px ${s.heading}`; rise(c, item.time.slice(0, 5), M, y, 52, k);
        const name = fit(c, item.name, (x) => `500 ${x}px ${s.body}`, INNER - 190, 52, 1, 28); rise(c, name.lines[0], M + 190, y, 52, k);
      });
      if (rest > 0) { c.font = `700 40px ${s.body}`; rise(c, s.more(rest), M + 190, 1288 + 3 * 92 - 8, 40, at(local, 0.5)); }
    } else {
      const title = fit(c, f.title.toUpperCase(), (x) => `800 ${x}px ${s.heading}`, INNER, 104, 1, 50), top = TOP + 200, row = Math.min(170, (BOTTOM - footPlan(s).height - 26 - top) / days.length);
      pill(c, f.range, M, TOP - 30, at(local, 0.1), `700 36px ${s.body}`, colors.accent, colors.ink, 68);
      c.fillStyle = colors.ink; c.font = `800 ${title.size}px ${s.heading}`; rise(c, title.lines[0], M - 3, TOP + 146, title.size, at(local, 0.15));
      days.forEach((day, i) => {
        const y = top + i * row, k = at(local, 0.2 + i * 0.07);
        c.save(); c.globalAlpha = k; c.translate((1 - k) * 60, 0);
        c.fillStyle = `${colors.main}80`; c.fillRect(M, y, INNER, 3);
        c.fillStyle = colors.ink; c.textBaseline = "alphabetic"; c.font = `800 46px ${s.heading}`; c.fillText(day.short.toUpperCase(), M, y + row / 2 + 18);
        // Lo que no cabe en tres renglones se cuenta al final.
        const cap = Math.max(1, Math.floor((row - 14) / 41)), list = day.items.length > cap ? day.items.slice(0, cap - 1) : day.items, left = day.items.length - list.length, rows = list.length + (left ? 1 : 0), first = y + row / 2 - (rows - 1) * 20.5 + 13;
        list.forEach((item, j) => { c.font = `700 36px ${s.body}`; c.fillText(item.time.slice(0, 5), M + 170, first + j * 41); const name = fit(c, item.name, (x) => `500 ${x}px ${s.body}`, INNER - 300, 36, 1, 22); c.fillText(name.lines[0], M + 300, first + j * 41); });
        if (left) { c.font = `500 32px ${s.body}`; c.fillText(s.more(left), M + 170, first + list.length * 41); }
        c.restore();
      });
      foot(c, s, false, at(local, 0.8));
    }
  };
  const k = swing((t - start(scene)) / MOVE), moving = scene > 0 && k < 1;
  if (moving) { c.save(); c.translate(-k * WIDTH, 0); draw(scene - 1); c.restore(); }
  c.save(); c.translate(moving ? (1 - k) * WIDTH : 0, 0); draw(scene); c.restore();

  // La marca se queda quieta mientras pasan los días.
  brand(c, s, false, enter(t));

  // Barra con los días: dice en cuál va.
  if (scene >= 1 && (scene <= days.length || moving)) {
    const show = scene === 1 ? clamp(k * 2 - 1) : scene > days.length ? clamp(1 - k * 4) : 1, slot = INNER / days.length, from = Math.max(0, scene - 2), to = Math.min(days.length - 1, scene - 1), x = scene === 1 ? 0 : from + (to - from) * k;
    c.save(); c.globalAlpha = show; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillStyle = colors.main; c.beginPath(); c.roundRect(M + x * slot + 4, TOP, slot - 8, 72, 36); c.fill();
    c.fillStyle = colors.ink; c.font = `700 32px ${s.body}`; days.forEach((d, i) => c.fillText(d.short, M + (i + 0.5) * slot, TOP + 38));
    c.restore();
  }
}

/** Un cuadro del flyer, en el segundo `t`. */
export function drawFlyer(c: Ctx, f: Flyer, s: FlyerStyle, t: number) {
  c.save(); c.clearRect(0, 0, WIDTH, HEIGHT); c.textAlign = "left";
  if (f.kind === "activity") activity(c, f, s, t); else if (f.kind === "promo") promo(c, f.item, s, t); else if (f.kind === "promos") promos(c, f, s, t); else if (f.kind === "day") oneDay(c, f, s, t); else week(c, f, s, t);
  c.restore();
}
