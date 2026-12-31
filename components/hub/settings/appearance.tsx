"use client";

import { client } from "@/client";
import { useState, useTransition } from "react";
import { RotateCcw } from "lucide-react";
import { saveAppearanceAction } from "@/app/hub/settings-actions";
import { BrandImageField } from "@/components/hub/settings/brand-image";
import { MediaPicker } from "@/components/hub/editor/media-picker";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import { Card, SectionHead } from "@/components/ui/surface";
import { toast } from "@/components/ui/toast";
import type { HubAppearance, HubBrand, HubLang, MediaFile, Theme } from "@/lib/data/types";
import { appearanceStyle, COLORS, colorProblem, coverPhoto, COVERS, FOCUS, HUB_NAME, NAME_MAX, ORIGINAL, SUGGESTED, THEMES, WELCOME_MAX, type ColorId, type CoverId } from "@/lib/hub/appearance";
import { fontCss, fontOf, FONTS, fontStyle, FONT_USES, BRAND_FONTS } from "@/lib/hub/fonts";
import type { HubStrings } from "@/lib/i18n/hub";
import { cn } from "@/lib/utils";

type Look = Pick<HubAppearance, "images" | "colors" | "welcome" | "brand">;

/** Fotos, frase y colores del Hub. Nada cambia para los demás hasta guardar. */
export function AppearanceForm({ look, media: library, t: all }: { look: Look; media: MediaFile[]; t: HubStrings }) {
  const t = all.look;
  const [saved, setSaved] = useState<Look>({ images: look.images, colors: look.colors, welcome: look.welcome, brand: look.brand });
  const [value, setValue] = useState(saved);
  const [media, setMedia] = useState(library);
  const [pending, start] = useTransition();
  const colorOf = (theme: Theme, id: ColorId) => value.colors[theme]?.[id] ?? ORIGINAL[theme][id];
  const problems = THEMES.some((theme) => COLORS.some((id) => colorProblem(theme, id, colorOf(theme, id))));
  const changed = JSON.stringify(value) !== JSON.stringify(saved);

  const setCover = (id: CoverId, cover?: Look["images"][CoverId]) => setValue((v) => { const { [id]: _, ...images } = v.images; return { ...v, images: cover ? { ...images, [id]: cover } : images }; });
  const setColor = (theme: Theme, id: ColorId, color: string) => setValue((v) => {
    const { [id]: _, ...rest } = v.colors[theme] ?? {};
    return { ...v, colors: { ...v.colors, [theme]: color === ORIGINAL[theme][id] ? rest : { ...rest, [id]: color } } };
  });
  const setWelcome = (lang: HubLang, text: string) => setValue((v) => ({ ...v, welcome: { ...v.welcome, [lang]: text } }));
  const setBrand = (change: HubBrand) => setValue((v) => ({ ...v, brand: { ...v.brand, ...change } }));
  const save = () => start(async () => {
    try {
      if (await saveAppearanceAction(value)) { setSaved(value); toast(all.records.saved); } else toast(all.records.failed, true);
    } catch { toast(all.records.failed, true); }
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }} className="flex flex-col gap-10">
      <p className="max-w-prose text-sm text-muted-foreground">{t.intro}</p>

      <section><SectionHead title={t.brand} note={t.brandNote} />
        <Card className="flex flex-col gap-5 p-4">
          <div className="grid items-end gap-4 md:grid-cols-2">
            <label className="text-sm font-medium">{t.name}<input value={value.brand?.name ?? ""} maxLength={NAME_MAX} placeholder={HUB_NAME} onChange={(e) => setBrand({ name: e.target.value })} className={`mt-1 ${fieldClass}`} /></label>
            {value.brand?.logo && <label className="flex min-h-11 items-center gap-3 text-sm lg:min-h-9"><input type="checkbox" checked={!!value.brand.hideName} onChange={(e) => setBrand({ hideName: e.target.checked })} className="size-5 accent-primary" />{t.hideName}</label>}
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <BrandImageField kind="logo" label={t.logo} note={t.logoNote} value={value.brand?.logo} initial={client.logos.symbol.dark} onChange={(logo) => setBrand({ logo })} t={t} />
            <BrandImageField kind="logoDark" dark label={t.logoDark} note={t.logoDarkNote} value={value.brand?.logoDark} initial={value.brand?.logo ?? client.logos.symbol.light} onChange={(logoDark) => setBrand({ logoDark })} t={t} />
            <BrandImageField kind="icon" label={t.icon} note={t.iconNote} value={value.brand?.icon} initial={client.logos.icon.svg} onChange={(icon) => setBrand({ icon })} t={t} />
          </div>
        </Card></section>

      <section><SectionHead title={t.fonts} note={t.fontsNote} />
        <Card className="flex flex-col gap-5 p-4">
          <div aria-hidden className="rounded-lg bg-muted p-4 font-sans" style={fontStyle(value.brand)}><p className="font-heading text-2xl font-extrabold">{t.fontTitle}</p><p className="mt-1 max-w-prose text-sm">{t.fontText}</p></div>
          {FONT_USES.map((use) => (
            <fieldset key={use}><legend className="text-sm font-medium">{t.fontUses[use]}</legend>
              <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">{FONTS.map((f) => (
                <button key={f.id} type="button" aria-pressed={fontOf(value.brand, use) === f.id} onClick={() => setBrand({ [use]: f.id === BRAND_FONTS[use] ? undefined : f.id })} style={{ fontFamily: fontCss(f.id) }}
                  className={cn("min-h-11 rounded-lg px-3 py-2 text-left text-base ring-1 ring-border hover:bg-muted aria-pressed:bg-accent aria-pressed:text-accent-foreground aria-pressed:ring-2 aria-pressed:ring-ring", use === "heading" && "font-bold")}>{f.name}</button>
              ))}</div></fieldset>
          ))}
        </Card></section>

      <section><SectionHead title={t.photos} note={t.photosNote} />
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{COVERS.map((id) => {
          const own = value.images[id], photo = coverPhoto(value, id), name = id === "home" ? t.home : id === "login" ? t.login : all.groups[id];
          return (
            <li key={id}><Card className="flex h-full flex-col gap-3 p-4">
              {photo ? <img src={photo.src} alt="" className="h-32 w-full rounded-lg object-cover" style={{ objectPosition: photo.position }} /> : <div className="flex h-32 items-center justify-center rounded-lg bg-laguna text-sm text-noche">{t.noPhoto}</div>}
              <MediaPicker kind="image" preview={false} label={name} value={media.find((m) => m.url === own?.url)?.id} media={media} onAdd={(m) => setMedia((list) => [m, ...list])} t={{ ...all.editor, removeMedia: t.original }}
                onChange={(next) => { const url = media.find((m) => m.id === next)?.url; setCover(id, url ? { url, focus: own?.focus ?? "center" } : undefined); }} onPick={(m) => setCover(id, { url: m.url, focus: own?.focus ?? "center" })} />
              {own && <fieldset className="flex flex-wrap items-center gap-1.5"><legend className="float-left mr-2 text-sm">{t.focus}</legend>
                {FOCUS.map((f) => <Button key={f} type="button" size="sm" variant={own.focus === f ? "default" : "outline"} aria-pressed={own.focus === f} onClick={() => setCover(id, { ...own, focus: f })}>{t.focusNames[f]}</Button>)}</fieldset>}
            </Card></li>
          );
        })}</ul></section>

      <section><SectionHead title={t.welcome} note={t.welcomeNote} />
        <div className="grid gap-4 md:grid-cols-2">{(["es", "en"] as const).map((lang) => (
          <label key={lang} className="text-sm font-medium">{t.langs[lang]}<input value={value.welcome?.[lang] ?? ""} maxLength={WELCOME_MAX} placeholder={t.welcomeInitial[lang]} onChange={(e) => setWelcome(lang, e.target.value)} className={`mt-1 ${fieldClass}`} /></label>
        ))}</div></section>

      <section><SectionHead title={t.colors} note={t.colorsNote} />
        <div className="grid gap-4 lg:grid-cols-2">{THEMES.map((theme) => (
          <Card key={theme} className="flex flex-col gap-5 p-4">
            <h3 className="text-base">{t.themes[theme]}</h3>
            <div aria-hidden className={cn(theme, "flex flex-wrap items-center gap-3 rounded-lg bg-background p-4 text-foreground ring-1 ring-border")} style={appearanceStyle(value, theme)}>
              <span className="rounded-lg bg-card p-2 ring-1 ring-border"><span className="block rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground">{t.sampleMenu}</span></span>
              <span className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">{t.sampleButton}</span><span className="text-sm text-muted-foreground">{t.sampleText}</span>
            </div>
            {COLORS.map((id) => {
              const color = colorOf(theme, id), problem = colorProblem(theme, id, color), label = t.colorNames[id];
              return (
                <fieldset key={id}><legend className="text-sm font-medium">{label}</legend>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    {SUGGESTED[theme][id].map((c) => <button key={c} type="button" aria-pressed={c === color} aria-label={`${label}: ${c}`} title={c} onClick={() => setColor(theme, id, c)} className="size-11 rounded-full ring-1 ring-foreground/25 aria-pressed:outline-3 aria-pressed:outline-offset-2 aria-pressed:outline-ring lg:size-9" style={{ background: c }} />)}
                    <label className="flex min-h-11 items-center gap-2 text-sm lg:min-h-9"><input type="color" value={color} onChange={(e) => setColor(theme, id, e.target.value.toLowerCase())} className="size-9 cursor-pointer rounded border border-input bg-background p-0.5" />{t.other}</label>
                    {color !== ORIGINAL[theme][id] && <Button type="button" variant="ghost" size="sm" onClick={() => setColor(theme, id, ORIGINAL[theme][id])}><RotateCcw aria-hidden />{t.original}</Button>}
                  </div>
                  {problem && <p role="alert" className="mt-1.5 text-sm font-medium text-destructive">{t.problems[problem]}</p>}
                </fieldset>
              );
            })}
          </Card>
        ))}</div></section>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-end gap-2 border-t bg-card/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-t-xl">
        <Button type="button" variant="ghost" disabled={pending} onClick={() => setValue({ images: {}, colors: {} })} className="mr-auto"><RotateCcw aria-hidden />{t.allOriginal}</Button>
        {changed && <p role="status" className="text-sm text-muted-foreground">{t.unsaved}</p>}
        <Button disabled={pending || !changed || problems}>{pending ? t.saving : t.save}</Button>
      </div>
    </form>
  );
}
