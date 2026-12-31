import { brandColors, type BrandDemo } from "@/lib/hub/brandbook";
import type { HubLang } from "@/lib/data/types";
import { cn } from "@/lib/utils";

/**
 * Ejemplos dibujados del brandbook. Siempre usan los colores de la marca, también con el Hub en modo oscuro.
 * Los tamaños en `cqw` siguen el ancho de la pieza: se ve igual en celular y en computadora.
 */
type Draw = (es: boolean) => React.ReactNode;
const hex = Object.fromEntries(brandColors.map((x) => [x.id, x.hex])) as Record<(typeof brandColors)[number]["id"], string>;
const SHADOW = "shadow-[0_14px_34px_-14px_rgb(61_44_94/0.38)]";
const symbol = "/brand/yak_isotipo_noche.svg", symbolWhite = "/brand/yak_isotipo_blanco.svg", fullLogo = "/brand/yak_logo-completo_noche.svg";
const title = "font-heading font-extrabold uppercase leading-[1.1]";
const photo = (name: string, position = "50% 50%") => ({ backgroundImage: `url(/photos/${name}.webp)`, backgroundPosition: position });

/** Escenario de 4:3 donde va el ejemplo. */
function Stage({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("@container relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-agua p-6 text-noche", className)} {...props} />;
}
const Photo = ({ name, position, className, style }: { name: string; position?: string; className?: string; style?: React.CSSProperties }) => (
  <Stage className={cn("bg-cover p-0", className)} style={{ ...photo(name, position), ...style }} />
);

/** Área libre: la x mide una cuarta parte de la altura del logo. */
function Clear({ src }: { src: string }) {
  const x = "absolute flex items-center justify-center font-bold text-sm";
  return (
    <Stage><div className="relative bg-laguna/35 p-[26px] outline-2 outline-dashed outline-laguna">
      <img src={src} alt="" className="h-26 w-auto bg-agua" />
      <span className={cn(x, "inset-x-0 top-0 h-[26px]")}>x</span><span className={cn(x, "inset-x-0 bottom-0 h-[26px]")}>x</span><span className={cn(x, "inset-y-0 left-0 w-[26px]")}>x</span><span className={cn(x, "inset-y-0 right-0 w-[26px]")}>x</span>
    </div></Stage>
  );
}
const Bad = ({ style, className, stage }: { style?: React.CSSProperties; className?: string; stage?: React.CSSProperties }) => (
  <Stage className="bg-cover" style={stage}><img src={symbol} alt="" className={cn("w-2/5", className)} style={style} /></Stage>
);

/** Contraste entre dos colores, con la fórmula de accesibilidad web (WCAG). */
export function contrast(a: string, b: string) {
  const light = (color: string) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)).reduce((sum, x, i) => sum + x * [0.2126, 0.7152, 0.0722][i], 0);
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
const pair = (text: string, back: string): Draw => (es) => (
  <Stage className="aspect-[2/1] flex-col gap-1" style={{ background: back, color: text }}><span className="font-heading text-3xl font-bold">The Yak</span><span className="text-sm font-medium tabular-nums">{contrast(text, back).toFixed(1)} {es ? "a" : "to"} 1</span></Stage>
);

function Wheel({ es }: { es: boolean }) {
  const at = (angle: number, d: number) => [200 + d * Math.cos(angle), 200 + d * Math.sin(angle)].map((v) => v.toFixed(1)).join(" ");
  const turn = (deg: number) => (deg / 180) * Math.PI - Math.PI / 2, dot = (hue: number) => at(turn(hue), 145).split(" ");
  const [ax, ay] = dot(182), [bx, by] = dot(260);
  return (
    <Stage><svg viewBox="0 0 400 400" aria-hidden className="h-full">
      {Array.from({ length: 24 }, (_, i) => { const a = turn((i - 0.5) * 15), b = turn((i + 0.5) * 15); return <path key={i} d={`M${at(a, 170)}A170 170 0 0 1 ${at(b, 170)}L${at(b, 120)}A120 120 0 0 0 ${at(a, 120)}Z`} fill={`hsl(${i * 15} 42% 70%)`} stroke={hex.agua} strokeWidth="2" />; })}
      <line x1={ax} y1={ay} x2={bx} y2={by} stroke={hex.noche} strokeWidth="2" strokeDasharray="4 6" /><circle cx="200" cy="200" r="92" fill="#fff" />
      {([[182, hex.laguna, 26], [260, hex.noche, 26], [13, hex.atardecer, 15], [36, hex.arena, 15]] as const).map(([hue, fill, r]) => { const [cx, cy] = dot(hue); return <circle key={hue} cx={cx} cy={cy} r={r} fill={fill} stroke="#fff" strokeWidth="6" />; })}
      <text x="200" y="196" textAnchor="middle" fill={hex.noche} className="font-heading text-[24px] font-bold">{es ? "Laguna" : "Lagoon"}</text><text x="200" y="224" textAnchor="middle" fill={hex.noche} className="text-[18px]">+ {es ? "Noche" : "Night"}</text>
    </svg></Stage>
  );
}

