import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { WebItem, WebLang } from "@/lib/data/types";
import type { SiteContent } from "@/lib/data/web";
import type { WebStrings } from "@/lib/i18n/web";
import { houseToday } from "@/lib/web/booking";
import { LOCALES } from "@/lib/web/langs";
import { pickText } from "@/lib/web/localized";
import { BLOG_PAGE, postPath, postsOf, readRich, type Inline } from "@/lib/web/posts";
import { webTexts, withAlts } from "@/lib/web/words";
import { cn } from "@/lib/utils";
import { linkTo } from "@/lib/web/paths";
import { webButton } from "./button";
import { Picture } from "./media";
import { WebFrame } from "./page-view";

const dayOf = (date: string, lang: WebLang) => new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

/** Ficha de una entrada: toda se puede tocar. */
export function PostTile({ post, root, lang, content, wide, heading: H = "h2", edit }: { post: WebItem; root: string; lang: WebLang; content: SiteContent; /** La más reciente, a todo lo ancho. */ wide?: boolean; heading?: "h2" | "h3"; edit?: object }) {
  const text = pickText(post.texts.text, lang);
  return (
    <article {...edit} className={cn("group relative flex h-full flex-col overflow-hidden rounded-[22px] bg-espuma text-noche shadow-lift ring-1 ring-noche/10", wide && "md:grid md:grid-cols-[3fr_2fr]")}>
      <Picture file={post.mediaId ? content.media[post.mediaId] : undefined} scene={post.scene} sizes={wide ? "(min-width:768px) 42rem, 100vw" : "(min-width:1024px) 23rem, (min-width:640px) 50vw, 100vw"} className={cn("h-52 shrink-0", wide && "md:h-full md:min-h-80")} />
      <div className={cn("flex flex-1 flex-col p-5 sm:p-6", wide && "md:justify-center md:p-10")}>
        {post.plain.date && <time dateTime={post.plain.date} className="text-sm">{dayOf(post.plain.date, lang)}</time>}
        <H className={cn("mt-1 text-2xl leading-tight", wide && "md:text-4xl")}><Link href={linkTo(root, postPath(post))} className="underline-offset-4 group-hover:underline after:absolute after:inset-0">{pickText(post.texts.name, lang)}</Link></H>
        {text && <p className={cn("mt-2 line-clamp-3 text-pretty", wide && "md:text-lg")}>{text}</p>}
      </div>
    </article>
  );
}

const Parts = ({ parts }: { parts: Inline[] }) => parts.map((p, i) => p.href
  ? <a key={i} href={p.href} {...(/^https?:/i.test(p.href) && { target: "_blank", rel: "noopener" })} className="font-medium underline underline-offset-4">{p.text}</a>
  : p.bold ? <strong key={i}>{p.text}</strong> : p.text);

export function RichText({ text }: { text: string }) {
  return <div className="flex flex-col gap-5 text-lg leading-relaxed">{readRich(text).map((b, i) => b.type === "ul" ? <ul key={i} className="list-disc space-y-1.5 pl-6">{b.items.map((x, n) => <li key={n}><Parts parts={x} /></li>)}</ul>
    : b.type === "h" ? <h2 key={i} className="mt-4 text-3xl leading-tight"><Parts parts={b.parts} /></h2> : <p key={i} className="whitespace-pre-line text-pretty"><Parts parts={b.parts} /></p>)}</div>;
}

/** Página de una entrada: portada, texto, más fotos y otras entradas. */
export function PostPageView({ lang, item, content: all, preview = false }: { lang: WebLang; item: WebItem; content: SiteContent; preview?: boolean }) {
  const content = { ...all, media: withAlts(all.media, all.photos, lang) }, t: WebStrings = webTexts(lang, content.words);
  const base = preview ? "/preview" : "", root = `${base}/${lang}`, name = pickText(item.texts.name, lang), text = pickText(item.texts.text, lang);
  const photos = (item.mediaIds ?? []).flatMap((id) => content.media[id] ?? []), others = postsOf(content, preview ? undefined : houseToday()).filter((p) => p.id !== item.id).slice(0, 3);
  return (
    <WebFrame lang={lang} slug={postPath(item)} base={base} content={content}>
      <main id="main" tabIndex={-1} className="px-4 pt-4 pb-20 outline-none sm:px-8">
        <article className="mx-auto max-w-3xl">
          <Link href={linkTo(root, BLOG_PAGE)} className="inline-flex min-h-11 items-center gap-2 font-medium underline-offset-4 hover:underline"><ArrowLeft aria-hidden className="size-5" />{t.blog.back}</Link>
          <h1 className="mt-4 text-4xl leading-[1.05] sm:text-6xl">{name}</h1>
          {text && <p className="mt-4 text-xl text-pretty">{text}</p>}
          <p className="mt-4 flex flex-wrap gap-x-3 text-sm">{item.plain.date && <time dateTime={item.plain.date}>{dayOf(item.plain.date, lang)}</time>}{item.plain.author && <span>{t.blog.by} {item.plain.author}</span>}</p>
          {item.mediaId && content.media[item.mediaId] && <Picture file={content.media[item.mediaId]} priority sizes="(min-width:768px) 48rem, 100vw" className="mt-8 h-64 rounded-[22px] shadow-lift sm:h-[26rem]" />}
          <div className="mt-10"><RichText text={pickText(item.texts.body, lang)} /></div>
          {photos.length > 0 && <ul className="mt-10 grid gap-3 sm:grid-cols-2">{photos.map((p, i) => <li key={p.id} className={cn(photos.length % 2 === 1 && i === 0 && "sm:col-span-2")}><Picture file={p} sizes="(min-width:768px) 24rem, 100vw" className="h-64 rounded-[22px]" /></li>)}</ul>}
          <Link href={linkTo(root, "book")} className={webButton("primary", "mt-12")}>{t.nav.book}</Link>
        </article>
        {others.length > 0 && <section className="mx-auto mt-20 max-w-6xl"><h2 className="text-4xl sm:text-5xl">{t.blog.more}</h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{others.map((p) => <li key={p.id}><PostTile post={p} root={root} lang={lang} content={content} heading="h3" /></li>)}</ul></section>}
      </main>
    </WebFrame>
  );
}
