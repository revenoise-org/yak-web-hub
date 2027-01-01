"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { CloudDownload } from "lucide-react";
import { saveHouseAction } from "@/app/hub/web-actions";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/ui/field";
import type { EditorState } from "@/lib/data/editor";
import type { HubLang, MediaFile, WebBlock, WebLang } from "@/lib/data/types";
import type { HubStrings } from "@/lib/i18n/hub";
import { HOUSE_BLOCKS, type HouseTab } from "@/lib/web/blocks";
import {  } from "@/lib/web/content";
import { LANG_NAMES, WEB_LANGS } from "@/lib/web/langs";
import { withPhotoItems } from "@/lib/web/words";
import { webPath } from "@/lib/web/paths";
import { BlockFields } from "./block-fields";
import { CloudbedsPull } from "./cloudbeds-pull";
import { TranslateButton } from "./translate-button";
import { useLeaveGuard } from "./use-leave";

/** Página donde se nota cada pestaña, si no es la suya. */
const SHOWN: Partial<Record<HouseTab, string>> = { house: "contact", contact: "contact", services: "home", frame: "home", business: "home", map: "home", words: "book", photos: "gallery", look: "home" };

/** Campos de la casa: un solo bloque de la página, que se publica al guardar. */
export function HouseForm({ tab, blockId, initial, initialMedia, hubLang, t: all, webUrl, keys, canTranslate, tablesOpen }: { tab: HouseTab; blockId: string; initial: EditorState; initialMedia: MediaFile[]; hubLang: HubLang; t: HubStrings; webUrl: string; /** Puede abrir Llaves. */ keys: boolean; /** Solo Super admin. */ canTranslate: boolean; /** La web ya puede guardar solicitudes de mesa. */ tablesOpen: boolean }) {
  const t = all.house, e = all.editor;
  const find = (s: EditorState) => { const b = s.page.blocks.find((x) => x.id === blockId)!; return b.type === "site_photos" ? withPhotoItems(b, initialMedia, WEB_LANGS) : b; };
  const [saved, setSaved] = useState(initial);
  const [block, setBlock] = useState<WebBlock>(find(initial));
  const [media, setMedia] = useState(initialMedia);
  const [lang, setLang] = useState<WebLang>(hubLang);
  const [errors, setErrors] = useState<string[]>([]);
  const [note, setNote] = useState<{ text: string; bad?: boolean; web?: boolean; reload?: boolean }>();
  const [pull, setPull] = useState(false);
  const [busy, start] = useTransition();
  const dirty = JSON.stringify(block) !== JSON.stringify(find(saved));
  useLeaveGuard(dirty, e);

  const change = (next: WebBlock) => { setBlock(next); setNote(undefined); };
  const save = () => start(async () => {
    try {
      const result = await saveHouseAction(saved.slug, saved.rev, block);
      if (!result.ok) { setErrors(result.fields); return setNote({ bad: true, text: result.error === "conflict" ? e.conflict : e.invalid, reload: result.error === "conflict" }); }
      setErrors([]); setSaved(result.state); setBlock(find(result.state)); setNote({ text: t.saved, web: true });
    } catch { setNote({ bad: true, text: e.failed }); }
  });
  const source = HOUSE_BLOCKS.find((h) => h.id === tab)!, only = "only" in source ? source.only : undefined;
  // Horarios, dirección y enlaces no se traducen.
  const hasTexts = block.type !== "site" && block.type !== "table_form" && block.type !== "site_look";
  const canPull = tab === "house" || tab === "services" || tab === "rooms";
  return (
    <div className="max-w-3xl">
      {saved.hasDraft && <p className="mb-4 rounded-lg bg-arena p-3 text-sm text-noche">{t.draft}</p>}
      {tab === "tables" && !tablesOpen && <p className="mb-4 rounded-lg bg-arena p-3 text-sm text-noche">{t.tablesClosed}</p>}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        {hasTexts && <label><span className="sr-only">{e.language}</span><select value={lang} onChange={(ev) => setLang(ev.target.value as WebLang)} className={fieldClass}>{WEB_LANGS.map((l) => <option key={l} value={l}>{LANG_NAMES[l]}</option>)}</select></label>}
        {hasTexts && canTranslate && <TranslateButton value={block} t={all} onChange={(update) => { setBlock(update); setNote(undefined); }} />}
        {canPull && <Button type="button" variant="outline" onClick={() => setPull(true)}><CloudDownload aria-hidden />{t.pull}</Button>}
      </div>
      {(tab === "blog" || tab === "rules") && <p className="mb-4 max-w-prose text-sm text-muted-foreground">{tab === "blog" ? t.blogHint : <>{t.rulesHint} <Link href="/web/info/words" className="font-medium text-foreground underline underline-offset-4">{t.tabs.words}</Link>.</>}</p>}
      <BlockFields data only={only} block={block} saved={find(saved)} onChange={change} ctx={{ lang, hubLang, t: e, media, editPage: "", addMedia: (m) => setMedia((list) => [m, ...list]), errors }} />
      <div className="sticky bottom-0 z-10 -mx-4 mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t bg-background px-4 py-3 sm:mx-0 sm:px-0">
        <Button type="button" disabled={!dirty || busy} onClick={save}>{busy ? e.saving : t.save}</Button>
        <p role="status" className={`min-w-0 flex-1 text-sm ${note?.bad ? "font-medium text-destructive" : "text-muted-foreground"}`}>{note?.text ?? (dirty ? e.unsaved : "")}{" "}
          {note?.web && <a href={`${webUrl}/${lang}${webPath(lang, SHOWN[tab] ?? saved.slug)}`} target="_blank" rel="noopener" className="font-medium text-foreground underline underline-offset-4">{e.viewWeb}</a>}
          {note?.reload && <button type="button" className="font-medium underline underline-offset-4" onClick={() => location.reload()}>{e.reload}</button>}</p>
      </div>
      {pull && canPull && <CloudbedsPull tab={tab} block={block} saved={find(saved)} lang={lang} hubLang={hubLang} t={all} keysLink={keys && <Link href="/settings/keys" className="font-medium underline underline-offset-4">{t.goKeys}</Link>}
        onClose={() => setPull(false)} onApply={(next, added, failed) => { setMedia((list) => [...added, ...list]); setBlock(next); setPull(false); setNote({ text: `${t.applied}${failed ? ` ${failed} ${t.photosFailed}` : ""}` }); }} />}
    </div>
  );
}
