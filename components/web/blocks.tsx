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
import { TableForm } from "./table-form";

export interface BlockContext { lang: WebLang; /** "/es" en la web, "/preview/es" en la vista previa. */ root: string; content: SiteContent; preview: boolean }
type Props = { block: WebBlock; ctx: BlockContext };

const wrap = "mx-auto w-full max-w-6xl px-4 sm:px-8";
const section = "py-16 sm:py-24";
const h2 = "text-4xl leading-[1.05] sm:text-5xl";
const say = (b: { texts: WebBlock["texts"] }, key: string, lang: WebLang) => pickText(b.texts[key], lang);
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
  return <span className="font-bold"><span className="inline-block first-letter:uppercase">{days.map((d) => dayName(d, lang)).join(", ")}</span>{time && `, ${time}`}</span>;
}

function Hero({ block, ctx: { lang, content } }: Props) {
  const image = block.media.image ? content.media[block.media.image] : undefined;
  const video = block.media.video ? content.media[block.media.video] : undefined;
  return (
    <section className="relative flex min-h-[max(22rem,calc(100svh-20rem))] sm:min-h-[max(26rem,calc(100svh-15rem))] items-end overflow-hidden bg-noche text-espuma">
      <Picture file={image} scene={block.scene} sizes="100vw" priority className="absolute inset-0" />
      {video && <video src={video.url} poster={image?.url} autoPlay muted loop playsInline aria-hidden className="absolute inset-0 size-full object-cover motion-reduce:hidden" />}
      <div className="absolute inset-0 bg-linear-to-t from-noche via-noche/55 to-transparent to-75%" />
      <div className={cn(wrap, "relative pt-40 pb-10 sm:pb-16")}>
        <h1 className="max-w-4xl text-5xl leading-none sm:text-7xl lg:text-8xl">{say(block, "title", lang)}</h1>
        <p className="mt-4 max-w-xl text-lg text-pretty sm:text-xl">{say(block, "text", lang)}</p>
      </div>
    </section>
  );
}

function PageTitle({ block, ctx: { lang } }: Props) {
  return (
    <section className="bg-laguna">
      <div className={cn(wrap, "py-12 sm:py-20")}>
        <h1 className="text-5xl leading-none sm:text-7xl">{say(block, "title", lang)}</h1>
        <p className="mt-4 max-w-2xl text-lg text-pretty">{say(block, "text", lang)}</p>
      </div>
    </section>
  );
}

function Direct({ block, ctx: { lang, root } }: Props) {
  return (
    <section className="bg-arena">
      <div className={cn(wrap, "flex flex-wrap items-center justify-between gap-x-10 gap-y-5 py-8")}>
        <div><h2 className="text-2xl sm:text-3xl">{say(block, "title", lang)}</h2><p className="mt-1 text-lg">{say(block, "text", lang)}</p></div>
        <Link href={`${root}/book`} className={webButton("dark")}>{say(block, "button", lang)}</Link>
      </div>
    </section>
  );
}

const itemsOf = (blocks: WebBlock[]) => blocks.flatMap((b) => (b.type.endsWith("_list") ? (b.items ?? []) : []));

