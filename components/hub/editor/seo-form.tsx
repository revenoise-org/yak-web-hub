"use client";

import { client } from "@/client";
import { useState, useTransition } from "react";
import { saveSeoAction } from "@/app/hub/web-actions";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import type { SeoPage } from "@/lib/data/editor";
import type { HubLang, Localized, MediaFile, WebLang } from "@/lib/data/types";
import type { HubStrings } from "@/lib/i18n/hub";
import { googleCode } from "@/lib/web/business";
import { SITE_URL } from "@/lib/web/config";
import { pagePath, type PageSlug } from "@/lib/web/content";
import { LANG_NAMES, WEB_LANGS } from "@/lib/web/langs";
import { pickText } from "@/lib/web/localized";
import { seoTexts } from "@/lib/web/seo";
import { webPath } from "@/lib/web/paths";
import { roomPath } from "@/lib/web/rooms";
import { PlainField, TextField, type EditorContext } from "./block-fields";
import { MediaPicker } from "./media-picker";
import { TranslateButton } from "./translate-button";
import { useLeaveGuard } from "./use-leave";

const SEO_FIELDS = ["seoTitle", "seoDescription"];

/** Así se vería en Google, a grandes rasgos. */
function GooglePreview({ title, description, url, label }: { title: string; description: string; url: string; label: string }) {
  return (
    <div role="group" aria-label={label} className="rounded-lg border bg-white p-4 text-[#1f1f1f]">
      <p className="truncate text-sm text-[#4d5156]">{url}</p>
      <p className="mt-1 line-clamp-1 text-xl text-[#1a0dab]">{title}</p>
      <p className="mt-1 line-clamp-2 text-sm text-[#4d5156]">{description}</p>
    </div>
  );
}

