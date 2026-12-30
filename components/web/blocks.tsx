import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import type { WebBlock, WebItem, WebLang } from "@/lib/data/types";
import type { PublicSlot } from "@/lib/agenda/public";
import type { SiteContent } from "@/lib/data/web";
import { webStrings } from "@/lib/i18n/web";
import { ADDRESS } from "@/lib/web/config";
import { LOCALES } from "@/lib/web/langs";
import { pickText } from "@/lib/web/localized";
import { cn } from "@/lib/utils";
import { CardCarousel } from "@/components/ui/card-carousel";
import { isRoomFeature } from "@/lib/web/house";
import { roomPath, roomsOf } from "@/lib/web/rooms";
import { MAIN_ROADS, STREETS, WATER } from "@/lib/web/map-data";
import { webButton } from "./button";
import { BacalarMap } from "./bacalar-map";
import { ContinueBooking } from "./continue-booking";
import { amenityIcons, SubBrand } from "./icons";
import { Picture } from "./media";
import { RoomsBrowser, type RoomCard } from "./rooms";
import { TableForm } from "./table-form";

export interface BlockContext { lang: WebLang; /** "/es" en la web, "/preview/es" en la vista previa. */ root: string; content: SiteContent; preview: boolean; /** En el editor cada texto y foto se puede elegir con un clic. */ edit?: boolean }
type Props = { block: WebBlock; ctx: BlockContext };

const wrap = "mx-auto w-full max-w-6xl px-4 sm:px-8";
const section = "py-16 sm:py-24";
const h2 = "text-4xl leading-[1.05] sm:text-5xl";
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
      <Picture {...mark(ctx, block, "image")} file={image} scene={block.scene} sizes="100vw" priority className="absolute inset-0" />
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
      <div className={cn(wrap, "py-12 sm:py-20")}>
        <h1 className="text-5xl leading-none sm:text-7xl" {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h1>
        <p className="mt-4 max-w-2xl text-lg text-pretty" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
      </div>
    </section>
  );
}

function Direct({ block, ctx }: Props) {
  const { lang, root } = ctx;
  return (
    <section className="bg-arena">
      <div className={cn(wrap, "flex flex-wrap items-center justify-between gap-x-10 gap-y-5 py-8")}>
        <div><h2 className="text-2xl sm:text-3xl" {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-1 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p></div>
        <Link href={`${root}/book`} className={webButton("dark")}><span {...mark(ctx, block, "button")}>{say(block, "button", lang)}</span></Link>
      </div>
    </section>
  );
}

const itemsOf = (blocks: WebBlock[]) => blocks.flatMap((b) => (b.type.endsWith("_list") ? (b.items ?? []) : []));

/** Título, texto y botón de una sección de Inicio. */
function Heading({ block, ctx, href }: Props & { href?: string }) {
  const { lang } = ctx;
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-2xl"><h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p></div>
      {href && <Link href={href} className={webButton("line", "border-current text-current")}><span {...mark(ctx, block, "button")}>{say(block, "button", lang)}</span></Link>}
    </div>
  );
}

