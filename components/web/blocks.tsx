import Link from "next/link";
import { ArrowUpRight, Clock, Plus } from "lucide-react";
import type { WebBlock, WebItem, WebLang } from "@/lib/data/types";
import type { PublicSlot } from "@/lib/agenda/public";
import type { SiteContent } from "@/lib/data/web";
import { socialLinks } from "@/lib/web/social";
import { webStrings } from "@/lib/i18n/web";
import { addressLine } from "@/lib/web/config";
import { hoursText } from "@/lib/time";
import { LOCALES } from "@/lib/web/langs";
import { tableRules } from "@/lib/web/table-form";
import { webTexts } from "@/lib/web/words";
import { pickText } from "@/lib/web/localized";
import { cn } from "@/lib/utils";
import { CardCarousel } from "@/components/ui/card-carousel";
import { isRoomFeature, serviceIcon } from "@/lib/web/house";
import { houseToday, propertyCode } from "@/lib/web/booking";
import { postsOf } from "@/lib/web/posts";
import { linkTo } from "@/lib/web/paths";
import { roomPath, roomsOf } from "@/lib/web/rooms";
import { homeOf, pointsOf } from "@/lib/web/map";
import { MAIN_ROADS, STREETS, WATER } from "@/client/map";
import { PostTile } from "./blog";
import { webButton } from "./button";
import { HouseMap } from "./house-map";
import { BookingFlow } from "./booking-flow";
import { serviceIcons, WithBadge } from "./icons";
import { Picture } from "./media";
import { RoomsBrowser, type RoomCard } from "./rooms";
import { SafetyNote } from "./safety";
import { TableForm } from "./table-form";
import { ComingUp, WeekAgenda, type AgendaDay } from "./week-agenda";

export interface BlockContext { lang: WebLang; /** "/es" en la web, "/preview/es" en la vista previa. */ root: string; content: SiteContent; preview: boolean; /** En el editor cada texto y foto se puede elegir con un clic. */ edit?: boolean }
type Props = { block: WebBlock; ctx: BlockContext };

const wrap = "mx-auto w-full max-w-6xl px-4 sm:px-8";
/**
 * En computadora cada sección cabe completa en la ventana, debajo de la barra de reserva: espacios, títulos y fotos
 * se miden con el alto (`svh`), entre un mínimo legible y el tamaño original. En celular y tableta no cambia.
 */
const section = "web-section py-12 sm:py-24 lg:py-[clamp(1.5rem,5svh,6rem)]";
const h2 = "text-4xl leading-[1.05] sm:text-5xl lg:text-[clamp(2.25rem,6svh,3rem)]";
/** Inclinación ligera del brandbook; se endereza al pasar encima. */
const tilt = (i: number) => cn("transition-transform duration-300 hover:rotate-0", i % 2 ? "rotate-[1.2deg]" : "-rotate-[1.2deg]");
const say = (b: { texts: WebBlock["texts"] }, key: string, lang: WebLang) => pickText(b.texts[key], lang);
/** Marca un campo para el editor: "bloque|ficha|campo". En la web pública no agrega nada. */
const mark = (ctx: BlockContext, block: WebBlock, key: string, item?: WebItem) => (ctx.edit ? { "data-edit": `${block.id}|${item?.id ?? ""}|${key}` } : {});
const external = { target: "_blank", rel: "noopener" };

export const money = (n: number, lang: WebLang) =>
  new Intl.NumberFormat(LOCALES[lang], { style: "currency", currency: "MXN", currencyDisplay: "code", maximumFractionDigits: 0 }).format(n);

/** 1 = lunes. */
const dayName = (day: number, lang: WebLang) =>
  new Intl.DateTimeFormat(LOCALES[lang], { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, day)));

/** Si la agenda de la semana incluye esta actividad, sus días mandan sobre los escritos a mano. */
function Schedule({ item, ctx: { lang, content } }: { item: WebItem; ctx: BlockContext }) {
  const t = webStrings[lang];
  const { days, time } = content.agenda?.schedule[item.id] ?? item;
  if (!days?.length) return <span>{t.askSchedule}</span>;
  return <span className="font-bold">{days.map((d, i) => (i ? dayName(d, lang) : dayName(d, lang).replace(/^./, (c) => c.toUpperCase()))).join(", ")}{time && `, ${time}`}</span>;
}

