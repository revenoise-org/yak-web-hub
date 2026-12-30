import { Fragment } from "react";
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
import { webButton } from "./button";
import { ContinueBooking } from "./continue-booking";
import { Picture } from "./media";
import { SideScroll } from "./side-scroll";
import { TableForm } from "./table-form";

export interface BlockContext { lang: WebLang; /** "/es" en la web, "/preview/es" en la vista previa. */ root: string; content: SiteContent; preview: boolean; /** En el editor cada texto y foto se puede elegir con un clic. */ edit?: boolean }
type Props = { block: WebBlock; ctx: BlockContext };

const wrap = "mx-auto w-full max-w-6xl px-4 sm:px-8";
const section = "py-16 sm:py-24";
const h2 = "text-4xl leading-[1.05] sm:text-5xl";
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

/** Título que se enciende letra por letra al bajar. Los lectores de pantalla leen el texto completo. */
function Letters({ text }: { text: string }) {
  const n = Array.from(text).length;
  let i = 0;
  return <><span className="sr-only">{text}</span><span aria-hidden className="fx-letters">{text.split(" ").map((word, w) => <Fragment key={w}>{w > 0 && " "}<span className="inline-block">{Array.from(word).map((c, k) => <span key={k} className="inline-block" style={{ "--p": i++ / n } as React.CSSProperties}>{c}</span>)}</span></Fragment>)}</span></>;
}