function ActivitiesPreview({ block, ctx }: Props) {
  const { lang, root, content } = ctx;
  const t = webStrings[lang].rooms;
  return (
    <section className={cn(section, "relative overflow-x-clip")}>
      <SubBrand name="days" />
      <div className={cn(wrap, "fx-rise")}><Heading block={block} ctx={ctx} href={`${root}/activities`} /></div>
      <div className="mt-6"><CardCarousel label={say(block, "title", lang)} previous={t.previous} next={t.next} slideClass="!w-[min(17rem,72vw)]"
        slides={itemsOf(content.lists.activities).map((item, i) => ({ id: item.id, content: (
          <article className={cn("h-full rounded-[22px] bg-espuma p-2.5 pb-5 shadow-yak", tilt(i))}>
            <Picture file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} sizes="17rem" className="aspect-[4/5] rounded-[14px]" />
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
  const slides = itemsOf(content.lists.experiences).map((item) => ({ id: item.id, backdrop: <Picture file={photo(item)} scene={item.scene} sizes="20rem" className="fx-still size-full" />, content: (
    <article className="flex h-full flex-col rounded-[22px] bg-espuma p-2.5 pb-5 text-noche shadow-yak">
      <Picture file={photo(item)} scene={item.scene} sizes="20rem" className="aspect-square rounded-[14px]" />
      <div className="flex flex-1 flex-col items-start px-2"><h3 className="mt-4 text-2xl">{say(item, "name", lang)}</h3>
        <p className="mt-1 mb-3 flex-1 text-pretty">{say(item, "text", lang)}</p>
        <TourPrice item={item} lang={lang} />
        <TourButton item={item} ctx={ctx} className={webButton("primary", "mt-4 w-full px-4 tracking-[0.06em]")} /></div>
    </article>) }));
  return (
    <section className={cn(section, "relative overflow-x-clip bg-noche text-espuma")}>
      <SubBrand name="tours" />
      <div className={cn(wrap, "relative z-[1]")}><Heading block={block} ctx={ctx} href={`${root}/experiences`} /></div>
      <div className="mt-6"><CardCarousel depth gap={36} slides={slides} slideClass="!w-[min(20rem,74vw)]" label={say(block, "title", lang)} previous={t.previous} next={t.next} /></div>
    </section>
  );
}

export const cloudbedsUrl = (content: SiteContent, lang: WebLang) => (content.site.booking ?? "").replace("/es/", `/${lang}/`);

/** Fichas de habitación listas para el navegador. `block`: el bloque que se edita, si es su propia página. */
export const roomCards = (items: WebItem[], ctx: BlockContext, block?: WebBlock): RoomCard[] => items.map((item) => {
  const at = (key: string) => (block ? mark(ctx, block, key, item) : {});
  return {
    id: item.id, href: `${ctx.root}/${roomPath(item, roomsOf(ctx.content))}`, name: say(item, "name", ctx.lang), text: say(item, "text", ctx.lang), kind: item.roomKind ?? "private", features: (item.features ?? []).filter(isRoomFeature), scene: item.scene,
    photos: [item.mediaId, ...(item.mediaIds ?? [])].flatMap((id) => (id && ctx.content.media[id]) || []), marks: { image: at("image"), name: at("name"), text: at("text") },
  };
});

function RoomsPreview({ block, ctx }: Props) {
  const { lang, root, content } = ctx;
  const t = webStrings[lang];
  return (
    <section className={cn(section, "relative")}>
      <SubBrand name="rooms" />
      <div className={wrap}>
        <Heading block={block} ctx={ctx} href={`${root}/rooms`} />
        <div className="mt-10 rounded-[22px] bg-agua px-3 py-8 sm:p-10"><RoomsBrowser rooms={roomCards(itemsOf(content.lists.rooms), ctx)} t={t.rooms} /></div>
      </div>
    </section>
  );
}

/** Lo que hay en la casa. La lista viene de Cloudbeds. */
function Amenities({ block, ctx }: Props) {
  const { lang, content } = ctx;
  const { amenities: names, rooms: t } = webStrings[lang];
  return (
    <section className={cn(section, "overflow-x-clip bg-agua")}>
      <div className={cn(wrap, "text-center")}>
        <h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
      </div>
      <div className="mt-6"><CardCarousel label={say(block, "title", lang)} previous={t.previous} next={t.next} slideClass="!w-[min(15rem,56vw)]" gap={24} slides={content.amenities.map((a, i) => { const Icon = amenityIcons[a]; return { id: a, content: (
        <div className={cn("flex h-full min-h-40 flex-col items-center justify-center gap-3 rounded-[22px] bg-espuma p-4 text-center shadow-yak", tilt(i))}><Icon aria-hidden strokeWidth={1.75} className="size-9" /><span className="font-heading text-base font-bold text-balance uppercase">{names[a]}</span></div>) }; })} /></div>
    </section>
  );
}

/** La foto empieza muy cerca y se aleja al bajar, con el texto encima. */
function Lagoon({ block, ctx }: Props) {
  const { lang, content } = ctx;
  return (
    <section className="fx-zoom relative">
      <SubBrand name="dock" />
      <div className="fx-zoom-view relative min-h-[34rem] overflow-clip">
        <div className="fx-zoom-photo absolute inset-0"><Picture {...mark(ctx, block, "image")} file={block.media.image ? content.media[block.media.image] : undefined} scene={block.scene} sizes="100vw" className="fx-still !absolute inset-0" /></div>
        <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-noche/50 to-transparent to-50%" />
        <div className={cn(wrap, "pointer-events-none relative pt-28 text-espuma [text-shadow:0_1px_14px_rgb(61_44_94/0.75)] *:pointer-events-auto sm:pt-32")}>
          <h2 className="max-w-4xl text-5xl leading-none sm:text-7xl" {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-5 max-w-2xl text-xl font-medium text-pretty" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
        </div>
      </div>
    </section>
  );
}

function Location({ block, ctx }: Props) {
  const { lang, content } = ctx;
  const t = webStrings[lang];
  return (
    <section className="relative overflow-clip bg-agua py-10 lg:flex lg:min-h-[44rem] lg:items-center">
      <div className={cn(wrap, "pointer-events-none relative z-10")}>
        <div className="pointer-events-auto -rotate-1 rounded-[22px] bg-espuma p-6 shadow-yak sm:p-8 lg:max-w-[23rem]">
          <h2 className="text-3xl leading-[1.05] sm:text-4xl" {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2>
          <address className="mt-4 text-lg not-italic">{ADDRESS.street}, {ADDRESS.postalCode} {ADDRESS.city}, {ADDRESS.region}</address>
          <p className="mt-3 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
          {content.site.map && <a href={content.site.map} {...external} className={webButton("dark", "mt-6")}><span {...mark(ctx, block, "button")}>{say(block, "button", lang)}</span></a>}
        </div>
      </div>
      <div className="relative mt-8 -mb-10 h-[34rem] overflow-hidden lg:absolute lg:inset-0 lg:m-0 lg:h-auto">
        <BacalarMap t={t.map} alt={t.mapAlt}>
          <path d={WATER} fillRule="evenodd" className="fill-laguna" />
          <path d={STREETS} fill="none" className="stroke-espuma" strokeWidth="2.2" strokeLinecap="round" /><path d={MAIN_ROADS} fill="none" className="stroke-espuma" strokeWidth="4.5" strokeLinecap="round" />
        </BacalarMap>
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
            <li key={id} className="rounded-[22px] bg-espuma p-6 shadow-yak"><figure>
              <blockquote className="text-xl text-pretty" {...mark(ctx, block, "quote", item)}>“{plain.quote}”</blockquote>
              <figcaption className="mt-3"><strong>{plain.author}</strong>. {t.source}: {plain.url ? <a href={plain.url} {...external} className="underline">{plain.source}</a> : plain.source}</figcaption>
            </figure></li>
          ); })}
        </ul>
      </div>
    </section>
  );
}

function Faq({ block, ctx }: Props) {
  const { lang } = ctx;
  return (
    <section className={section}>
      <div className={cn(wrap, "grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-20")}>
        <h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2>
        <div className="divide-y divide-noche/20 border-y border-noche/20">
          {block.items?.map((item) => (
            <details key={item.id} name={ctx.edit ? undefined : block.id} open={ctx.edit || undefined} className="fx-faq fx-rise group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-bold [&::-webkit-details-marker]:hidden">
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
            <Picture {...mark(ctx, block, "image", item)} file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[16/9] rounded-[22px] shadow-yak" />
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
      <div className={wrap}><RoomsBrowser rooms={roomCards(block.items ?? [], ctx, block)} t={webStrings[ctx.lang].rooms} all={ctx.edit} level="h2" /></div>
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
            <Picture {...mark(ctx, block, "image", item)} file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[16/9] w-full rounded-[22px] shadow-yak" />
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
            <Picture {...mark(ctx, block, "image", item)} file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} priority={i === 0} sizes="(min-width:1024px) 66vw, 100vw" className="h-72 rounded-[22px] shadow-yak lg:h-96" />
            <figcaption className="mt-2" {...mark(ctx, block, "caption", item)}>{say(item, "caption", lang)}</figcaption>
          </figure></li>
        ))}
      </ul>
    </section>
  );
}

function SlotPrice({ slot, lang }: { slot: PublicSlot; lang: WebLang }) {
  const t = webStrings[lang];
  const { guestPrice: a, externalPrice: b } = slot;
  if (a === undefined || b === undefined) return null;
  const say = (n: number) => (n === 0 ? t.free : money(n, lang));
  return <p className="mt-1">{a === b ? say(a) : `${t.agenda.guests}: ${say(a)}. ${t.agenda.visitors}: ${say(b)}.`}</p>;
}

function Agenda({ block, ctx }: Props) {
  const { lang, content } = ctx;
  const t = webStrings[lang].agenda;
  if (!content.agenda?.days.some((d) => d.slots.length)) return null;
  const day = new Intl.DateTimeFormat(LOCALES[lang], { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  return (
    <section className={cn(section, "bg-noche text-espuma")}>
      <div className={wrap}>
        <h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
        <ol className="mt-10 divide-y divide-espuma/25 border-y border-espuma/25">
          {content.agenda.days.map(({ date, slots }) => (
            <li key={date} className="fx-rise grid gap-x-10 gap-y-3 py-6 md:grid-cols-[14rem_1fr]">
              <h3 className="text-2xl first-letter:uppercase"><time dateTime={date}>{day.format(new Date(`${date}T00:00:00Z`))}</time></h3>
              {!slots.length && <p className="self-center">{t.empty}</p>}
              <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
                {slots.map((s) => (
                  <li key={s.id} className={cn("border-l-4 pl-4", s.kind === "night" ? "border-atardecer" : "border-laguna")}>
                    <p className="tabular-nums">{s.startTime} – {s.endTime}</p>
                    <h4 className="font-heading text-xl font-bold">{pickText(s.name, lang)}</h4>
                    {(s.talent || s.details.length > 0) && <p className="font-medium text-arena">{[s.talent, ...s.details].filter(Boolean).join(", ")}</p>}
                    <p className="text-pretty">{pickText(s.description, lang)}</p>
                    <SlotPrice slot={s} lang={lang} />
                    {s.status && s.status !== "cancelled" && <p className="mt-1 text-sm">{t.status[s.status]}</p>}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Promos({ block, ctx }: Props) {
  const { lang, content } = ctx;
  if (!content.promos.length) return null;
  const t = webStrings[lang];
  return (
    <section className="bg-arena">
      <div className={cn(wrap, "relative py-12")}>
        <SubBrand name="bar" className="top-3 translate-y-0" /><h2 className="pr-24 text-3xl sm:pr-32" {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2>
        <ul className="mt-10 divide-y divide-noche/25">
          {content.promos.map((p) => (
            <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-8 py-3">
              <div><h3 className="text-xl">{pickText(p.name, lang)}</h3><p>{pickText(p.description, lang)}</p>
                {/* Con descripción, el horario ya viene ahí. */}
                {!pickText(p.description, lang) && <p className="first-letter:uppercase">{p.days.length < 7 && `${p.days.map((d) => dayName(d, lang)).join(", ")}, `}{p.startTime} – {p.endTime}</p>}
                {p.validTo && <p className="text-sm">{t.agenda.until} {new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${p.validTo}T00:00:00Z`))}</p>}</div>
              <p className="font-heading text-2xl font-bold">{p.price === 0 ? t.free : money(p.price, lang)}</p>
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
        <div className="relative"><SubBrand name="kitchen" className="right-3 text-[0.6rem] sm:-right-5 sm:text-sm" /><Picture {...mark(ctx, block, "image")} file={block.media.image ? content.media[block.media.image] : undefined} scene={block.scene} sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[4/3] rounded-[22px] shadow-yak" /></div>
        <div>
          <h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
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
  const { lang, preview } = ctx;
  return (
    <section className={cn(section, "bg-agua")}>
      <div className={cn(wrap, "grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-20")}>
        <div><h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p></div>
        <TableForm t={webStrings[lang].form} preview={preview} />
      </div>
    </section>
  );
}

function Groups({ block, ctx }: Props) {
  const { lang, content } = ctx;
  return (
    <section className={section}>
      <div className={cn(wrap, "grid items-center gap-10 lg:grid-cols-2 lg:gap-16")}>
        <Picture {...mark(ctx, block, "image")} file={block.media.image ? content.media[block.media.image] : undefined} scene={block.scene} priority sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[4/3] rounded-[22px] shadow-yak" />
        <div><h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg text-pretty" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
          {block.links.button && <a href={block.links.button} {...external} className={webButton("dark", "mt-6")}><span {...mark(ctx, block, "button")}>{say(block, "button", lang)}</span></a>}</div>
      </div>
    </section>
  );
}

function ContactBlock({ block, ctx }: Props) {
  const { lang, content } = ctx;
  const { site } = content;
  const socials = [["Instagram", site.instagram], ["Facebook", site.facebook], ["TikTok", site.tiktok]].filter(([, url]) => url);
  return (
    <section className="pt-16 sm:pt-24">
      <div className={wrap}>
        <h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
          {site.whatsapp && <a href={site.whatsapp} {...external} className={webButton("dark")}>{webStrings[lang].whatsapp}</a>}
          {socials.map(([name, url]) => <a key={name} href={url} {...external} className="py-2 text-lg font-bold underline underline-offset-4">{name}</a>)}
        </div>
      </div>
    </section>
  );
}

function Engine({ block, ctx }: Props) {
  const { lang, content } = ctx;
  const t = webStrings[lang];
  return (
    <section className={section}>
      <div className={cn(wrap, "max-w-3xl")}>
        <h2 className="text-3xl sm:text-4xl" {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-3 text-lg text-pretty" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-6 rounded-xl bg-agua p-6">
          <ContinueBooking url={cloudbedsUrl(content, lang)} label={say(block, "button", lang)} lang={lang} t={t.booking} />
          {ctx.edit && <span className="font-bold underline" {...mark(ctx, block, "button")}>{say(block, "button", lang)}</span>}
        </div>
        <p className="mt-5 font-bold">{t.booking.payOnArrival}</p>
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

const components: Record<WebBlock["type"], ((props: Props) => React.ReactNode) | null> = {
  hero: Hero, page_title: PageTitle, direct: Direct, activities_preview: ActivitiesPreview, tours_preview: ToursPreview, rooms_preview: RoomsPreview, lagoon: Lagoon, location: Location,
  reviews: Reviews, faq: Faq, activities_list: ActivitiesList, rooms_list: RoomsList, tours_list: ToursList, gallery: Gallery, promos: Promos, menu: MenuBlock, table_form: TableBlock,
  groups: Groups, contact: ContactBlock, engine: Engine, legal: Legal, site: null, agenda: Agenda, amenities: Amenities,
};

export function Block({ block, ctx }: Props) {
  const Component = components[block.type];
  return Component && <Component block={block} ctx={ctx} />;
}
