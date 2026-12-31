"use client";

import { useEffect, useRef, useState } from "react";
import { WebPageView } from "@/components/web/page-view";
import type { BlockType, WebLang, WebPage } from "@/lib/data/types";
import type { SiteContent } from "@/lib/data/web";
import { markOf, parseMark, type FromCanvas, type Mark, type ToCanvas } from "@/lib/web/marks";

/** La página real dentro del editor: recibe el borrador en vivo y avisa qué texto o foto se eligió. No guarda nada. */
export function EditCanvas({ lang, page, content, names }: { lang: WebLang; page: WebPage; content: SiteContent; names: Partial<Record<BlockType, string>> }) {
  const [live, setLive] = useState<Omit<ToCanvas, "type">>({ lang, page, media: [], selected: null, scroll: false });
  const root = useRef<HTMLDivElement>(null);
  const tell = (message: FromCanvas) => window.parent.postMessage(message, window.location.origin);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent || e.data?.type !== "edit-page") return;
      setLive(e.data as ToCanvas);
    };
    window.addEventListener("message", onMessage);
    tell({ type: "edit-ready" });
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Marca lo elegido y, si se eligió desde el panel, baja hasta ahí.
  const { selected, scroll } = live, key = selected ? markOf(selected) : "";
  useEffect(() => {
    const box = root.current;
    if (!box) return;
    box.querySelectorAll("[data-on]").forEach((x) => x.removeAttribute("data-on"));
    if (!selected) return;
    const block = box.querySelector(`[data-block="${CSS.escape(selected.block)}"]`);
    const target = (selected.field && box.querySelector(`[data-edit="${CSS.escape(key)}"]`)) || (selected.item && box.querySelector(`[data-edit^="${CSS.escape(`${selected.block}|${selected.item}|`)}"]`)) || block;
    target?.setAttribute("data-on", "");
    if (scroll) target?.scrollIntoView({ block: target === block ? "start" : "center", behavior: "smooth" });
  }, [selected, key, scroll, live.page, live.lang]);

  /** Nada navega ni se envía: cada clic solo elige. */
  const pick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const at = e.target as Element, block = at.closest("[data-block]")?.getAttribute("data-block");
    const mark: Mark | null = parseMark(at.closest("[data-edit]")?.getAttribute("data-edit")) ?? (block ? { block } : null);
    if (mark) tell({ type: "edit-select", mark });
  };
  // Las fichas ocultas no salen en la web; se ven en el panel.
  const shown = { ...live.page, blocks: live.page.blocks.map((b) => ({ ...b, items: b.items?.filter((i) => i.visible) })) };
  const media = live.media.length ? Object.fromEntries(live.media.map((m) => [m.id, m])) : content.media;
  return (
    <div ref={root} lang={live.lang} className="edit-canvas" onClickCapture={pick} onSubmitCapture={(e) => e.preventDefault()}>
      <WebPageView lang={live.lang} page={shown} content={{ ...content, media }} preview edit={names} />
    </div>
  );
}