function Hero({ block, ctx }: Props) {
  const { lang, content } = ctx;
  const image = block.media.image ? content.media[block.media.image] : undefined;
  const video = block.media.video ? content.media[block.media.video] : undefined;
  return (
    <section className="fx-hero relative flex min-h-[max(22rem,calc(100svh-20rem))] items-end overflow-clip bg-noche text-espuma sm:min-h-[max(26rem,calc(100svh-15rem))]">
      <Picture {...mark(ctx, block, "image")} file={image} scene={block.scene} sizes="100vw" priority className="absolute inset-0" />
      {video && <video src={video.url} poster={image?.url} autoPlay muted loop playsInline aria-hidden className="absolute inset-0 size-full object-cover motion-reduce:hidden" />}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-noche via-noche/45 to-transparent to-70%" />
      <div className={cn(wrap, "fx-hero-text pointer-events-none relative pt-40 pb-10 *:pointer-events-auto sm:pb-16")}>
        <h1 className="max-w-4xl text-5xl leading-none sm:text-7xl lg:text-8xl" {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h1>
        <p className="mt-4 max-w-xl text-lg text-pretty sm:text-xl" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
      </div>
    </section>
  );
}

function PageTitle({ block, ctx }: Props) {
  const { lang } = ctx;
  return (
    <section className="bg-laguna">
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

function ActivitiesPreview({ block, ctx }: Props) {
  const { lang, root, content } = ctx;
  return (
    <section className={section}>
      <div className={wrap}>
        <div className="fx-rise flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl"><h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p></div>
          <Link href={`${root}/activities`} className={webButton("line")}><span {...mark(ctx, block, "button")}>{say(block, "button", lang)}</span></Link>
        </div>
        <ul className="mt-10 grid gap-x-6 gap-y-6 sm:grid-cols-2 sm:gap-y-12 lg:grid-cols-4">
          {itemsOf(content.lists.activities).map((item) => (
            <li key={item.id} className="fx-rise grid grid-cols-[7.5rem_1fr] items-start gap-x-4 sm:block">
              <Picture file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 8rem" className="aspect-square rounded-xl sm:aspect-[4/5]" />
              <div><h3 className="text-2xl leading-tight sm:mt-4">{say(item, "name", lang)}</h3>
                <p className="mt-1"><Schedule item={item} ctx={ctx} /></p>
                <p className="mt-1 text-pretty">{say(item, "text", lang)}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function TourPrice({ item, lang }: { item: WebItem; lang: WebLang }) {
  return <p>{item.price ? <><strong className="text-lg">{money(item.price, lang)}</strong> {say(item, "priceNote", lang)}</> : say(item, "priceNote", lang)}</p>;
}

function ToursPreview({ block, ctx }: Props) {
  const { lang, root, content } = ctx;
  const button = content.lists.experiences.find((b) => b.type === "tours_list");
  return (
    <SideScroll className={cn(section, "bg-noche text-espuma")}>
      <div className={cn(wrap, "flex flex-wrap items-end justify-between gap-6")}>
        <div className="max-w-2xl"><h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p></div>
        <Link href={`${root}/experiences`} className="py-2 font-bold underline underline-offset-4 hover:text-arena"><span {...mark(ctx, block, "button")}>{say(block, "button", lang)}</span></Link>
      </div>
      <ul className={cn(wrap, "fx-side-track mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3")}>
        {itemsOf(content.lists.experiences).map((item) => (
          <li key={item.id} className="flex flex-col">
            <Picture file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} sizes="(min-width:1024px) 26rem, (min-width:640px) 50vw, 100vw" className="aspect-[4/3] rounded-xl" />
            <h3 className="mt-4 text-2xl">{say(item, "name", lang)}</h3>
            <p className="mt-1 mb-3 flex-1 text-pretty">{say(item, "text", lang)}</p>
            <TourPrice item={item} lang={lang} />
            {content.site.whatsapp && <a href={content.site.whatsapp} {...external} className="mt-2 inline-flex min-h-11 items-center gap-1 self-start font-bold text-arena underline-offset-4 hover:underline">
              {button && say(button, "button", lang)}<ArrowUpRight aria-hidden className="size-5" /><span className="sr-only">: {say(item, "name", lang)} (WhatsApp)</span></a>}
          </li>
        ))}
      </ul>
    </SideScroll>
  );
}

function RoomsPreview({ block, ctx }: Props) {
  const { lang, root, content } = ctx;
  return (
    <section className={section}>
      <div className={wrap}>
        <div className="max-w-3xl"><h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p></div>
        <ul className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-6">
          {itemsOf(content.lists.rooms).map((item, i) => (
            <li key={item.id} className={cn("fx-rise", i % 4 === 0 || i % 4 === 3 ? "md:col-span-4" : "md:col-span-2")}>
              <Picture file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} sizes="(min-width:768px) 66vw, 100vw" className="h-64 rounded-xl md:h-80" />
              <h3 className="mt-4 text-2xl">{say(item, "name", lang)}</h3><p>{say(item, "text", lang)}</p>
            </li>
          ))}
        </ul>
        <Link href={`${root}/rooms`} className={webButton("dark", "mt-10")}><span {...mark(ctx, block, "button")}>{say(block, "button", lang)}</span></Link>
      </div>
    </section>
  );
}

function Lagoon({ block, ctx }: Props) {
  const { lang, content } = ctx;
  return (
    <section className="bg-laguna">
      <Picture {...mark(ctx, block, "image")} file={block.media.image ? content.media[block.media.image] : undefined} scene={block.scene} sizes="100vw" className="fx-open h-[24rem] sm:h-[38rem]" />
      <div className={cn(wrap, "py-14 sm:py-24")}>
        <h2 className="text-5xl leading-none sm:text-7xl lg:text-8xl" {...mark(ctx, block, "title")}><Letters text={say(block, "title", lang)} /></h2><p className="fx-rise mt-6 max-w-2xl text-xl text-pretty" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
      </div>
    </section>
  );
}

function DrawnMap({ label }: { label: string }) {
  return (
    <svg role="img" aria-label={label} viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice" className="size-full">
      <path fill="#eef6f7" d="M0 0h600v420H0z" /><path fill="#74b4b6" d="M400 0c-24 90 30 150 4 230s10 130-8 190h204V0z" /><path fill="#a9d3d4" d="M400 0c-24 90 30 150 4 230s10 130-8 190h26c18-60-18-110 8-190S402 90 426 0z" />
      <g stroke="#fff" strokeWidth="16" fill="none"><path d="M366 0c-20 90 30 150 6 230s8 130-8 190" /><path d="M0 110h374M0 290h368M90 0v420M230 0v420" /></g>
      <g fill="#3d2c5e" fontFamily="var(--font-dm-sans)" fontSize="17"><text x="110" y="97">Calle 26</text><text x="110" y="277">Calle 24</text><text x="455" y="80">Laguna</text><text x="20" y="395">Centro</text><text transform="rotate(-86 352 400)" x="352" y="400">Blvd. Costero</text></g>
      <path fill="#3d2c5e" d="M392 194h86v12h-86z" /><path fill="#f07d5e" stroke="#3d2c5e" strokeWidth="4" d="M390 222c-26-34-34-46-34-62a34 34 0 0 1 68 0c0 16-8 28-34 62z" /><circle cx="390" cy="160" r="12" fill="#3d2c5e" />
    </svg>
  );
}

function Location({ block, ctx }: Props) {
  const { lang, content } = ctx;
  const t = webStrings[lang];
  return (
    <section className={section}>
      <div className={cn(wrap, "grid items-center gap-10 lg:grid-cols-2 lg:gap-16")}>
        <div>
          <h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2>
          <address className="mt-5 text-lg not-italic">{ADDRESS.street}, {ADDRESS.postalCode} {ADDRESS.city}, {ADDRESS.region}</address>
          <p className="mt-3 text-lg" {...mark(ctx, block, "text")}>{say(block, "text", lang)}</p>
          {content.site.map && <a href={content.site.map} {...external} className={webButton("dark", "mt-6")}><span {...mark(ctx, block, "button")}>{say(block, "button", lang)}</span></a>}
        </div>
        {/* Sin mapa de terceros: no rastrea a nadie ni hace lenta la página. */}
        <a href={content.site.map} {...external} className="fx-rise block aspect-[10/7] overflow-hidden rounded-xl"><DrawnMap label={`${t.mapAlt} ${say(block, "button", lang)}`} /></a>
      </div>
    </section>
  );
}

function Reviews({ block, ctx }: Props) {
  const { lang } = ctx;
  const t = webStrings[lang];
  return (
    <section className={cn(section, "bg-agua")}>
      <div className={wrap}>
        <h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2>
        <ul className="mt-10 grid gap-10 md:grid-cols-2">
          {block.items?.map((item) => { const { id, plain } = item; return (
            <li key={id}><figure>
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
    <section className={cn(section, "bg-agua")}>
      <div className={cn(wrap, "grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-20")}>
        <h2 className={h2} {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2>
        <div className="divide-y divide-noche/20 border-y border-noche/20">
          {block.items?.map((item) => (
            <details key={item.id} open={ctx.edit || undefined} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-bold [&::-webkit-details-marker]:hidden">
                <span {...mark(ctx, block, "question", item)}>{say(item, "question", lang)}</span><Plus aria-hidden className="size-5 shrink-0 transition-transform group-open:rotate-45" />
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
            <Picture {...mark(ctx, block, "image", item)} file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[16/9] rounded-xl" />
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
  const { lang, root, content } = ctx;
  return (
    <section className={section}>
      <ul className={cn(wrap, "flex flex-col gap-16")}>
        {block.items?.map((item, i) => (
          <li key={item.id} className="fx-rise grid items-center gap-x-12 gap-y-5 md:grid-cols-[3fr_2fr]">
            <Picture {...mark(ctx, block, "image", item)} file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} priority={i === 0} sizes="(min-width:768px) 60vw, 100vw" className="aspect-[3/2] rounded-xl" />
            <div><h2 className="text-3xl sm:text-4xl" {...mark(ctx, block, "name", item)}>{say(item, "name", lang)}</h2><p className="mt-2 text-lg" {...mark(ctx, block, "text", item)}>{say(item, "text", lang)}</p>
              <Link href={`${root}/book`} className={webButton("dark", "mt-5")}>{webStrings[lang].nav.book}<span className="sr-only">: {say(item, "name", lang)}</span></Link></div>
          </li>
        ))}
      </ul>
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
            <Picture {...mark(ctx, block, "image", item)} file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[16/9] w-full rounded-xl" />
            <h2 className="mt-4 text-3xl" {...mark(ctx, block, "name", item)}>{say(item, "name", lang)}</h2><p className="mt-1 mb-3 text-lg text-pretty" {...mark(ctx, block, "text", item)}>{say(item, "text", lang)}</p>
            <TourPrice item={item} lang={lang} />
            {content.site.whatsapp && <a href={content.site.whatsapp} {...external} className={webButton("line", "mt-4")}><span {...mark(ctx, block, "button")}>{say(block, "button", lang)}</span><span className="sr-only">: {say(item, "name", lang)} (WhatsApp)</span></a>}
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
            <Picture {...mark(ctx, block, "image", item)} file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} priority={i === 0} sizes="(min-width:1024px) 66vw, 100vw" className="h-72 rounded-xl lg:h-96" />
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
      <div className={cn(wrap, "py-12")}>
        <h2 className="text-3xl" {...mark(ctx, block, "title")}>{say(block, "title", lang)}</h2>
        <ul className="mt-5 divide-y divide-noche/25">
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
        <Picture {...mark(ctx, block, "image")} file={block.media.image ? content.media[block.media.image] : undefined} scene={block.scene} sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[4/3] rounded-xl" />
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
        <Picture {...mark(ctx, block, "image")} file={block.media.image ? content.media[block.media.image] : undefined} scene={block.scene} priority sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[4/3] rounded-xl" />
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
          <ContinueBooking url={(content.site.booking ?? "").replace("/es/", `/${lang}/`)} label={say(block, "button", lang)} lang={lang} t={t.booking} />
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
  groups: Groups, contact: ContactBlock, engine: Engine, legal: Legal, site: null, agenda: Agenda,
};

export function Block({ block, ctx }: Props) {
  const Component = components[block.type];
  return Component && <Component block={block} ctx={ctx} />;
}
