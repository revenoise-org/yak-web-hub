"use client";

import { useEffect, useState, useTransition } from "react";
import { pullAction, pullPhotosAction } from "@/app/hub/web-actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { fieldClass } from "@/components/ui/field";
import type { Pulled, PulledRoom } from "@/lib/data/house";
import type { HubLang, MediaFile, WebBlock, WebItem, WebLang } from "@/lib/data/types";
import type { HubStrings } from "@/lib/i18n/hub";
import { webStrings } from "@/lib/i18n/web";
import { editText } from "@/lib/web/edit";
import { LANG_NAMES, WEB_LANGS } from "@/lib/web/langs";
import { pickText } from "@/lib/web/localized";
import { matchRoom } from "@/lib/web/stay";

type Part = "name" | "text" | "details" | "photos";
interface Choice { to: string; parts: Record<Part, boolean> }
const NEW = "new", SKIP = "skip", EMPTY = { values: {} };
/** En una ficha que ya existe solo se marcan los datos: los textos y fotos que alguien cuidó no se pisan sin querer. */
const partsFor = (isNew: boolean): Choice["parts"] => ({ name: isNew, text: isNew, details: true, photos: false });

/** Enseña lo que hay en Cloudbeds y llena los campos elegidos. No guarda ni publica. */
export function CloudbedsPull({ tab, block, saved, lang, hubLang, t: all, keysLink, onApply, onClose }: { tab: "house" | "services" | "rooms"; block: WebBlock; saved: WebBlock; lang: WebLang; hubLang: HubLang; t: HubStrings; keysLink: React.ReactNode; onApply: (b: WebBlock, media: MediaFile[], failed: number) => void; onClose: () => void }) {
  const t = all.house, f = all.editor.fields, items = block.items ?? [];
  const [data, setData] = useState<Pulled>();
  const [rooms, setRooms] = useState<Record<string, Choice>>({});
  const [facts, setFacts] = useState<string[]>([]);
  const [busy, start] = useTransition();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    pullAction(tab).catch((): Pulled => ({ ok: false, reason: "failed" })).then((d) => {
      if (!live) return;
      setData(d);
      if (!d.ok) return;
      setRooms(Object.fromEntries(d.rooms.map((r) => { const to = matchRoom(r, items)?.id ?? NEW; return [r.id, { to, parts: partsFor(to === NEW) }]; })));
      setFacts([...Object.keys(d.facts).filter((k) => d.facts[k] && d.facts[k] !== block.facts?.[k]), ...d.amenities]);
    });
    return () => { live = false; };
    // Se consulta una vez, al abrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fillRoom = (r: PulledRoom, { to, parts }: Choice, item: WebItem | undefined, photos: MediaFile[]): WebItem => {
    const old = item ?? { id: crypto.randomUUID(), visible: true, texts: {}, plain: {} }, before = saved.items?.find((x) => x.id === to)?.texts ?? {};
    const put = (k: "name" | "text") => (parts[k] && r[k] ? { [k]: editText(before[k] ?? EMPTY, old.texts[k] ?? EMPTY, lang, r[k]) } : {});
    return {
      ...old, texts: { ...old.texts, ...put("name"), ...put("text") }, plain: { ...old.plain, cloudbedsId: r.id, code: r.code, ...(parts.details && r.people > 0 && { people: String(r.people) }) },
      ...(parts.details && { roomKind: r.shared ? "shared" as const : "private" as const, features: [...new Set([...(old.features ?? []), ...r.features])] }),
      ...(photos.length > 0 && { mediaId: photos[0].id, mediaIds: photos.slice(1).map((m) => m.id) }),
    };
  };
  const apply = () => start(async () => {
    if (!data?.ok) return;
    setFailed(false);
    try {
      if (tab === "house") return onApply({ ...block, facts: { ...block.facts, ...Object.fromEntries(Object.entries(data.facts).filter(([k]) => facts.includes(k))) } }, [], 0);
      if (tab === "services") {
        // Muestra los que ya están y agrega los que se habían quitado. Nunca oculta ninguno.
        const found = data.amenities.filter((a) => facts.includes(a));
        return onApply({ ...block, items: [...items.map((i) => (found.some((a) => a === i.id) ? { ...i, visible: true } : i)), ...found.filter((a) => !items.some((i) => i.id === a)).map((a) => ({ id: a, visible: true, plain: { icon: a }, texts: { name: { values: Object.fromEntries(WEB_LANGS.map((l) => [l, webStrings[l].amenities[a]])) } } }))] }, [], 0);
      }
      let next = items, missed = 0;
      const added: MediaFile[] = [];
      for (const r of data.rooms) {
        const choice = rooms[r.id];
        if (choice.to === SKIP) continue;
        const got = choice.parts.photos && r.photos ? await pullPhotosAction(r.id) : { media: [], failed: 0 };
        added.push(...got.media); missed += got.failed;
        const filled = fillRoom(r, choice, next.find((x) => x.id === choice.to), got.media);
        next = next.some((x) => x.id === filled.id) ? next.map((x) => (x.id === filled.id ? filled : x)) : [...next, filled];
      }
      onApply({ ...block, items: next }, added, missed);
    } catch { setFailed(true); }
  });
  const check = (label: string, on: boolean, onChange: () => void, note?: string) => <label className="flex min-h-9 items-start gap-2 py-1.5 text-sm"><input type="checkbox" checked={on} onChange={onChange} className="mt-0.5 size-4 shrink-0 accent-primary" /><span className="min-w-0"><span className="font-medium">{label}</span>{note && <span className="block break-words text-muted-foreground">{note}</span>}</span></label>;
  const toggleFact = (k: string) => setFacts((l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]));
  const set = (id: string, c: Partial<Choice>) => setRooms((all) => ({ ...all, [id]: { ...all[id], ...c } }));
  const nothing = data?.ok && (tab === "rooms" ? !data.rooms.length : tab === "services" ? !data.amenities.length : !Object.values(data.facts).some(Boolean));

  return (
    <Dialog open onOpenChange={() => !busy && onClose()} title={t.pullTitle} description={t.pullText} closeLabel={all.close} wide>
      {!data && <p role="status">{t.pulling}</p>}
      {data && !data.ok && <p role="alert">{data.reason === "no_key" ? <>{t.noKey} {keysLink}</> : t.pullFailed}</p>}
      {nothing && <p>{t.empty}</p>}
      {data?.ok && tab === "house" && <div className="divide-y">
        {Object.entries(data.facts).filter(([, v]) => v).map(([k, v]) => <div key={k}>{check(`${f[k]}: ${v}`, facts.includes(k), () => toggleFact(k), `${t.now}: ${block.facts?.[k] || t.blank}`)}</div>)}
      </div>}
      {data?.ok && tab === "services" && <div className="divide-y">{data.amenities.map((a) => <div key={a}>{check(webStrings[hubLang].amenities[a], facts.includes(a), () => toggleFact(a))}</div>)}</div>}
      {data?.ok && data.rooms.length > 0 && <>
        <p className="mb-3 text-sm text-muted-foreground">{t.language} {LANG_NAMES[lang]}.</p>
        <ul className="flex flex-col gap-3">{data.rooms.map((r) => {
          const c = rooms[r.id];
          return c && (
            <li key={r.id} className="rounded-lg border p-3">
              <div className="flex flex-wrap items-center justify-between gap-3"><p className="font-medium">{r.name}</p>
                <label className="flex items-center gap-2 text-sm">{t.into}<select value={c.to} onChange={(e) => set(r.id, { to: e.target.value, parts: partsFor(e.target.value === NEW) })} className={fieldClass}>
                  {items.map((i) => <option key={i.id} value={i.id}>{pickText(i.texts.name, hubLang) || all.editor.untitled}</option>)}<option value={NEW}>{t.newRoom}</option><option value={SKIP}>{t.skip}</option></select></label></div>
              {c.to !== SKIP && <div className="mt-1 flex flex-wrap gap-x-5">{(["name", "text", "details", "photos"] as const).filter((p) => (p !== "text" || r.text) && (p !== "photos" || r.photos)).map((p) => <div key={p}>{check(p === "photos" ? `${t.fill.photos} (${r.photos})` : t.fill[p], c.parts[p], () => set(r.id, { parts: { ...c.parts, [p]: !c.parts[p] } }))}</div>)}</div>}
            </li>);
        })}</ul></>}
      {failed && <p role="alert" className="mt-3 text-destructive">{t.pullFailed}</p>}
      {data?.ok && !nothing && <DialogFooter><Button type="button" variant="outline" disabled={busy} onClick={onClose}>{all.editor.cancel}</Button><Button type="button" disabled={busy} onClick={apply}>{busy ? t.pulling : t.apply}</Button></DialogFooter>}
    </Dialog>
  );
}