function Hero({ block, ctx }: Props) {
  const { lang, content } = ctx;
  const image = block.media.image ? content.media[block.media.image] : undefined;
  const video = block.media.video ? content.media[block.media.video] : undefined;
  return (
    <section className="fx-hero relative flex min-h-[max(22rem,calc(100svh-20rem))] items-end overflow-clip bg-laguna sm:min-h-[max(26rem,calc(100svh-15rem))]">
      <Picture {...mark(ctx, block, "image")} file={image} scene={block.scene} sizes="100vw" priority drift className="absolute inset-0" />
      {video && <video src={video.url} poster={image?.url} autoPlay muted loop playsInline aria-hidden className="absolute inset-0 size-full object-cover motion-reduce:hidden" />}
      <div className={cn(wrap, "fx-hero-text pointer-events-none relative pt-40 pb-10 text-espuma [text-shadow:0_2px_4px_rgb(61_44_94/0.6),0_2px_26px_rgb(61_44_94/0.9)] *:pointer-events-auto sm:pb-16")}>
        <h1 className="max-w-4xl text-5xl leading-none sm:text-7xl lg:text-8xl" {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h1>
        <p className="mt-4 max-w-xl text-lg font-medium text-pretty sm:text-xl" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
      </div>
    </section>
  );
}

function PageTitle({ block, ctx }: Props) {
  const { lang } = ctx;
  return (
    <section className="bg-agua">
      <div className={cn(wrap, "py-8 sm:py-20 lg:py-[clamp(1.5rem,5svh,5rem)]")}>
        <h1 className="text-5xl leading-none sm:text-7xl lg:text-[clamp(3rem,9svh,4.5rem)]" {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h1>
        <p className="mt-4 max-w-2xl text-lg text-pretty" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
      </div>
    </section>
  );
}

/** Por qué reservar aquí. Va dentro de la barra de fechas (page-view.tsx), para no repetir otra franja con otro botón. */
export function DirectOffer({ block, ctx }: Props) {
  const { lang } = ctx;
  return <><h2 className="text-base leading-snug sm:text-lg sm:leading-snug" {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="text-sm text-pretty" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p></>;
}

const itemsOf = (blocks: WebBlock[]) => blocks.flatMap((b) => (b.type.endsWith("_list") ? (b.items ?? []) : []));

/** Título, texto y botón de una sección de Inicio. */
function Heading({ block, ctx, href }: Props & { href?: string }) {
  const { lang } = ctx;
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <WithBadge block={block} className="max-w-2xl lg:max-w-[38rem] xl:max-w-[50rem]"><h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-3 text-lg lg:mt-2" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p></WithBadge>
      {href && <Link href={href} className={webButton("line", "border-current text-current")}><span {...mark(ctx, block, "button")}>{say(block, "button", lang)}</span></Link>}
    </div>
  );
}

function ActivitiesPreview({ block, ctx }: Props) {
  const { lang, root, content } = ctx;
  const t = webStrings[lang].rooms;
  return (
    <section className={cn(section, "relative overflow-x-clip")}>
      <div className={cn(wrap, "fx-rise")}><Heading block={block} ctx={ctx} href={linkTo(root, "activities")} /></div>
      <div className="mt-6 lg:mt-1"><CardCarousel label={say(block, "title", lang)} previous={t.previous} next={t.next} slideClass="!w-[min(17rem,72vw)]"
        slides={itemsOf(content.lists.activities).map((item, i) => ({ id: item.id, content: (
          <article className={cn("h-full rounded-[22px] bg-espuma p-2.5 pb-5 shadow-lift", tilt(i))}>
            <Picture file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} sizes="17rem" className="aspect-[4/5] rounded-[14px] lg:aspect-auto lg:h-[clamp(9rem,calc(100svh-33rem),20rem)]" />
            <div className="px-2"><h3 className="mt-4 text-2xl leading-tight">{say(item, "name", lang)}</h3>
              <p className="mt-1"><Schedule item={item} ctx={ctx} /></p>
              <p className="mt-1 text-pretty">{say(item, "text", lang)}</p></div>
          </article>) }))} /></div>
    </section>
  );
}

function TourPrice({ item, lang }: { item: WebItem; lang: WebLang }) {
  return <p>{item.price ? <><strong className="text-lg">{money(item.price, lang)}</strong> {say(item, "priceNote", lang)}</> : say(item, "priceNote", lang)}</p>;
}

/** Botón de cada experiencia: su propio enlace o, si no tiene, WhatsApp. */
function TourButton({ item, ctx, block, className }: { item: WebItem; ctx: BlockContext; block?: WebBlock; className: string }) {
  const { lang, content } = ctx;
  const href = item.plain.link || content.site.whatsapp;
  const text = say(item, "button", lang) || webStrings[lang].whatsapp;
  return href ? <a href={href} {...external} className={className}><span {...(block && mark(ctx, block, "button", item))}>{text}</span><ArrowUpRight aria-hidden className="ml-1 size-5 shrink-0" /><span className="sr-only">: {say(item, "name", lang)}</span></a> : null;
}

function ToursPreview({ block, ctx }: Props) {
  const { lang, root, content } = ctx;
  const t = webStrings[lang].rooms;
  const photo = (item: WebItem) => (item.mediaId ? content.media[item.mediaId] : undefined);
  const slides = itemsOf(content.lists.experiences).map((item) => ({ id: item.id, backdrop: <Picture file={photo(item)} scene={item.scene} sizes="20rem" className="size-full" />, content: (
    <article className="flex h-full flex-col rounded-[22px] bg-espuma p-2.5 pb-5 text-noche shadow-lift lg:min-h-[clamp(17rem,calc(100svh-24rem),26rem)] lg:flex-row lg:pb-2.5">
      <Picture file={photo(item)} scene={item.scene} sizes="20rem" className="aspect-square rounded-[14px] lg:aspect-auto lg:w-[46%] lg:shrink-0" />
      <div className="flex flex-1 flex-col items-start px-2 lg:px-6 lg:pb-4"><h3 className="mt-4 text-2xl">{say(item, "name", lang)}</h3>
        <p className="mt-1 mb-3 flex-1 text-pretty">{say(item, "text", lang)}</p>
        <TourPrice item={item} lang={lang} />
        <TourButton item={item} ctx={ctx} className={webButton("line", "mt-4 w-full px-4 tracking-[0.06em]")} /></div>
    </article>) }));
  return (
    <section className={cn(section, "relative overflow-x-clip bg-noche text-espuma")}>
      <div className={cn(wrap, "fx-rise relative z-[1]")}><Heading block={block} ctx={ctx} href={linkTo(root, "experiences")} /></div>
      <div className="mt-6 lg:mt-1"><CardCarousel depth gap={36} slides={slides} slideClass="!w-[min(20rem,74vw)] lg:!w-[40rem]" label={say(block, "title", lang)} previous={t.previous} next={t.next} /></div>
    </section>
  );
}

export const cloudbedsUrl = (content: SiteContent, lang: WebLang) => (content.site.booking ?? "").replace("/es/", `/${lang}/`);

/** Fichas de habitación listas para el navegador. `block`: el bloque que se edita, si es su propia página. */
export const roomCards = (items: WebItem[], ctx: BlockContext, block?: WebBlock): RoomCard[] => items.map((item) => {
  const at = (key: string) => (block ? mark(ctx, block, key, item) : {});
  return {
    id: item.id, href: linkTo(ctx.root, roomPath(item, roomsOf(ctx.content), ctx.lang)), name: say(item, "name", ctx.lang), text: say(item, "text", ctx.lang), kind: item.roomKind ?? "private", features: (item.features ?? []).filter(isRoomFeature), scene: item.scene,
    photos: [item.mediaId, ...(item.mediaIds ?? [])].flatMap((id) => (id && ctx.content.media[id]) || []), marks: { image: at("image"), name: at("name"), text: at("text") },
  };
});

function RoomsPreview({ block, ctx }: Props) {
  const { lang, root, content } = ctx;
  const t = webStrings[lang];
  return (
    <section className={cn(section, "relative")}>
      <div className={wrap}>
        <div className="fx-rise"><Heading block={block} ctx={ctx} href={linkTo(root, "rooms")} /></div>
        <div className="fx-rise mt-10 rounded-[22px] bg-agua px-3 py-8 sm:p-10 lg:mt-[clamp(0.75rem,2.5svh,2.5rem)] lg:p-[clamp(0.75rem,2.5svh,2.5rem)]"><RoomsBrowser rooms={roomCards(itemsOf(content.lists.rooms), ctx)} t={t.rooms} tile="lg:min-h-[clamp(16.5rem,calc(78svh-16.4rem),34rem)]" /></div>
      </div>
    </section>
  );
}

/** Lo que hay en la casa. La lista viene de Configuración de la web. */
function Amenities({ block, ctx }: Props) {
  const { lang, content } = ctx;
  return (
    <section className={cn(section, "overflow-x-clip bg-agua")}>
      <div className={cn(wrap, "fx-rise")}>
        <WithBadge block={block}><h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-2 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p></WithBadge>
        {/* Todo a la vista, sin pasar fichas. */}
        <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">{content.services.filter((s) => s.visible).map((s) => { const Icon = serviceIcons[serviceIcon(s.plain.icon)]; return (
          <li key={s.id} className="flex min-h-16 items-center gap-2.5 rounded-2xl bg-espuma px-3 py-2 sm:gap-3 sm:px-4"><Icon aria-hidden strokeWidth={1.75} className="size-6 shrink-0 sm:size-7" /><span className="min-w-0 text-sm leading-tight font-bold break-words sm:text-base sm:leading-tight">{say(s, "name", lang)}</span></li>); })}</ul>
      </div>
    </section>
  );
}

