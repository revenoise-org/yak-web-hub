"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, Monitor, Smartphone } from "lucide-react";
import { discardAction, publishAction, restoreAction, saveDraftAction } from "@/app/hub/web-actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { fieldClass } from "@/components/ui/field";
import type { EditorResult, EditorState } from "@/lib/data/editor";
import type { HubLang, MediaFile, WebBlock, WebLang, WebPage } from "@/lib/data/types";
import { formatDateTime } from "@/lib/hub/format";
import type { HubStrings } from "@/lib/i18n/hub";
import { pagePath } from "@/lib/web/content";
import { countToConfirm, isFixed, pendingByLang } from "@/lib/web/edit";
import { LANG_NAMES, WEB_LANGS } from "@/lib/web/langs";
import type { FromCanvas, Mark, ToCanvas } from "@/lib/web/marks";
import { cn } from "@/lib/utils";
import { webPath } from "@/lib/web/paths";
import { TranslateButton } from "./translate-button";
import { BlockFields, moveBy, RowButtons, TextField, type EditorContext } from "./block-fields";

type Ask = { kind: "publish" } | { kind: "discard" } | { kind: "leave"; href: string };

export function PageEditor({ initial, initialMedia, t: all, canTranslate, hubLang, webUrl, name }: { initial: EditorState; initialMedia: MediaFile[]; name: string; t: HubStrings; /** Solo Super admin. */ canTranslate: boolean; hubLang: HubLang; webUrl: string }) {
  const t = all.editor, c = all.canvas;
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [page, setPage] = useState<WebPage>(initial.page);
  const [media, setMedia] = useState(initialMedia);
  const [lang, setLang] = useState<WebLang>(hubLang);
  const [errors, setErrors] = useState<string[]>([]);
  const [note, setNote] = useState<{ text: string; bad?: boolean; reload?: boolean; web?: boolean }>();
  const [ask, setAsk] = useState<Ask>();
  const [busy, start] = useTransition();
  const [selected, setSelected] = useState<Mark | null>(null);
  const [scroll, setScroll] = useState(false);
  const [ready, setReady] = useState(false);
  const [mobile, setMobile] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null), panel = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  // Se compara el contenido: deshacer un cambio a mano también cuenta como "sin cambios".
  const dirty = page !== saved.page && JSON.stringify(page) !== JSON.stringify(saved.page);
  const dirtyRef = useRef(dirty);
  useEffect(() => { dirtyRef.current = dirty; }, [dirty]);

  useEffect(() => {
    const unload = (e: BeforeUnloadEvent) => { if (dirtyRef.current) e.preventDefault(); };
    const click = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!dirtyRef.current || !link || link.target === "_blank" || link.hash || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      e.stopPropagation();
      setAsk({ kind: "leave", href: link.getAttribute("href")! });
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => { window.removeEventListener("beforeunload", unload); document.removeEventListener("click", click, true); };
  }, []);

  // La página avisa qué se eligió con un clic.
  useEffect(() => {
    const onMessage = (e: MessageEvent<FromCanvas>) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      if (e.data?.type === "edit-ready") setReady(true);
      if (e.data?.type === "edit-select") { setScroll(false); setSelected({ ...e.data.mark }); }
    };
    window.addEventListener("message", onMessage);
    if (window.innerWidth < 640) setMobile(true);
    const box = stage.current, observer = new ResizeObserver(([x]) => setSize({ w: x.contentRect.width, h: x.contentRect.height }));
    if (box) observer.observe(box);
    return () => { window.removeEventListener("message", onMessage); observer.disconnect(); };
  }, []);
  // Cada cambio se ve al momento, sin guardar.
  useEffect(() => {
    if (!frame.current) return;
    frame.current.contentWindow?.postMessage({ type: "edit-page", page, media, lang, selected, scroll } satisfies ToCanvas, window.location.origin);
  }, [page, media, lang, selected, scroll, ready]);
  // Abre la ficha elegida y pone el cursor en su campo.
  useEffect(() => {
    if (!selected || !panel.current) return;
    const box = selected.item ? panel.current.querySelector<HTMLElement>(`[data-item="${CSS.escape(selected.item)}"]`) : panel.current;
    const details = selected.item && box?.querySelector("details");
    if (details) details.open = true;
    const field = selected.field && box?.querySelector<HTMLElement>(`[data-field="${CSS.escape(selected.field)}"]`);
    const target = field || (selected.item ? box : null);
    target?.scrollIntoView({ block: "center" });
    if (field) field.querySelector<HTMLElement>("input, textarea, button")?.focus({ preventScroll: true });
    else if (!selected.item) panel.current.scrollTo({ top: 0 });
  }, [selected]);
  const choose = (mark: Mark | null) => { setScroll(true); setSelected(mark); };

  const edit = (next: WebPage) => { setPage(next); setNote(undefined); };
  const setBlock = (block: WebBlock) => edit({ ...page, blocks: page.blocks.map((b) => (b.id === block.id ? block : b)) });

  /** Aplica la respuesta del servidor. Devuelve lo guardado, o nada si hubo un problema. */
  const apply = (result: EditorResult, text: string, web = false): EditorState | undefined => {
    if (!result.ok) {
      setErrors(result.fields);
      setNote({ bad: true, text: result.error === "conflict" ? t.conflict : t.invalid, reload: result.error === "conflict" });
      return;
    }
    setErrors([]);
    setSaved(result.state);
    setPage(result.state.page);
    setNote({ text, web });
    return result.state;
  };
  const run = (work: () => Promise<unknown>) => start(async () => {
    setAsk(undefined);
    try { await work(); } catch { setNote({ bad: true, text: t.failed }); }
  });
  const save = () => run(async () => apply(await saveDraftAction(saved.slug, saved.rev, page), t.saved));
  const publish = () => run(async () => {
    const state = dirty || !saved.hasDraft ? apply(await saveDraftAction(saved.slug, saved.rev, page), t.saved) : saved;
    if (state) apply(await publishAction(state.slug, state.rev), t.publishedOk, true);
  });

  const pending = pendingByLang(page);
  const pendingLangs = WEB_LANGS.filter((l) => pending[l]);
  const toConfirm = countToConfirm(page);
  const ctx: EditorContext = { lang, hubLang, t, media, editPage: c.editPage, addMedia: (m) => setMedia((list) => [m, ...list]), errors };
  const isSite = page.slug === "site";
  const canPublish = dirty || saved.hasDraft;
  const viewSlug = isSite ? "home" : page.slug;

  const tools = (block: WebBlock) => {
    const i = page.blocks.findIndex((b) => b.id === block.id);
    return !isFixed(block) && <RowButtons t={t} name={t.blocks[block.type]} visible={block.visible} onVisible={() => setBlock({ ...block, visible: !block.visible })}
      onMove={(by) => { if (!(by === -1 && isFixed(page.blocks[i - 1] ?? block))) edit({ ...page, blocks: moveBy(page.blocks, i, by) }); }} />;
  };
  const current = isSite ? page.blocks[0] : page.blocks.find((b) => b.id === selected?.block);
  // En computadora la página mide 1280 px y se reduce para que quepa completa.
  const width = mobile ? 390 : 1280, scale = size.w ? Math.min(1, size.w / width) : 1;
  const device = (on: boolean, label: string, Icon: typeof Monitor) => <button type="button" aria-pressed={mobile === on} aria-label={label} title={label} onClick={() => setMobile(on)} className="flex size-10 items-center justify-center rounded-md text-muted-foreground hover:text-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground lg:size-8"><Icon aria-hidden className="size-4" /></button>;

  // Se resta la barra superior (4rem) y la de acceso simulado (2.75rem, se va en la fase 8).
  return (
    <div data-full className="flex flex-col lg:h-[calc(100dvh-6.75rem)]">
      <div className="flex flex-wrap items-center gap-2 border-b bg-card px-3 py-2 max-lg:sticky max-lg:top-16 max-lg:z-20">
        <Button asChild variant="ghost" size="icon"><Link href="/web/editor" aria-label={t.back} title={t.back}><ArrowLeft aria-hidden /></Link></Button>
        <h2 className="text-base">{name}</h2>
        <div role="status" className={`flex min-w-0 flex-wrap items-center gap-x-3 text-sm ${note?.bad ? "font-medium text-destructive" : "text-muted-foreground"}`}>
          <span>{note?.text ?? (dirty ? t.unsaved : saved.hasDraft ? t.draft : t.noChanges)}</span>
          {note?.web && <a href={`${webUrl}/${lang}${webPath(lang, viewSlug)}`} target="_blank" rel="noopener" className="font-medium text-foreground underline underline-offset-4">{t.viewWeb}</a>}
          {note?.reload && <button type="button" className="min-h-9 underline underline-offset-4" onClick={() => { dirtyRef.current = false; location.reload(); }}>{t.reload}</button>}
          {!note?.bad && saved.hasDraft && !dirty && <button type="button" disabled={busy} className="min-h-9 underline underline-offset-4" onClick={() => setAsk({ kind: "discard" })}>{t.discard}</button>}
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          {!isSite && <><div role="group" aria-label={c.device} className="inline-flex rounded-lg border p-0.5">{device(false, c.desktop, Monitor)}{device(true, c.mobile, Smartphone)}</div>
            <label><span className="sr-only">{t.language}</span><select value={lang} onChange={(e) => setLang(e.target.value as WebLang)} className={fieldClass}>
              {WEB_LANGS.map((l) => <option key={l} value={l}>{LANG_NAMES[l]}{pending[l] ? ` (${pending[l]} ${t.pending})` : ""}</option>)}</select></label>
            {!dirty && <Button asChild variant="ghost" size="icon"><a href={`/preview/${lang}${pagePath(viewSlug)}`} target="_blank" rel="noopener" aria-label={t.preview} title={t.preview}><ExternalLink aria-hidden /></a></Button>}</>}
          {canTranslate && !isSite && <TranslateButton value={page} t={all} onChange={(update) => { setPage(update); setNote(undefined); }} />}
          <Button type="button" variant="outline" disabled={!dirty || busy} onClick={save}>{busy ? t.saving : t.save}</Button>
          <Button type="button" disabled={!canPublish || busy} onClick={() => setAsk({ kind: "publish" })}>{t.publish}</Button>
        </div>
      </div>

      <div className={cn("flex min-h-0 flex-1 max-lg:flex-col", isSite && "max-w-2xl")}>
        <div ref={panel} className={cn("order-2 overflow-y-auto bg-card p-4 lg:order-1 lg:border-r", isSite ? "w-full" : "w-full lg:w-88 lg:shrink-0")}>
          {current ? (
            <>
              {!isSite && <Button type="button" variant="ghost" size="sm" className="-ml-2 text-muted-foreground" onClick={() => choose(null)}><ArrowLeft aria-hidden />{c.back}</Button>}
              <div className="mt-1 mb-4 flex min-h-9 items-center justify-between gap-2"><h3 className="text-lg">{t.blocks[current.type]}{!current.visible && <span className="ml-2 text-sm font-normal text-muted-foreground">{t.hidden}</span>}</h3>{!isSite && tools(current)}</div>
              <BlockFields key={current.id} block={current} saved={saved.page.blocks.find((b) => b.id === current.id)} onChange={setBlock} ctx={ctx} />
            </>
          ) : (
            <>
              <h3 className="text-lg">{c.sections}</h3><p className="mb-3 text-sm text-pretty text-muted-foreground">{c.hint}</p>
              <ul className="flex flex-col gap-1">
                {page.blocks.map((block) => {
                  const bad = errors.some((e) => e.startsWith(`${block.id}.`));
                  const waiting = [...Object.values(block.texts), ...(block.items ?? []).flatMap((x) => Object.values(x.texts))].some((x) => x.pending?.includes(lang));
                  return (
                    <li key={block.id} className="flex items-center rounded-lg ring-1 ring-border hover:bg-muted/60">
                      <button type="button" onClick={() => choose({ block: block.id })} className="min-h-11 min-w-0 flex-1 px-3 py-1.5 text-left text-sm"><span className={cn("block font-medium", !block.visible && "text-muted-foreground line-through")}>{t.blocks[block.type]}</span>
                        {(waiting || bad) && <span className={cn("block text-xs", bad ? "text-destructive" : "text-muted-foreground")}>{bad ? t.invalidField : t.needsTranslation}</span>}</button>
                      {tools(block)}
                    </li>
                  );
                })}
              </ul>
              <details className="mt-6 border-t pt-2"><summary className="flex min-h-11 cursor-pointer items-center font-heading font-bold">{t.seo}</summary>
                <div className="flex flex-col gap-4 pb-3">{(["seoTitle", "seoDescription"] as const).map((k) => <TextField key={k} name={k} value={page[k]} saved={saved.page[k]} ctx={ctx} onChange={(v) => edit({ ...page, [k]: v })} />)}
                  <p className="text-sm text-muted-foreground">{t.seoAll} <Link href="/web/info/seo" className="font-medium text-foreground underline underline-offset-4">{t.goSeo}</Link></p></div></details>
            </>
          )}
          {(isSite || !current) && (
            <details className="border-t pt-2"><summary className="flex min-h-11 cursor-pointer items-center font-heading font-bold">{t.versions}</summary>
              <ul className="divide-y">
                {[...saved.versions.filter((v) => v.publishedAt), { id: "initial", publishedAt: "", by: undefined }].map((v) => {
                  const label = v.publishedAt ? `${formatDateTime(v.publishedAt, hubLang)}${v.by ? ` ${t.by} ${v.by}` : ""}` : t.initial;
                  return <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"><span>{label}</span>
                    <Button type="button" variant="outline" size="sm" disabled={busy || dirty} aria-label={`${t.restore}: ${label}`} title={dirty ? t.unsaved : undefined} onClick={() => run(async () => apply(await restoreAction(saved.slug, saved.rev, v.id), t.restored))}>{t.restore}</Button></li>;
                })}
              </ul></details>
          )}
        </div>
        {!isSite && (
          <div className="order-1 flex min-w-0 flex-1 bg-muted p-3 max-lg:h-[60dvh] lg:order-2 lg:py-4 lg:pr-12 lg:pl-4">
            <div ref={stage} className="flex min-w-0 flex-1 justify-center overflow-hidden">
              <div className="shrink-0 overflow-hidden rounded-xl bg-espuma shadow-lg ring-1 ring-foreground/10" style={{ width: width * scale, height: "100%" }}>
                <iframe ref={frame} title={c.frame} src={`/preview/${hubLang}${pagePath(viewSlug)}?edit=1`} onLoad={() => setReady(true)} className="origin-top-left border-0" style={{ width, height: size.h ? size.h / scale : "100%", transform: `scale(${scale})` }} />
              </div>
            </div>
          </div>
        )}
      </div>

      <Dialog open={ask?.kind === "publish"} onOpenChange={() => setAsk(undefined)} title={t.publishTitle}>
        <p>{t.publishText}</p>
        {pendingLangs.length > 0 && <p className="mt-3 rounded-lg bg-arena p-3 text-noche">{t.publishPending} <strong>{pendingLangs.map((l) => LANG_NAMES[l]).join(", ")}</strong>.</p>}
        {toConfirm > 0 && <p className="mt-3">{toConfirm} {t.publishConfirm}</p>}
        <DialogFooter><Button type="button" onClick={publish}>{t.publish}</Button><Button type="button" variant="ghost" onClick={() => setAsk(undefined)}>{t.cancel}</Button></DialogFooter>
      </Dialog>
      <Dialog open={ask?.kind === "discard"} onOpenChange={() => setAsk(undefined)} title={t.discardTitle}>
        <p>{t.discardText}</p>
        <DialogFooter><Button type="button" onClick={() => run(async () => apply(await discardAction(saved.slug, saved.rev), t.discarded))}>{t.discard}</Button><Button type="button" variant="ghost" onClick={() => setAsk(undefined)}>{t.cancel}</Button></DialogFooter>
      </Dialog>
      <Dialog open={ask?.kind === "leave"} onOpenChange={() => setAsk(undefined)} title={t.leaveTitle}>
        <p>{t.leaveText}</p>
        <DialogFooter><Button type="button" onClick={() => setAsk(undefined)}>{t.stay}</Button>
          <Button type="button" variant="ghost" onClick={() => { if (ask?.kind === "leave") { dirtyRef.current = false; setPage(saved.page); setAsk(undefined); router.push(ask.href); } }}>{t.leave}</Button></DialogFooter>
      </Dialog>
    </div>
  );
}
