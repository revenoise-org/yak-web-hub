"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { discardAction, publishAction, restoreAction, saveDraftAction } from "@/app/hub/web-actions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { EditorResult, EditorState } from "@/lib/data/editor";
import type { HubLang, MediaFile, WebBlock, WebLang, WebPage } from "@/lib/data/types";
import { formatDateTime } from "@/lib/hub/format";
import type { HubStrings } from "@/lib/i18n/hub";
import { pagePath } from "@/lib/web/content";
import { countToConfirm, isFixed, pendingByLang } from "@/lib/web/edit";
import { LANG_NAMES, WEB_LANGS } from "@/lib/web/langs";
import { BlockFields, moveBy, RowButtons, TextField, type EditorContext } from "./block-fields";

type Ask = { kind: "publish" } | { kind: "discard" } | { kind: "leave"; href: string };

export function PageEditor({ initial, initialMedia, t, hubLang, webUrl }: { initial: EditorState; initialMedia: MediaFile[]; t: HubStrings["editor"]; hubLang: HubLang; webUrl: string }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [page, setPage] = useState<WebPage>(initial.page);
  const [media, setMedia] = useState(initialMedia);
  const [lang, setLang] = useState<WebLang>(hubLang);
  const [errors, setErrors] = useState<string[]>([]);
  const [note, setNote] = useState<{ text: string; bad?: boolean; reload?: boolean; web?: boolean }>();
  const [ask, setAsk] = useState<Ask>();
  const [busy, start] = useTransition();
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
  const ctx: EditorContext = { lang, hubLang, t, media, addMedia: (m) => setMedia((list) => [m, ...list]), errors };
  const isSite = page.slug === "site";
  const canPublish = dirty || saved.hasDraft;
  const viewSlug = isSite ? "home" : page.slug;

  return (
    <>
      <div className="sticky top-16 z-20 -mx-4 mt-3 border-b bg-background px-4 py-2 sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-2">
          {!isSite && <label className="mr-auto flex items-center gap-2 text-sm font-medium max-sm:w-full"><span className="max-sm:sr-only">{t.language}</span>
            <select value={lang} onChange={(e) => setLang(e.target.value as WebLang)} className="h-11 min-w-0 rounded-lg border border-input bg-background px-2 text-base max-sm:flex-1 lg:text-sm">
              {WEB_LANGS.map((l) => <option key={l} value={l}>{LANG_NAMES[l]}{pending[l] ? ` (${pending[l]} ${t.pending})` : ""}</option>)}
            </select></label>}
          <div className="grid grid-cols-3 gap-2 max-sm:w-full sm:flex">
          <Button type="button" variant="outline" className="max-sm:px-1 max-sm:text-xs max-sm:leading-tight" disabled={!dirty || busy} onClick={save}>{busy ? t.saving : t.save}</Button>
          {dirty ? <Button type="button" variant="outline" className="max-sm:px-1 max-sm:text-xs max-sm:leading-tight" disabled title={t.previewFirst}>{t.preview}</Button>
            : <Button asChild variant="outline" className="max-sm:px-1 max-sm:text-xs max-sm:leading-tight"><a href={`/preview/${lang}${pagePath(viewSlug)}`} target="_blank" rel="noopener">{t.preview}</a></Button>}
          <Button type="button" className="max-sm:px-1 max-sm:text-xs max-sm:leading-tight" disabled={!canPublish || busy} onClick={() => setAsk({ kind: "publish" })}>{t.publish}</Button>
          </div>
        </div>
        <div role="status" className={`mt-2 flex flex-wrap items-center gap-x-3 text-sm ${note?.bad ? "font-medium text-destructive" : "text-muted-foreground"}`}>
          <span>{note?.text ?? (dirty ? t.unsaved : saved.hasDraft ? t.draft : t.noChanges)}</span>
          {note?.web && <a href={`${webUrl}/${lang}${pagePath(viewSlug)}`} target="_blank" rel="noopener" className="font-medium text-foreground underline underline-offset-4">{t.viewWeb}</a>}
          {note?.reload && <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => { dirtyRef.current = false; location.reload(); }}>{t.reload}</button>}
          {!note?.bad && saved.hasDraft && !dirty && <button type="button" disabled={busy} className="min-h-8 underline underline-offset-4" onClick={() => setAsk({ kind: "discard" })}>{t.discard}</button>}
        </div>
      </div>

      <ul className="mt-6 flex flex-col gap-3">
        {page.blocks.map((block, i) => {
          const fixed = isFixed(block);
          const bad = errors.some((e) => e.startsWith(`${block.id}.`));
          const blockPending = [...Object.values(block.texts), ...(block.items ?? []).flatMap((x) => Object.values(x.texts))].some((x) => x.pending?.includes(lang));
          return (
            <li key={block.id} className="relative rounded-xl border bg-card">
              <details open={bad || page.blocks.length < 3 || undefined}>
                <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-x-3 py-3 pr-36 pl-3 sm:pl-4">
                  <h2 className={`text-lg ${block.visible ? "" : "text-muted-foreground line-through"}`}>{t.blocks[block.type]}</h2>
                  {!block.visible && <span className="text-sm text-muted-foreground">{t.hidden}</span>}
                  {blockPending && <span className="text-sm">{t.needsTranslation}</span>}
                </summary>
                <BlockFields block={block} saved={saved.page.blocks.find((b) => b.id === block.id)} onChange={setBlock} ctx={ctx} />
              </details>
              {!fixed && !isSite && <div className="absolute top-1 right-1"><RowButtons t={t} name={t.blocks[block.type]} visible={block.visible} onVisible={() => setBlock({ ...block, visible: !block.visible })}
                onMove={(by) => { if (!(by === -1 && isFixed(page.blocks[i - 1] ?? block))) edit({ ...page, blocks: moveBy(page.blocks, i, by) }); }} /></div>}
            </li>
          );
        })}
      </ul>

      {!isSite && (
        <details className="mt-3 rounded-xl border bg-card">
          <summary className="min-h-11 cursor-pointer px-4 py-3"><h2 className="inline text-lg">{t.seo}</h2></summary>
          <div className="flex flex-col gap-4 px-4 pb-5">
            {(["seoTitle", "seoDescription"] as const).map((k) => <TextField key={k} name={k} value={page[k]} saved={saved.page[k]} ctx={ctx} onChange={(v) => edit({ ...page, [k]: v })} />)}
          </div>
        </details>
      )}

      <section aria-labelledby="versiones" className="mt-10">
        <h2 id="versiones" className="text-xl">{t.versions}</h2>
        <ul className="mt-2 divide-y border-y">
          {[...saved.versions.filter((v) => v.publishedAt), { id: "initial", publishedAt: "", by: undefined }].map((v) => {
            const label = v.publishedAt ? `${formatDateTime(v.publishedAt, hubLang)}${v.by ? ` ${t.by} ${v.by}` : ""}` : t.initial;
            return <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span>{label}</span>
              <Button type="button" variant="ghost" disabled={busy || dirty} aria-label={`${t.restore}: ${label}`} title={dirty ? t.unsaved : undefined} onClick={() => run(async () => apply(await restoreAction(saved.slug, saved.rev, v.id), t.restored))}>{t.restore}</Button></li>;
          })}
        </ul>
      </section>

      <Dialog open={ask?.kind === "publish"} onOpenChange={() => setAsk(undefined)} title={t.publishTitle}>
        <p>{t.publishText}</p>
        {pendingLangs.length > 0 && <p className="mt-3 rounded-lg bg-arena p-3 text-noche">{t.publishPending} <strong>{pendingLangs.map((l) => LANG_NAMES[l]).join(", ")}</strong>.</p>}
        {toConfirm > 0 && <p className="mt-3">{toConfirm} {t.publishConfirm}</p>}
        <div className="mt-5 flex flex-wrap gap-2"><Button type="button" onClick={publish}>{t.publish}</Button><Button type="button" variant="ghost" onClick={() => setAsk(undefined)}>{t.cancel}</Button></div>
      </Dialog>
      <Dialog open={ask?.kind === "discard"} onOpenChange={() => setAsk(undefined)} title={t.discardTitle}>
        <p>{t.discardText}</p>
        <div className="mt-5 flex flex-wrap gap-2"><Button type="button" onClick={() => run(async () => apply(await discardAction(saved.slug, saved.rev), t.discarded))}>{t.discard}</Button><Button type="button" variant="ghost" onClick={() => setAsk(undefined)}>{t.cancel}</Button></div>
      </Dialog>
      <Dialog open={ask?.kind === "leave"} onOpenChange={() => setAsk(undefined)} title={t.leaveTitle}>
        <p>{t.leaveText}</p>
        <div className="mt-5 flex flex-wrap gap-2"><Button type="button" onClick={() => setAsk(undefined)}>{t.stay}</Button>
          <Button type="button" variant="ghost" onClick={() => { if (ask?.kind === "leave") { dirtyRef.current = false; setPage(saved.page); setAsk(undefined); router.push(ask.href); } }}>{t.leave}</Button></div>
      </Dialog>
    </>
  );
}