/** La foto empieza muy cerca y se aleja al bajar, con el texto encima. */
function Lagoon({ block, ctx }: Props) {
  const { lang, content } = ctx;
  return (
    <section className="fx-open relative grid min-h-[30rem] overflow-clip sm:min-h-[min(calc(100svh-5.5rem),52rem)]">
      {/* La foto se queda quieta: solo se abre de tarjeta a todo lo ancho. */}
      <div className="fx-open-photo absolute inset-0 overflow-clip">
        <Picture {...mark(ctx, block, "image")} file={block.media.image ? content.media[block.media.image] : undefined} scene={block.scene} sizes="100vw" className="!absolute inset-0" />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-noche/75 via-noche/20 to-transparent" />
      </div>
      <div className={cn(wrap, "pointer-events-none relative self-end py-12 text-espuma [text-shadow:0_1px_14px_rgb(61_44_94/0.75)] *:pointer-events-auto sm:py-16")}>
        <WithBadge block={block} className="[&_p]:[text-shadow:none] max-sm:items-start"><h2 className="max-w-3xl text-4xl leading-none sm:text-6xl" {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2></WithBadge>
        <p className="mt-4 max-w-2xl text-lg font-medium text-pretty sm:text-xl" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
      </div>
    </section>
  );
}

function Location({ block, ctx }: Props) {
  const { lang, content } = ctx;
  const t = webStrings[lang];
  return (
    <section className="relative overflow-clip bg-agua py-10 lg:flex lg:min-h-[clamp(30rem,calc(100svh-5.5rem),44rem)] lg:items-center">
      <div className={cn(wrap, "pointer-events-none relative z-10")}>
        <div className="pointer-events-auto -rotate-1 rounded-[22px] bg-espuma p-6 shadow-lift sm:p-8 lg:max-w-[23rem]">
          <h2 className="text-3xl leading-[1.05] sm:text-4xl" {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2>
          <address className="mt-4 text-lg not-italic">{addressLine(content.site)}</address>
          {content.site.checkIn && content.site.checkOut && <p className="mt-3">{t.flow.arrive} <strong>{content.site.checkIn}</strong>. {t.flow.leave} <strong>{content.site.checkOut}</strong>.</p>}
          <p className="mt-3 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
          {content.site.map && <a href={content.site.map} {...external} className={webButton("dark", "mt-6")}><span {...mark(ctx, block, "button")}>{say(block, "button", lang)}</span></a>}
        </div>
      </div>
      <div className="relative mt-8 -mb-10 h-[34rem] overflow-hidden lg:absolute lg:inset-0 lg:m-0 lg:h-auto">
        <HouseMap t={t.map} alt={content.map ? say(content.map, "mapAlt", lang) : ""} home={homeOf(content.map)} points={pointsOf(content.map, lang)}>
          <path d={WATER} fillRule="evenodd" className="fill-laguna" />
          <path d={STREETS} fill="none" className="stroke-espuma" strokeWidth="2.2" strokeLinecap="round" /><path d={MAIN_ROADS} fill="none" className="stroke-espuma" strokeWidth="4.5" strokeLinecap="round" />
        </HouseMap>
      </div>
    </section>
  );
}

function Reviews({ block, ctx }: Props) {
  const { lang } = ctx;
  const t = webStrings[lang];
  return (
    <section className={cn(section, "bg-arena")}>
      <div className={wrap}>
        <h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2>
        <ul className="mt-10 grid gap-10 md:grid-cols-2">
          {block.items?.map((item) => { const { id, plain } = item; return (
            <li key={id} className="rounded-[22px] bg-espuma p-6 shadow-lift"><figure>
              <blockquote className="text-xl text-pretty" {...mark(ctx, block, "quote", item)}>“{plain.quote}”</blockquote>
              <figcaption className="mt-3"><strong>{plain.author}</strong>. {t.source}: {plain.url ? <a href={plain.url} {...external} className="underline">{plain.source}</a> : plain.source}</figcaption>
            </figure></li>
          ); })}
        </ul>
      </div>
    </section>
  );
}

/** Por qué quedarse aquí, en tres fotos. */
function Reasons({ block, ctx }: Props) {
  const { lang, content } = ctx;
  return (
    <section className={cn(section, "overflow-x-clip bg-arena")}>
      <div className={wrap}>
        <h2 className={cn(h2, "fx-rise")} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2>
        <ul className="mt-8 grid gap-6 md:grid-cols-3 lg:mt-[clamp(1rem,3svh,2.5rem)]">{block.items?.map((item, i) => (
          <li key={item.id} className="fx-rise"><article className={cn("h-full rounded-[22px] bg-espuma p-2.5 pb-5 shadow-lift", tilt(i))}>
            <Picture {...mark(ctx, block, "image", item)} file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} sizes="(min-width:768px) 33vw, 100vw" className="aspect-[4/3] rounded-[14px] lg:aspect-auto lg:h-[clamp(9rem,calc(100svh-33rem),20rem)]" />
            <div className="px-2"><h3 className="mt-4 text-2xl leading-tight text-balance" {...mark(ctx, block, "name", item)}>{say(item, "name", lang)}</h3><p className="mt-2 text-lg text-pretty" {...mark(ctx, block, "text", item)}>{say(item, "text", lang)}</p></div>
          </article></li>))}</ul>
      </div>
    </section>
  );
}

/** Página de preguntas: las de Inicio y las propias, abiertas para leerlas de corrido. */
function FaqList({ block, ctx }: Props) {
  const { lang, root, content } = ctx, own = block.items ?? [];
  return (
    <section className={section}><div className={wrap}>
      <dl className="grid gap-x-12 gap-y-10 md:grid-cols-2">{[...content.lists.faq.flatMap((b) => b.items ?? []), ...own].map((item) => { const at = (k: string) => (own.includes(item) ? mark(ctx, block, k, item) : {}); return (
        <div key={item.id}><dt className="text-2xl leading-tight font-bold text-balance" {...at("question")}>{say(item, "question", lang)}</dt><dd className="mt-2 max-w-prose text-lg text-pretty" {...at("answer")}>{say(item, "answer", lang)}</dd></div>); })}</dl>
      <Link href={linkTo(root, "book")} className={webButton("primary", "mt-12")}>{webStrings[lang].nav.book}</Link>
    </div></section>
  );
}

function Faq({ block, ctx }: Props) {
  const { lang, root } = ctx;
  return (
    <section className={section}>
      <div className={cn(wrap, "grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-20")}>
        <div><h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><Link href={linkTo(root, "faq")} className={webButton("line", "mt-6 min-h-11")}>{webStrings[lang].nav.faq}</Link></div>
        <div className="divide-y divide-noche/20 border-y border-noche/20">
          {block.items?.map((item) => (
            <details key={item.id} name={ctx.edit ? undefined : block.id} open={ctx.edit || undefined} className="fx-faq fx-rise group">
              <summary className="flex min-h-14 cursor-pointer lg:min-h-[clamp(2.75rem,7svh,3.5rem)] lg:py-1.5 list-none items-center justify-between gap-4 py-3 text-lg font-bold [&::-webkit-details-marker]:hidden">
                <span {...mark(ctx, block, "question", item)}>{say(item, "question", lang)}</span><Plus aria-hidden className="size-9 shrink-0 rounded-full p-2 transition group-open:rotate-45 group-open:bg-atardecer group-hover:bg-arena" />
              </summary>
              <p className="max-w-prose pb-5 text-lg text-pretty" {...mark(ctx, block, "answer", item)}>{say(item, "answer", lang)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function ActivitiesList({ block, ctx }: Props) {
  const { lang, content } = ctx;
  const t = webStrings[lang];
  return (
    <section className={section}>
      <ul className={cn(wrap, "grid gap-x-10 gap-y-12 md:grid-cols-2")}>
        {block.items?.map((item) => (
          <li key={item.id} className="fx-rise">
            <Picture {...mark(ctx, block, "image", item)} file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[16/9] rounded-[22px] shadow-lift" />
            <h2 className="mt-4 text-3xl" {...mark(ctx, block, "name", item)}>{say(item, "name", lang)}</h2>
            <p className="mt-1 text-lg text-pretty" {...mark(ctx, block, "text", item)}>{say(item, "text", lang)}</p>
            <p className="mt-2"><Schedule item={item} ctx={ctx} />{item.price !== undefined && <span className="ml-3 rounded-md bg-arena px-2 py-0.5 font-bold">{item.price === 0 ? t.free : money(item.price, lang)}</span>}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RoomsList({ block, ctx }: Props) {
  return (
    <section className={section}>
      <div className={wrap}><RoomsBrowser rooms={roomCards(block.items ?? [], ctx, block)} t={webStrings[ctx.lang].rooms} all={ctx.edit} level="h2" tile="lg:min-h-[clamp(20rem,calc(100svh-17rem),34rem)]" /></div>
    </section>
  );
}

function ToursList({ block, ctx }: Props) {
  const { lang, content } = ctx;
  return (
    <section className={section}>
      <ul className={cn(wrap, "grid gap-x-10 gap-y-14 md:grid-cols-2")}>
        {block.items?.map((item) => (
          <li key={item.id} className="fx-rise flex flex-col items-start">
            <Picture {...mark(ctx, block, "image", item)} file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[16/9] w-full rounded-[22px] shadow-lift" />
            <h2 className="mt-4 text-3xl" {...mark(ctx, block, "name", item)}>{say(item, "name", lang)}</h2><p className="mt-1 mb-3 text-lg text-pretty" {...mark(ctx, block, "text", item)}>{say(item, "text", lang)}</p>
            <TourPrice item={item} lang={lang} />
            <TourButton item={item} ctx={ctx} block={block} className={webButton("line", "mt-4")} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Gallery({ block, ctx }: Props) {
  const { lang, content } = ctx;
  return (
    <section className={section}>
      <ul className={cn(wrap, "grid gap-4 sm:grid-cols-2 lg:grid-cols-3")}>
        {block.items?.map((item, i) => (
          <li key={item.id} className={i % 5 === 0 ? "sm:col-span-2" : undefined}><figure>
            <Picture {...mark(ctx, block, "image", item)} file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} priority={i === 0} sizes="(min-width:1024px) 66vw, 100vw" className="h-72 rounded-[22px] shadow-lift lg:h-96" />
            <figcaption className="mt-2" {...mark(ctx, block, "caption", item)}>{say(item, "caption", lang)}</figcaption>
          </figure></li>
        ))}
      </ul>
    </section>
  );
}

const slotPrice = ({ guestPrice: a, externalPrice: b }: PublicSlot, lang: WebLang) => {
  const t = webStrings[lang];
  if (a === undefined || b === undefined) return "";
  const amount = (n: number) => (n === 0 ? t.free : money(n, lang));
  return a === b ? amount(a) : `${t.agenda.guests}: ${amount(a)}. ${t.agenda.visitors}: ${amount(b)}.`;
};
const agendaDays = ({ content, lang }: BlockContext): AgendaDay[] => (content.agenda?.days ?? []).map(({ date, slots }) => ({ date, slots: slots.map((s) => ({
  id: s.id, night: s.kind === "night", startTime: s.startTime, endTime: s.endTime, endHidden: s.endHidden, name: pickText(s.name, lang), text: pickText(s.description, lang), talent: s.talent ?? "", who: [s.talent, ...s.details].filter(Boolean).join(", "), price: slotPrice(s, lang),
  status: s.status && s.status !== "cancelled" ? webStrings[lang].agenda.status[s.status] : "",
})) }));

function Agenda({ block, ctx }: Props) {
  const { lang } = ctx, days = agendaDays(ctx);
  if (!days.some((d) => d.slots.length)) return null;
  return (
    <section id="agenda" className={cn(section, "scroll-mt-20 bg-noche text-espuma")}>
      <div className={wrap}>
        <WithBadge block={block}><h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-2 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p></WithBadge>
        <WeekAgenda days={days} lang={lang} label={say(block, "title", lang)} empty={webStrings[lang].agenda.empty} />
      </div>
    </section>
  );
}

function AgendaPreview({ block, ctx }: Props) {
  const { lang, root } = ctx, days = agendaDays(ctx);
  if (!days.some((d) => d.slots.length)) return null;
  return (
    <ComingUp days={days} lang={lang}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 lg:flex-col lg:items-start"><h2 className="text-3xl" {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2>
        <Link href={`${linkTo(root, "activities")}#agenda`} className={webButton("line", "min-h-11 border-current px-5 text-current")}><span {...mark(ctx, block, "button")}>{say(block, "button", lang)}</span></Link></div>
    </ComingUp>
  );
}

function Promos({ block, ctx }: Props) {
  const { lang, content } = ctx;
  if (!content.promos.length) return null;
  const t = webStrings[lang];
  return (
    <section className="bg-arena">
      <div className={cn(wrap, "relative py-12")}>
        <WithBadge block={block}><h2 className="text-3xl sm:text-4xl" {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2></WithBadge>
        <ul className="mt-6 divide-y divide-noche/25">
          {content.promos.map((p) => (
            <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-8 py-3">
              <div><h3 className="text-xl">{pickText(p.name, lang)}</h3><p>{pickText(p.description, lang)}</p>
                {/* Con descripción, el horario ya viene ahí, salvo que tenga varios y el texto no los diga. */}
                {(!pickText(p.description, lang) || (p.moreTimes && !/\d:\d\d/.test(pickText(p.description, lang)))) && <p className="first-letter:uppercase">{p.days.length < 7 && `${p.days.map((d) => dayName(d, lang)).join(", ")}, `}{hoursText(p, LOCALES[lang])}</p>}
                {p.validTo && <p className="text-sm">{t.agenda.until} {new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${p.validTo}T00:00:00Z`))}</p>}</div>
              <p className="font-heading text-2xl font-bold">{p.deal ?? (p.price === 0 ? t.free : money(p.price, lang))}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function MenuBlock({ block, ctx }: Props) {
  const { lang, content } = ctx;
  return (
    <section className={section}>
      <div className={cn(wrap, "grid items-center gap-10 lg:grid-cols-2 lg:gap-16")}>
        <Picture {...mark(ctx, block, "image")} file={block.media.image ? content.media[block.media.image] : undefined} scene={block.scene} sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[4/3] rounded-[22px] shadow-lift" />
        <div className="fx-rise">
          <WithBadge block={block}><h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2></WithBadge><p className="mt-4 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
          {block.facts?.openTime && block.facts.closeTime && <p className="mt-4 flex items-center gap-2 font-bold"><Clock aria-hidden className="size-5" />{webStrings[lang].flow.hours}: {block.facts.openTime} – {block.facts.closeTime}</p>}
          {!!block.items?.length && <ul className="mt-6 divide-y divide-noche/20">{block.items.map((item) => (
            <li key={item.id} className="flex items-baseline justify-between gap-6 py-3"><div><h3 className="text-lg" {...mark(ctx, block, "name", item)}>{say(item, "name", lang)}</h3><p {...mark(ctx, block, "text", item)}>{say(item, "text", lang)}</p></div>{item.price !== undefined && <p className="font-bold">{money(item.price, lang)}</p>}</li>
          ))}</ul>}
          {block.links.menu && <a href={block.links.menu} {...external} className={webButton("dark", "mt-6")}><span {...mark(ctx, block, "button")}>{say(block, "button", lang)}</span></a>}
        </div>
      </div>
    </section>
  );
}

function TableBlock({ block, ctx }: Props) {
  const { lang, preview, content } = ctx, t = webStrings[lang], { whatsapp } = content.site;
  const open = !block.off && content.tables;
  // Cerrado, se pide por WhatsApp: nunca un formulario que no se puede enviar.
  if (!open && !whatsapp && !ctx.edit) return null;
  return (
    <section className={cn(section, "bg-agua")}>
      <div className={cn(wrap, "grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-20")}>
        <div><h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p></div>
        {open ? <TableForm t={t.form} lang={lang} preview={preview} rules={tableRules(block)} /> : whatsapp && <a href={whatsapp} {...external} className={webButton("line", "self-center justify-self-start")}>{t.whatsapp}</a>}
      </div>
    </section>
  );
}

function Groups({ block, ctx }: Props) {
  const { lang, content } = ctx;
  return (
    <section className={section}>
      <div className={cn(wrap, "grid items-center gap-10 lg:grid-cols-2 lg:gap-16")}>
        <Picture {...mark(ctx, block, "image")} file={block.media.image ? content.media[block.media.image] : undefined} scene={block.scene} priority sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[4/3] rounded-[22px] shadow-lift" />
        <div><h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg text-pretty" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
          {block.links.button && <a href={block.links.button} {...external} className={webButton("dark", "mt-6")}><span {...mark(ctx, block, "button")}>{say(block, "button", lang)}</span></a>}</div>
      </div>
    </section>
  );
}

function ContactBlock({ block, ctx }: Props) {
  const { lang, content } = ctx;
  const { site } = content, t = webTexts(lang, content.words), link = "py-2 text-lg font-bold underline underline-offset-4";
  return (
    <section className="pt-16 sm:pt-24">
      <div className={wrap}>
        <h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
          {site.whatsapp && <a href={site.whatsapp} {...external} className={webButton("line")}>{t.whatsapp}</a>}
          {site.phone && <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className={link}>{site.phone}</a>}
          {site.email && <a href={`mailto:${site.email}`} className={link}>{site.email}</a>}
          {socialLinks(site).map(({ name, url }) => <a key={name} href={url} {...external} className={link}>{name}</a>)}
        </div>
        <SafetyNote t={t.safety} className="mb-16 mt-8 max-w-prose sm:mb-24 rounded-2xl bg-agua p-4" />
      </div>
    </section>
  );
}

function Engine({ block, ctx }: Props) {
  const { lang, content } = ctx, t = webTexts(lang, content.words);
  const card = { title: say(block, "cardTitle", lang), text: say(block, "cardText", lang), button: say(block, "button", lang) };
  const items = roomsOf(content).filter((i) => i.visible), rooms = roomCards(items, ctx).map((r, i) => ({ ...r, people: Number(items[i].plain.people) || 0, code: items[i].plain.code ?? "" }));
  return (
    <section className="py-8 sm:py-12">
      <div className={wrap}>
        {/* En el editor solo se cambian los textos del último paso. */}
        {ctx.edit ? <div className="max-w-md rounded-[22px] bg-agua p-6"><h3 className="text-2xl" {...mark(ctx, block, "cardTitle")}>{card.title}</h3><p className="mt-2" {...mark(ctx, block, "cardText")}>{card.text}</p><span className={webButton("primary", "mt-5 w-full")} {...mark(ctx, block, "button")}>{card.button}</span></div>
          : <BookingFlow url={cloudbedsUrl(content, lang)} checkout={!ctx.preview && propertyCode(cloudbedsUrl(content, lang)) ? `${ctx.root}/checkout` : undefined} rules={linkTo(ctx.root, "rules")} lang={lang} t={t} rooms={rooms} card={card} />}
      </div>
    </section>
  );
}

function Legal({ block, ctx }: Props) {
  const { lang } = ctx;
  return (
    <section className={section}><div className={cn(wrap, "flex flex-col gap-8")}>
      {block.items?.map((item) => <div key={item.id} className="max-w-prose"><h2 className="text-2xl" {...mark(ctx, block, "title", item)}>{say(item, "title", lang)}</h2><p className="mt-2 text-lg whitespace-pre-line" {...mark(ctx, block, "text", item)}>{say(item, "text", lang)}</p></div>)}
    </div></section>
  );
}

/** El blog: la entrada más nueva en grande y las demás en tarjetas. */
function PostsList({ block, ctx }: Props) {
  const { lang, root, content, preview, edit } = ctx;
  // En el editor salen todas, en el orden en que se ven al público.
  const posts = edit ? (block.items ?? []) : postsOf(content, preview ? undefined : houseToday());
  return (
    <section className={section}><div className={wrap}>
      {!posts.length ? <p className="text-xl">{webStrings[lang].blog.empty}</p> : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{posts.map((p, i) => <li key={p.id} className={cn("fx-rise", i === 0 && "col-span-full")}><PostTile post={p} root={root} lang={lang} content={content} wide={i === 0} edit={mark(ctx, block, "name", p)} /></li>)}</ul>)}
    </div></section>
  );
}

/** Las tres más nuevas, en Inicio. Sin entradas no sale. */
function PostsPreview({ block, ctx }: Props) {
  const { lang, root, content, preview, edit } = ctx, posts = postsOf(content, preview || edit ? undefined : houseToday()).slice(0, 3);
  if (!posts.length && !edit) return null;
  return (
    <section className={section}><div className={wrap}>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4"><h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><Link href={linkTo(root, "blog")} className={webButton("line", "min-h-11")} {...mark(ctx, block, "button")}>{say(block, "button", lang)}</Link></div>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{posts.map((p) => <li key={p.id} className="fx-rise"><PostTile post={p} root={root} lang={lang} content={content} heading="h3" /></li>)}</ul>
    </div></section>
  );
}

const components: Record<WebBlock["type"], ((props: Props) => React.ReactNode) | null> = {
  hero: Hero, page_title: PageTitle, /* Sale en la barra de fechas. */ direct: () => null, activities_preview: ActivitiesPreview, tours_preview: ToursPreview, rooms_preview: RoomsPreview, lagoon: Lagoon, location: Location,
  reviews: Reviews, reasons: Reasons, faq: Faq, faq_list: FaqList, activities_list: ActivitiesList, rooms_list: RoomsList, tours_list: ToursList, gallery: Gallery, promos: Promos, menu: MenuBlock, table_form: TableBlock,
  groups: Groups, contact: ContactBlock, engine: Engine, legal: Legal, site: null, site_frame: null, site_services: null, site_words: null, site_photos: null, site_map: null, site_look: null, posts_list: PostsList, posts_preview: PostsPreview, agenda: Agenda, agenda_preview: AgendaPreview, amenities: Amenities,
};

export function Block({ block, ctx }: Props) {
  const Component = components[block.type];
  return Component && <Component block={block} ctx={ctx} />;
}