function ActivitiesPreview({ block, ctx }: Props) {
  const { lang, root, content } = ctx;
  return (
    <section className={section}>
      <div className={cn(wrap, "grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-20")}>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className={h2}>{say(block, "title", lang)}</h2>
          <p className="mt-4 text-lg">{say(block, "text", lang)}</p>
          <Link href={`${root}/activities`} className={webButton("line", "mt-6")}>{say(block, "button", lang)}</Link>
        </div>
        <ul className="divide-y divide-noche/20 border-y border-noche/20">
          {itemsOf(content.lists.activities).map((item) => (
            <li key={item.id} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[1fr_11rem]">
              <h3 className="text-2xl">{say(item, "name", lang)}</h3>
              <p className="text-sm sm:row-span-2 sm:pt-2 sm:text-right"><Schedule item={item} ctx={ctx} /></p>
              <p className="text-pretty">{say(item, "text", lang)}</p>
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
    <section className={cn(section, "bg-noche text-espuma")}>
      <div className={wrap}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl"><h2 className={h2}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg">{say(block, "text", lang)}</p></div>
          <Link href={`${root}/experiences`} className="py-2 font-bold underline underline-offset-4 hover:text-arena">{say(block, "button", lang)}</Link>
        </div>
        <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {itemsOf(content.lists.experiences).slice(0, 4).map((item) => (
            <li key={item.id} className="flex flex-col">
              <Picture file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="aspect-[4/3] rounded-xl" />
              <h3 className="mt-4 text-2xl">{say(item, "name", lang)}</h3>
              <p className="mt-1 mb-3 flex-1 text-pretty">{say(item, "text", lang)}</p>
              <TourPrice item={item} lang={lang} />
              {content.site.whatsapp && <a href={content.site.whatsapp} {...external} className="mt-2 inline-flex min-h-11 items-center gap-1 self-start font-bold text-arena underline-offset-4 hover:underline">
                {button && say(button, "button", lang)}<ArrowUpRight aria-hidden className="size-5" /><span className="sr-only">: {say(item, "name", lang)} (WhatsApp)</span></a>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function RoomsPreview({ block, ctx }: Props) {
  const { lang, root, content } = ctx;
  return (
    <section className={section}>
      <div className={wrap}>
        <div className="max-w-3xl"><h2 className={h2}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg">{say(block, "text", lang)}</p></div>
        <ul className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-6">
          {itemsOf(content.lists.rooms).map((item, i) => (
            <li key={item.id} className={i % 4 === 0 || i % 4 === 3 ? "md:col-span-4" : "md:col-span-2"}>
              <Picture file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} sizes="(min-width:768px) 66vw, 100vw" className="h-64 rounded-xl md:h-80" />
              <h3 className="mt-4 text-2xl">{say(item, "name", lang)}</h3><p>{say(item, "text", lang)}</p>
            </li>
          ))}
        </ul>
        <Link href={`${root}/rooms`} className={webButton("dark", "mt-10")}>{say(block, "button", lang)}</Link>
      </div>
    </section>
  );
}

function Lagoon({ block, ctx: { lang, content } }: Props) {
  return (
    <section className="bg-laguna">
      <Picture file={block.media.image ? content.media[block.media.image] : undefined} scene={block.scene} sizes="100vw" className="h-[24rem] sm:h-[34rem]" />
      <div className={cn(wrap, "grid gap-4 py-12 sm:py-16 md:grid-cols-2 md:gap-16")}>
        <h2 className={h2}>{say(block, "title", lang)}</h2><p className="text-xl text-pretty">{say(block, "text", lang)}</p>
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

function Location({ block, ctx: { lang, content } }: Props) {
  const t = webStrings[lang];
  return (
    <section className={section}>
      <div className={cn(wrap, "grid items-center gap-10 lg:grid-cols-2 lg:gap-16")}>
        <div>
          <h2 className={h2}>{say(block, "title", lang)}</h2>
          <address className="mt-5 text-lg not-italic">{ADDRESS.street}, {ADDRESS.postalCode} {ADDRESS.city}, {ADDRESS.region}</address>
          <p className="mt-3 text-lg">{say(block, "text", lang)}</p>
          {content.site.map && <a href={content.site.map} {...external} className={webButton("dark", "mt-6")}>{say(block, "button", lang)}</a>}
        </div>
        {/* Sin mapa de terceros: no rastrea a nadie ni hace lenta la página. */}
        <a href={content.site.map} {...external} className="block aspect-[10/7] overflow-hidden rounded-xl"><DrawnMap label={`${t.mapAlt} ${say(block, "button", lang)}`} /></a>
      </div>
    </section>
  );
}

function Reviews({ block, ctx: { lang } }: Props) {
  const t = webStrings[lang];
  return (
    <section className={cn(section, "bg-agua")}>
      <div className={wrap}>
        <h2 className={h2}>{say(block, "title", lang)}</h2>
        <ul className="mt-10 grid gap-10 md:grid-cols-2">
          {block.items?.map(({ id, plain }) => (
            <li key={id}><figure>
              <blockquote className="text-xl text-pretty">“{plain.quote}”</blockquote>
              <figcaption className="mt-3"><strong>{plain.author}</strong>. {t.source}: {plain.url ? <a href={plain.url} {...external} className="underline">{plain.source}</a> : plain.source}</figcaption>
            </figure></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Faq({ block, ctx: { lang } }: Props) {
  return (
    <section className={cn(section, "bg-agua")}>
      <div className={cn(wrap, "grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-20")}>
        <h2 className={h2}>{say(block, "title", lang)}</h2>
        <div className="divide-y divide-noche/20 border-y border-noche/20">
          {block.items?.map((item) => (
            <details key={item.id} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-bold [&::-webkit-details-marker]:hidden">
                {say(item, "question", lang)}<Plus aria-hidden className="size-5 shrink-0 transition-transform group-open:rotate-45" />
              </summary>
              <p className="max-w-prose pb-5 text-lg text-pretty">{say(item, "answer", lang)}</p>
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
          <li key={item.id}>
            <Picture file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[16/9] rounded-xl" />
            <h2 className="mt-4 text-3xl">{say(item, "name", lang)}</h2>
            <p className="mt-1 text-lg text-pretty">{say(item, "text", lang)}</p>
            <p className="mt-2"><Schedule item={item} ctx={ctx} />{item.price !== undefined && <span className="ml-3 rounded-md bg-arena px-2 py-0.5 font-bold">{item.price === 0 ? t.free : money(item.price, lang)}</span>}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RoomsList({ block, ctx: { lang, root, content } }: Props) {
  return (
    <section className={section}>
      <ul className={cn(wrap, "flex flex-col gap-16")}>
        {block.items?.map((item, i) => (
          <li key={item.id} className="grid items-center gap-x-12 gap-y-5 md:grid-cols-[3fr_2fr]">
            <Picture file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} priority={i === 0} sizes="(min-width:768px) 60vw, 100vw" className="aspect-[3/2] rounded-xl" />
            <div><h2 className="text-3xl sm:text-4xl">{say(item, "name", lang)}</h2><p className="mt-2 text-lg">{say(item, "text", lang)}</p>
              <Link href={`${root}/book`} className={webButton("dark", "mt-5")}>{webStrings[lang].nav.book}<span className="sr-only">: {say(item, "name", lang)}</span></Link></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ToursList({ block, ctx: { lang, content } }: Props) {
  return (
    <section className={section}>
      <ul className={cn(wrap, "grid gap-x-10 gap-y-14 md:grid-cols-2")}>
        {block.items?.map((item) => (
          <li key={item.id} className="flex flex-col items-start">
            <Picture file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[16/9] w-full rounded-xl" />
            <h2 className="mt-4 text-3xl">{say(item, "name", lang)}</h2><p className="mt-1 mb-3 text-lg text-pretty">{say(item, "text", lang)}</p>
            <TourPrice item={item} lang={lang} />
            {content.site.whatsapp && <a href={content.site.whatsapp} {...external} className={webButton("line", "mt-4")}>{say(block, "button", lang)}<span className="sr-only">: {say(item, "name", lang)} (WhatsApp)</span></a>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Gallery({ block, ctx: { lang, content } }: Props) {
  return (
    <section className={section}>
      <ul className={cn(wrap, "grid gap-4 sm:grid-cols-2 lg:grid-cols-3")}>
        {block.items?.map((item, i) => (
          <li key={item.id} className={i % 5 === 0 ? "sm:col-span-2" : undefined}><figure>
            <Picture file={item.mediaId ? content.media[item.mediaId] : undefined} scene={item.scene} priority={i === 0} sizes="(min-width:1024px) 66vw, 100vw" className="h-72 rounded-xl lg:h-96" />
            <figcaption className="mt-2">{say(item, "caption", lang)}</figcaption>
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

function Agenda({ block, ctx: { lang, content } }: Props) {
  const t = webStrings[lang].agenda;
  if (!content.agenda?.days.some((d) => d.slots.length)) return null;
  const day = new Intl.DateTimeFormat(LOCALES[lang], { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  return (
    <section className={cn(section, "bg-noche text-espuma")}>
      <div className={wrap}>
        <h2 className={h2}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg">{say(block, "text", lang)}</p>
        <ol className="mt-10 divide-y divide-espuma/25 border-y border-espuma/25">
          {content.agenda.days.map(({ date, slots }) => (
            <li key={date} className="grid gap-x-10 gap-y-3 py-6 md:grid-cols-[14rem_1fr]">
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

function Promos({ block, ctx: { lang, content } }: Props) {
  if (!content.promos.length) return null;
  const t = webStrings[lang];
  return (
    <section className="bg-arena">
      <div className={cn(wrap, "py-12")}>
        <h2 className="text-3xl">{say(block, "title", lang)}</h2>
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

function MenuBlock({ block, ctx: { lang, content } }: Props) {
  return (
    <section className={section}>
      <div className={cn(wrap, "grid items-center gap-10 lg:grid-cols-2 lg:gap-16")}>
        <Picture file={block.media.image ? content.media[block.media.image] : undefined} scene={block.scene} sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[4/3] rounded-xl" />
        <div>
          <h2 className={h2}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg">{say(block, "text", lang)}</p>
          {!!block.items?.length && <ul className="mt-6 divide-y divide-noche/20">{block.items.map((item) => (
            <li key={item.id} className="flex items-baseline justify-between gap-6 py-3"><div><h3 className="text-lg">{say(item, "name", lang)}</h3><p>{say(item, "text", lang)}</p></div>{item.price !== undefined && <p className="font-bold">{money(item.price, lang)}</p>}</li>
          ))}</ul>}
          {block.links.menu && <a href={block.links.menu} {...external} className={webButton("dark", "mt-6")}>{say(block, "button", lang)}</a>}
        </div>
      </div>
    </section>
  );
}

function TableBlock({ block, ctx: { lang, preview } }: Props) {
  return (
    <section className={cn(section, "bg-agua")}>
      <div className={cn(wrap, "grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-20")}>
        <div><h2 className={h2}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg">{say(block, "text", lang)}</p></div>
        <TableForm t={webStrings[lang].form} preview={preview} />
      </div>
    </section>
  );
}

function Groups({ block, ctx: { lang, content } }: Props) {
  return (
    <section className={section}>
      <div className={cn(wrap, "grid items-center gap-10 lg:grid-cols-2 lg:gap-16")}>
        <Picture file={block.media.image ? content.media[block.media.image] : undefined} scene={block.scene} priority sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[4/3] rounded-xl" />
        <div><h2 className={h2}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg text-pretty">{say(block, "text", lang)}</p>
          {block.links.button && <a href={block.links.button} {...external} className={webButton("dark", "mt-6")}>{say(block, "button", lang)}</a>}</div>
      </div>
    </section>
  );
}

function ContactBlock({ block, ctx: { lang, content } }: Props) {
  const { site } = content;
  const socials = [["Instagram", site.instagram], ["Facebook", site.facebook], ["TikTok", site.tiktok]].filter(([, url]) => url);
  return (
    <section className="pt-16 sm:pt-24">
      <div className={wrap}>
        <h2 className={h2}>{say(block, "title", lang)}</h2><p className="mt-4 text-lg">{say(block, "text", lang)}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
          {site.whatsapp && <a href={site.whatsapp} {...external} className={webButton("dark")}>{webStrings[lang].whatsapp}</a>}
          {socials.map(([name, url]) => <a key={name} href={url} {...external} className="py-2 text-lg font-bold underline underline-offset-4">{name}</a>)}
        </div>
      </div>
    </section>
  );
}

function Engine({ block, ctx: { lang, content } }: Props) {
  const t = webStrings[lang];
  return (
    <section className={section}>
      <div className={cn(wrap, "max-w-3xl")}>
        <h2 className="text-3xl sm:text-4xl">{say(block, "title", lang)}</h2><p className="mt-3 text-lg text-pretty">{say(block, "text", lang)}</p>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-6 rounded-xl bg-agua p-6">
          <ContinueBooking url={(content.site.booking ?? "").replace("/es/", `/${lang}/`)} label={say(block, "button", lang)} lang={lang} t={t.booking} />
        </div>
        <p className="mt-5 font-bold">{t.booking.payOnArrival}</p>
      </div>
    </section>
  );
}

function Legal({ block, ctx: { lang } }: Props) {
  return (
    <section className={section}><div className={cn(wrap, "flex flex-col gap-8")}>
      {block.items?.map((item) => <div key={item.id} className="max-w-prose"><h2 className="text-2xl">{say(item, "title", lang)}</h2><p className="mt-2 text-lg whitespace-pre-line">{say(item, "text", lang)}</p></div>)}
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