const Btn = ({ children, className }: { children: React.ReactNode; className?: string }) => <span className={cn("inline-block rounded-full bg-noche px-5 py-3.5 font-heading text-sm leading-none font-bold tracking-[0.14em] whitespace-nowrap text-espuma uppercase", className)}>{children}</span>;
const Pill = ({ children, className }: { children: React.ReactNode; className?: string }) => <span className={cn("inline-block rounded-full bg-atardecer px-3.5 py-2 text-sm leading-none font-bold text-noche", className)}>{children}</span>;
const button = (text: string, className?: string): Draw => () => <Stage className="aspect-[2/1]"><Btn className={className}>{text}</Btn></Stage>;
const paper = (children: React.ReactNode): Draw => () => <Stage className="aspect-[2/1] justify-start">{children}</Stage>;

/** Texto sobre una foto vertical, como en un post. */
function Post({ name, position, className, style, children }: { name: string; position?: string; className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  return <div className={cn("@container relative flex aspect-[4/5] flex-col items-start justify-end overflow-hidden bg-cover p-[7%] text-espuma", className)} style={{ ...photo(name, position), ...style }}>{children}</div>;
}
const head = cn(title, "text-[11cqw]"), body = "mt-[2cqw] text-[5.4cqw] leading-[1.35] font-medium";
const veil = "absolute inset-x-0 bottom-0 top-[45%] bg-linear-to-b from-transparent to-[rgb(44_30_72/0.92)] to-65%";

const Radius = ({ className }: { className: string }) => <Stage className="aspect-[2/1]"><div className={cn("h-24 w-3/5 bg-laguna", SHADOW, className)} /></Stage>;

function Screen({ kind }: { kind: "phone" | "tablet" | "desktop" }) {
  const cell = "block rounded-md bg-laguna/30", wide = "col-span-full";
  const frame = { phone: "h-full w-24 grid-cols-1 grid-rows-[14px_1fr_1fr_1fr_20px]", tablet: "h-full w-40 grid-cols-2 grid-rows-[16px_1.4fr_1fr_1fr]", desktop: "h-4/5 w-full max-w-72 grid-cols-3 grid-rows-[16px_1.5fr_1fr]" }[kind];
  const count = { phone: 3, tablet: 4, desktop: 3 }[kind];
  return <Stage><div className={cn("grid gap-1.5 rounded-2xl border-[5px] border-noche bg-espuma p-2", frame)}><i className={cn("block rounded-md bg-laguna", wide)} />{kind !== "phone" && <i className={cn(cell, wide)} />}{Array.from({ length: count }, (_, i) => <i key={i} className={cell} />)}{kind === "phone" && <i className="block rounded-full bg-noche" />}</div></Stage>;
}

/** Zonas seguras: medidas en % de la pieza real. */
function Zone({ ratio, inset, label, above, below }: { ratio: string; inset: string; label: React.ReactNode; above?: [string, string]; below?: [string, string] }) {
  const free = "absolute inset-x-0 text-center text-xs leading-none text-espuma";
  return <div className="flex h-88 items-center justify-center bg-agua p-5"><div className="relative h-full overflow-hidden rounded-2xl bg-noche" style={{ aspectRatio: ratio }}>
    {above && <span className={free} style={{ top: above[0] }}>{above[1]}</span>}<span className="absolute flex items-center justify-center rounded-lg bg-espuma p-1.5 text-center text-sm leading-tight font-bold text-noche" style={{ inset }}><span>{label}</span></span>{below && <span className={free} style={{ bottom: below[0] }}>{below[1]}</span>}
  </div></div>;
}

const demos: Record<BrandDemo, Draw> = {
  minSize: () => <Stage className="items-end gap-6 pb-16 text-center text-xs">{([[symbol, 48], [symbol, 24], [fullLogo, 120]] as const).map(([src, w]) => <span key={w}><img src={src} alt="" className="mx-auto mb-2" style={{ width: w }} />{w} px</span>)}</Stage>,
  clearSymbol: () => <Clear src={symbol} />, clearLogo: () => <Clear src={fullLogo} />,
  badStretch: () => <Bad style={{ transform: "scaleX(1.5)" }} />, badRotate: () => <Bad style={{ transform: "rotate(-18deg)" }} />,
  badColor: () => <Stage><div className="aspect-square w-2/5" style={{ background: "#7bb52e", mask: `url(${symbol}) center / contain no-repeat` }} /></Stage>,
  badShadow: () => <Bad style={{ filter: "drop-shadow(6px 6px 0 #b9b2c8)" }} />, badBackground: () => <Bad stage={photo("baile")} />,
  badType: () => <Stage><p className="text-center font-heading text-3xl leading-none font-extrabold">The Yak<span className="mt-1 block text-base">Lake House</span></p></Stage>,
  wheel: (es) => <Wheel es={es} />,
  pairNightWhite: pair(hex.noche, hex.espuma), pairNightLagoon: pair(hex.noche, hex.laguna), pairNightSand: pair(hex.noche, hex.arena), pairNightSunset: pair(hex.noche, hex.atardecer), pairWhiteNight: pair(hex.espuma, hex.noche), pairLagoonNight: pair(hex.laguna, hex.noche),
  pairWhiteLagoon: pair(hex.espuma, hex.laguna), pairLagoonWhite: pair(hex.laguna, hex.espuma), pairSunsetWhite: pair(hex.atardecer, hex.espuma), pairWhiteSunset: pair(hex.espuma, hex.atardecer),
  typeHeading: paper(<p className={cn(title, "text-3xl")}>Where stories begin</p>),
  typeSubheading: (es) => paper(<p className="font-heading text-xl leading-[1.25] font-bold">{es ? "Llegas solo, te vas con amigos" : "Arrive alone, leave with friends"}</p>)(es),
  typeBody: (es) => paper(<p className="text-base leading-[1.6]">{es ? "Un hostal social a la orilla de la Laguna de Bacalar, donde viajeros de todo el mundo se conocen." : "A social hostel on the shore of the Bacalar lagoon, where travelers from around the world meet."}</p>)(es),
  typeButton: button("Book your bed"), typeLabel: () => <Stage className="aspect-[2/1]"><Pill>Tonight · 9 pm</Pill></Stage>,
  typeTogether: () => <Stage className="aspect-auto flex-col items-start gap-3"><img src={symbol} alt="" className="h-12 w-auto" /><p className={cn(title, "text-2xl")}>Your lake house in Bacalar</p><p className="text-sm">Come as a stranger, leave with friends. Rooms, dock and events by the lagoon.</p><div className="flex flex-wrap gap-2"><Btn className="px-4 py-3 text-xs">Book your bed</Btn><Btn className="border-[1.5px] border-noche bg-espuma px-4 py-3 text-xs text-noche">See events</Btn></div></Stage>,
  headingYes: paper(<p className={cn(title, "text-2xl")}>Come as a stranger, leave with friends</p>),
  headingNo: paper(<p className="font-heading text-lg leading-[1.7] font-extrabold tracking-[0.16em] uppercase">Come as a stranger, leave with friends</p>),
  bodyYes: (es) => paper(<p className="text-sm leading-[1.6]">{es ? "Aquí llegas solo y te vas en comunidad. Hay muelle, hamacas, noches de karaoke y alguien con quien platicar." : "You arrive alone and leave as part of a community. There's a dock, hammocks, karaoke nights and someone to talk to."}</p>)(es),
  bodyNo: (es) => paper(<p className="text-sm leading-[1.1] tracking-[-0.03em] uppercase">{es ? "Aquí llegas solo y te vas en comunidad. Hay muelle, hamacas, noches de karaoke y alguien con quien platicar." : "You arrive alone and leave as part of a community. There's a dock, hammocks, karaoke nights and someone to talk to."}</p>)(es),
  photoCandid: () => <Photo name="baile" />, photoInside: () => <Photo name="mesa" position="50% 40%" />, photoEveryone: () => <Photo name="bar" />, photoDay: () => <Photo name="yoga" position="50% 60%" />, photoNight: () => <Photo name="karaoke" position="50% 30%" />, photoPlace: () => <Photo name="casa" position="50% 90%" />, photoDetail: () => <Photo name="neon" position="50% 45%" />,
  textClear: () => <Post name="yoga" position="50% 0" className="justify-start text-noche"><p className={head}>Sunrise yoga</p><p className={body}>Every day, 8 am</p></Post>,
  textBlock: () => <div className="@container flex aspect-[4/5] flex-col"><div className="flex-1 bg-cover" style={photo("casa", "70% 100%")} /><div className="bg-espuma p-[7%] text-noche"><p className={cn(head, "text-[9.5cqw]")}>Your lake house</p><p className={body}>Book your bed</p></div></div>,
  textLabel: () => <Post name="casa" position="92% 100%" className="gap-[2.4cqw]"><p className={cn(title, "rounded-[4cqw] bg-noche px-[5cqw] py-[2.6cqw] text-[9.5cqw]")}>Kayak tours</p><p className="rounded-[4cqw] bg-espuma px-[5cqw] py-[2.6cqw] text-[5.4cqw] font-bold text-noche">Save your spot</p></Post>,
  textGlass: () => <Post name="lounge" position="45% 50%"><div className="w-full rounded-[5cqw] border border-white/45 bg-white/72 p-[6%] text-noche backdrop-blur-[16px]"><p className={cn(head, "text-[9cqw]")}>Meet your people</p><p className={body}>Tonight at the lounge</p></div></Post>,
  textVeil: () => <Post name="karaoke" position="50% 30%"><div className={veil} /><p className={cn(head, "relative")}>Karaoke night</p><p className={cn(body, "relative")}>Bring your voice</p></Post>,
  textBad: () => <Post name="casa" position="60% 90%" className="justify-center"><div className="text-[#f5c35c] [-webkit-text-stroke:.35cqw_#74b4b6]" style={{ textShadow: "1.2cqw 1.2cqw 0 #14130b" }}><p className={head}>Your lake house in Bacalar</p><p className={body}>Book your bed today</p></div></Post>,
  flyerNo: () => <div className="bg-agua p-5"><img src="/photos/flyer-asi-no.webp" alt="" loading="lazy" className={cn("mx-auto aspect-[2/3] w-full max-w-sm rounded-[22px] object-cover", SHADOW)} /></div>,
  flyerYes: (es) => <div className="bg-agua p-5"><div className={cn("@container mx-auto aspect-[2/3] w-full max-w-sm overflow-hidden rounded-[22px] bg-espuma text-noche", SHADOW)}><div className="flex h-full flex-col gap-[3.4cqw] p-[6cqw]">
    <div className="flex items-center justify-between text-[3.5cqw] font-medium"><span>The Yak Lake House · Bacalar</span><img src={symbol} alt="" className="w-[11cqw]" /></div>
    <div className="min-h-0 flex-1 rounded-[3cqw] bg-cover" style={photo("karaoke", "50% 38%")} />
    <p className={cn(title, "text-[9.4cqw]")}>{es ? "Buscamos voluntarios" : "Volunteers wanted"}</p><p className="text-[4cqw] leading-[1.4] font-medium">{es ? "Ayúdanos a crear las noches que todos recuerdan." : "Help us create the nights everyone remembers."}</p>
    <div className="flex flex-wrap gap-[1.8cqw]">{["Karaoke", es ? "Mixología" : "Mixology", "Salsa", es ? "Juegos" : "Games"].map((x) => <span key={x} className="rounded-full bg-agua px-[3.4cqw] py-[2.1cqw] text-[3.4cqw] leading-none font-bold">{x}</span>)}</div>
    <p className="text-[3.5cqw] leading-[1.4] font-medium">{es ? "Hospedaje y comida incluidos." : "Lodging and food included."}<br />{es ? "25 horas a la semana, 2 días de descanso." : "25 hours a week, 2 days off."}</p>
    <div className="flex items-center justify-between gap-[3cqw] text-[3.3cqw] leading-[1.3] font-medium"><span className="rounded-full bg-noche px-[5cqw] py-[3.2cqw] font-heading leading-none font-bold tracking-[0.14em] whitespace-nowrap text-espuma uppercase">{es ? "Aplica aquí" : "Apply here"}</span><span>rsv.yakbacalar.com/<wbr />volunteering</span></div>
  </div></div></div>,
  editYes: () => <Photo name="yoga" position="50% 62%" />, editNo: () => <Photo name="yoga" position="50% 62%" style={{ filter: "saturate(2.7) contrast(1.55)" }} />,
  frame: () => <Stage><div className={cn("w-4/5 -rotate-[1.5deg] rounded-[22px] bg-espuma p-2.5", SHADOW)}><img src="/photos/casa.webp" alt="" className="aspect-[4/3] w-full rounded-[14px] object-cover" /></div></Stage>,
  radius22: () => <Radius className="rounded-[22px]" />, radius14: () => <Radius className="rounded-[14px]" />, radiusPill: () => <Radius className="h-14 rounded-full" />, radiusCircle: () => <Radius className="size-24 rounded-full" />,
  shadowYes: () => <Stage className="aspect-[2/1]"><div className={cn("h-24 w-3/5 rounded-[22px] bg-espuma", SHADOW)} /></Stage>,
  shadowNo: () => <Stage className="aspect-[2/1]"><div className="h-24 w-3/5 bg-espuma shadow-[10px_10px_0_rgb(61_44_94/0.6)]" /></Stage>,
  cutYes: () => <Stage className="grid grid-rows-[1.5fr_1fr_1fr_1fr] items-stretch justify-stretch p-0"><i className="bg-cover" style={photo("casa", "50% 88%")} /><i className="bg-espuma" /><i className="bg-laguna" /><i className="bg-noche" /></Stage>,
  cutNo: () => <Stage className="grid grid-rows-2 items-stretch justify-stretch bg-[#f7f7f7] p-0"><i className="bg-cover" style={photo("casa", "50% 88%")} /><i /><i className="absolute inset-x-0 top-[26%] h-[26%] bg-linear-to-b from-[rgb(247_247_247/0)] from-20% to-[rgb(247_247_247/0.95)] backdrop-blur-[14px]" /></Stage>,
  devicePhone: () => <Screen kind="phone" />, deviceTablet: () => <Screen kind="tablet" />, deviceDesktop: () => <Screen kind="desktop" />,
  glassLight: (es) => <Stage className="items-end bg-cover" style={photo("casa", "50% 85%")}><div className="w-full rounded-[22px] border border-white/45 bg-white/72 p-5 text-noche backdrop-blur-[16px]"><p className="font-heading font-bold">{es ? "Reserva tu kayak" : "Book your kayak"}</p><p className="text-sm">{es ? "Mañana, 7 am" : "Tomorrow, 7 am"}</p></div></Stage>,
  glassDark: (es) => <Stage className="items-end bg-cover" style={photo("casa", "50% 85%")}><div className="w-full rounded-[22px] border border-white/45 bg-noche/75 p-5 text-espuma backdrop-blur-[16px]"><p className="font-heading font-bold">{es ? "Reserva tu kayak" : "Book your kayak"}</p><p className="text-sm">{es ? "Mañana, 7 am" : "Tomorrow, 7 am"}</p></div></Stage>,
  buttonMain: button("Book your bed"), buttonHover: button("Book your bed", "bg-[#55407f]"), buttonFocus: button("Book your bed", "outline-3 outline-offset-3 outline-laguna"), buttonSecondary: button("See events", "bg-espuma text-noche shadow-[inset_0_0_0_1.5px_#3d2c5e]"), buttonOff: button("Sold out", "bg-[#d9d5e1] text-[#5e5376]"),
  zonePost: (es) => <Zone ratio="4/5" inset="5% 6.5%" label={<>{es ? "Zona segura" : "Safe area"}<br />950 × 1215 px</>} />,
  zoneStory: (es) => <Zone ratio="9/16" inset="13% 6% 17.7%" label={es ? "Zona segura" : "Safe area"} above={["5%", es ? "250 px libres" : "250 px clear"]} below={["7%", es ? "340 px libres" : "340 px clear"]} />,
  zoneReel: (es) => <Zone ratio="9/16" inset="14% 6% 35%" label={es ? "Zona segura" : "Safe area"} above={["5%", es ? "270 px libres" : "270 px clear"]} below={["16%", es ? "670 px libres" : "670 px clear"]} />,
  bleed: (es) => <Stage className="aspect-auto min-h-64"><div className="w-full max-w-md border-2 border-dashed border-atardecer bg-laguna p-4 text-center text-xs font-bold"><span className="mb-1 block">{es ? "Rebase" : "Bleed"}</span><div className="border-2 border-noche px-5 pt-1 pb-5"><span className="mb-1 block">{es ? "Corte" : "Trim"}</span><div className="border-2 border-dashed border-noche bg-espuma px-4 py-6 text-sm"><img src={symbol} alt="" className="mx-auto mb-3 h-14 w-auto" />{es ? "Textos y logo aquí" : "Text and logo here"}</div></div></div></Stage>,
  appPost: () => <Post name="mesa" position="50% 30%"><div className={veil} /><img src={symbolWhite} alt="" className="absolute top-[6%] left-[6%] w-[15cqw]" /><p className="relative text-[4.6cqw] font-medium text-arena">Every Wednesday</p><p className={cn(head, "relative")}>Mojito Night</p><p className={cn(body, "relative")}>Come as a stranger, leave with friends</p></Post>,
  appStory: () => <div className="bg-agua p-5"><Post name="karaoke" className="mx-auto aspect-[9/16] w-3/4 max-w-64 justify-between rounded-[22px] pt-[24%] pb-[32%]"><div className={veil} /><Pill className="relative px-3 text-[6cqw]">Tonight · 9 pm</Pill><div className="relative"><p className={cn(head, "text-[13cqw]")}>Karaoke Night</p><p className={cn(body, "text-[7cqw] text-arena")}>Bring your voice (or not)</p></div></Post></div>,
  appWeb: () => <div className="bg-agua p-5 text-noche"><div className={cn("overflow-hidden rounded-[22px] bg-espuma", SHADOW)}><div className="flex items-center justify-between bg-laguna px-4 py-2.5 text-xs font-bold"><img src={symbol} alt="" className="h-7 w-auto" />Rooms · Dock · Events</div><div className="h-44 bg-cover" style={photo("casa", "78% 92%")} /><div className="flex flex-col items-start gap-3.5 p-5"><p className={cn(title, "text-2xl")}>Your lake house in Bacalar</p><Btn>Book your bed</Btn></div></div></div>,
  appBand: () => <Stage><div className={cn("flex h-16 w-full -rotate-4 items-center gap-3 rounded-xl bg-noche px-4 text-espuma", SHADOW)}><img src={symbolWhite} alt="" className="h-8 w-auto" /><span className="font-heading text-sm font-bold whitespace-nowrap">The Yak Lake House</span><span className="ml-auto text-sm font-medium text-arena">Guest</span></div></Stage>,
  appTote: () => <Stage className="items-end bg-laguna"><div className={cn("relative flex h-3/4 w-44 items-center justify-center rounded-t-md rounded-b-2xl bg-espuma", SHADOW)}><i className="absolute bottom-full left-1/2 h-12 w-24 -translate-x-1/2 rounded-t-full border-[10px] border-b-0 border-espuma" /><img src={symbol} alt="" className="w-24" /></div></Stage>,
};

export const BrandExample = ({ id, lang }: { id: BrandDemo; lang: HubLang }) => demos[id](lang === "es");
