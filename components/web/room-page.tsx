import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { WebItem, WebLang } from "@/lib/data/types";
import type { SiteContent } from "@/lib/data/web";
import { webTexts, withAlts } from "@/lib/web/words";
import { ROOMS_PAGE, roomPath, roomsOf } from "@/lib/web/rooms";
import { cn } from "@/lib/utils";
import { linkTo } from "@/lib/web/paths";
import { roomCards, type BlockContext } from "./blocks";
import { RoomBooking } from "./booking-bar";
import { Picture } from "./media";
import { WebFrame } from "./page-view";
import { Features, RoomTile } from "./rooms";

/** Página propia de una habitación: fotos, qué incluye, fechas y las demás. */
export function RoomPageView({ lang, item, content: all, preview = false }: { lang: WebLang; item: WebItem; content: SiteContent; preview?: boolean }) {
  const content = { ...all, media: withAlts(all.media, all.photos, lang) };
  const t = webTexts(lang, content.words), base = preview ? "/preview" : "";
  const ctx: BlockContext = { lang, root: `${base}/${lang}`, content, preview };
  const [room] = roomCards([item], ctx), others = roomCards(roomsOf(content).filter((r) => r.id !== item.id), ctx);
  const photos = room.photos.length ? room.photos : [undefined];
  return (
    <WebFrame lang={lang} slug={(l) => roomPath(item, roomsOf(content), l)} base={base} content={content}>
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 pt-4 pb-20 outline-none sm:px-8">
        <Link href={linkTo(ctx.root, ROOMS_PAGE)} className="inline-flex min-h-11 items-center gap-2 font-medium underline-offset-4 hover:underline"><ArrowLeft aria-hidden className="size-5" />{t.rooms.back}</Link>
        <ul aria-label={`${t.rooms.photos} ${room.name}`} className="mt-2 grid gap-3 sm:grid-cols-2">
          {photos.map((p, i) => <li key={p?.id ?? i} className={cn(photos.length % 2 === 1 && i === 0 && "sm:col-span-2")}><Picture file={p} scene={room.scene} alt={`${room.name} ${i + 1}`} priority={i === 0} sizes={photos.length === 1 ? "(min-width:1152px) 68rem, 100vw" : "(min-width:640px) 50vw, 100vw"} className="h-72 rounded-[22px] shadow-lift sm:h-[26rem] lg:h-[clamp(16rem,calc(100svh-22rem),26rem)]" /></li>)}
        </ul>
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_24rem] lg:gap-16">
          <div>
            <p className="w-fit rounded-full bg-arena px-4 py-1.5 font-heading text-sm font-bold uppercase">{t.rooms.kinds[room.kind]}</p>
            <h1 className="mt-4 text-5xl leading-none sm:text-6xl">{room.name}</h1>
            <p className="mt-5 max-w-prose text-xl text-pretty">{room.text}</p>
            {room.features.length > 0 && <><h2 className="mt-10 mb-4 text-2xl">{t.rooms.included}</h2><Features list={room.features} t={t.rooms} names /></>}
          </div>
          <RoomBooking action={linkTo(ctx.root, "book")} room={item.id} lang={lang} t={t} />
        </div>
        {others.length > 0 && <section className="mt-20"><h2 className="text-4xl sm:text-5xl">{t.rooms.more}</h2>
          <ul className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">{others.map((r) => <li key={r.id}><RoomTile room={r} t={t.rooms} className="min-h-[28rem]" /></li>)}</ul></section>}
      </main>
    </WebFrame>
  );
}