/** Buscadores: título, descripción e imagen de todas las páginas y habitaciones, en una sola pantalla. */
export function SeoForm({ initial, initialMedia, hubLang, t: all, webUrl, canTranslate, brand, launched }: { /** Solo Super admin. */ canTranslate: boolean; /** Nombre del negocio, al final de los títulos. */ brand?: string; /** La web ya abre en su dominio. */ launched: boolean; initial: SeoPage[]; initialMedia: MediaFile[]; hubLang: HubLang; t: HubStrings; webUrl: string }) {
  const t = all.seo, e = all.editor;
  const [saved, setSaved] = useState(initial);
  const [pages, setPages] = useState(initial);
  const [media, setMedia] = useState(initialMedia);
  const [lang, setLang] = useState<WebLang>(hubLang);
  const [note, setNote] = useState<{ text: string; bad?: boolean; reload?: boolean }>();
  const [invalid, setInvalid] = useState(false);
  const [busy, start] = useTransition();
  const before = (slug: string) => saved.find((p) => p.slug === slug)!;
  const changed = pages.filter((p) => JSON.stringify(p) !== JSON.stringify(before(p.slug)));
  const dirty = changed.length > 0;
  useLeaveGuard(dirty, e);

  const put = (list: SeoPage[], next: SeoPage) => list.map((p) => (p.slug === next.slug ? next : p));
  const edit = (next: SeoPage) => { setPages((list) => put(list, next)); setNote(undefined); };
  const save = () => start(async () => {
    try {
      // Una por una: si otra persona cambió alguna página, las demás sí se guardan.
      const clashes: string[] = [];
      let badCode = false;
      for (const page of changed) {
        const result = await saveSeoAction(page.slug, page.rev, page);
        if (result.ok) { setSaved((list) => put(list, result.page)); setPages((list) => put(list, result.page)); } else if (result.error === "invalid" && result.fields.includes("google")) badCode = true; else clashes.push(nameOf(page.slug));
      }
      setInvalid(badCode);
      if (badCode && !clashes.length) return setNote({ bad: true, text: t.badCode });
      setNote(clashes.length ? { bad: true, reload: true, text: `${t.clash} ${clashes.join(", ")}. ${e.conflict}` } : { text: all.house.saved });
    } catch { setNote({ bad: true, text: e.failed }); }
  });

  const nameOf = (slug: string) => e.pages[slug as PageSlug];
  const ctx: EditorContext = { lang, hubLang, t: e, media, editPage: "", addMedia: (m) => setMedia((list) => [m, ...list]), errors: [], brand };
  const photo = (page: SeoPage, key: "seoImage" | "icon", label: string, hint: string) => <div><MediaPicker kind="image" label={label} hint={false} value={page[key]} media={media} onAdd={ctx.addMedia} t={e} onChange={(id) => edit({ ...page, [key]: id })} />
    <p className="mt-1 text-sm text-muted-foreground">{hint}</p></div>;
  const site = pages.find((p) => p.slug === "site");
  const host = webUrl.replace(/^https?:\/\//, "");
  const entry = (id: string, name: string, path: string, shown: { title: string; description: string }, fields: React.ReactNode) => (
    <li key={id}>
      <details>
        <summary className="flex min-h-11 cursor-pointer flex-col justify-center gap-0.5 px-3 py-2"><span className="text-sm font-medium">{name}</span><span className="truncate text-sm text-muted-foreground">{shown.title}</span></summary>
        <div className="flex flex-col gap-4 border-t px-3 py-4"><GooglePreview {...shown} url={`${host}/${lang}${path}`} label={t.preview} />{fields}</div>
      </details>
    </li>
  );
  const fields = (texts: Record<string, Localized | undefined>, old: Record<string, Localized | undefined>, set: (key: string, v: Localized) => void) => SEO_FIELDS.map((k) => <TextField key={k} name={k} value={texts[k] ?? { values: {} }} saved={old[k]} ctx={ctx} onChange={(v) => set(k, v)} />);
  const own = ({ seoTitle, seoDescription }: SeoPage) => ({ seoTitle, seoDescription });

  return (
    <div className="max-w-3xl">
      {pages.some((p) => p.hasDraft) && <p className="mb-4 rounded-lg bg-arena p-3 text-sm text-noche">{t.draft}</p>}
      {site && <section className="mb-8 grid gap-6 sm:grid-cols-2">
        {photo(site, "seoImage", t.shareAll, t.shareAllHint)}
        {photo(site, "icon", t.icon, t.iconHint)}
      </section>}
      {site && <section className="mb-8 flex flex-col gap-4 rounded-lg border p-4">
        <label className="flex min-h-11 items-start gap-3 text-sm"><input type="checkbox" checked={!!site.listed} onChange={(ev) => edit({ ...site, listed: ev.target.checked || undefined })} className="mt-0.5 size-5 shrink-0 accent-primary" />
          <span><span className="font-medium">{t.listed}</span><span className="block text-muted-foreground">{t.listedHint}</span></span></label>
        {!launched && <p className="rounded-lg bg-arena p-3 text-sm text-noche">{t.notLaunched} {new URL(SITE_URL).hostname}.</p>}
        <div><PlainField field="google" t={e} type="text" label={t.google} value={site.google ?? ""} invalid={invalid} onChange={(v) => edit({ ...site, google: googleCode(v) || undefined })} /><p className="mt-1 text-sm text-muted-foreground">{t.googleHint}</p></div>
      </section>}
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><h3 className="text-lg">{t.pages}</h3>
        <div className="flex flex-wrap items-center gap-3">{canTranslate && <TranslateButton value={pages} fields={SEO_FIELDS} t={all} onChange={(update) => { setPages(update); setNote(undefined); }} />}
        <label><span className="sr-only">{e.language}</span><select value={lang} onChange={(ev) => setLang(ev.target.value as WebLang)} className={fieldClass}>{WEB_LANGS.map((l) => <option key={l} value={l}>{LANG_NAMES[l]}</option>)}</select></label></div></div>
      <ul className="divide-y rounded-lg border">
        {pages.filter((p) => p.slug !== "site").flatMap((page) => [
          entry(page.slug, nameOf(page.slug), webPath(lang, page.slug), seoTexts(page, lang, undefined, brand), <>
            {fields(own(page), own(before(page.slug)), (k, v) => edit({ ...page, [k]: v }))}
            {photo(page, "seoImage", t.share, t.shareHint)}
          </>),
          ...(page.rooms ?? []).map((room) => entry(`room-${room.id}`, `${nameOf("rooms")}: ${pickText(room.texts.name, hubLang) || e.untitled}`, webPath(lang, roomPath(room, page.rooms!, lang)), seoTexts(page, lang, room, brand, client.address.city), <>
            <p className="text-sm text-muted-foreground">{e.roomSeo}</p>
            {fields(room.texts, before(page.slug).rooms?.find((r) => r.id === room.id)?.texts ?? {}, (k, v) => edit({ ...page, rooms: page.rooms!.map((r) => (r.id === room.id ? { ...r, texts: { ...r.texts, [k]: v } } : r)) }))}
            <p className="text-sm text-muted-foreground">{t.roomPhoto}</p>
          </>)),
        ])}
      </ul>
      <div className="sticky bottom-0 z-10 -mx-4 mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t bg-background px-4 py-3 sm:mx-0 sm:px-0">
        <Button type="button" disabled={!dirty || busy} onClick={save}>{busy ? e.saving : all.house.save}</Button>
        <p role="status" className={`min-w-0 flex-1 text-sm ${note?.bad ? "font-medium text-destructive" : "text-muted-foreground"}`}>{note?.text ?? (dirty ? e.unsaved : "")}{" "}
          {note?.reload && <button type="button" className="font-medium underline underline-offset-4" onClick={() => location.reload()}>{e.reload}</button>}</p>
      </div>
    </div>
  );
}
