"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, Globe, SlidersHorizontal } from "lucide-react";
import { duplicateWeekAction, publicSettingAction, publishWeekAction, shownFieldAction } from "@/app/hub/hub-actions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { fieldClass } from "@/components/ui/field";
import { CARD_FIELDS, WEB_FIELDS } from "@/lib/agenda/show";
import { weekStart } from "@/lib/agenda/week";
import type { WeekView } from "@/lib/data/agenda";
import type { HubLang } from "@/lib/data/types";
import { formatDay } from "@/lib/hub/format";
import type { HubStrings } from "@/lib/i18n/hub";
import { addDays, isDate } from "@/lib/web/booking";

export function PublishWeek({ startsOn, t }: { startsOn: string; t: HubStrings["agenda"] }) {
  const [pending, start] = useTransition();
  return <Button disabled={pending} onClick={() => start(() => publishWeekAction(startsOn))}><Globe aria-hidden />{t.publish}</Button>;
}

export function DuplicateWeek({ startsOn, lang, t: all }: { startsOn: string; lang: HubLang; t: HubStrings }) {
  const t = all.agenda;
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(addDays(startsOn, 7));
  const [count, setCount] = useState(0);
  const [problem, setProblem] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();
  const target = isDate(date) ? weekStart(date) : null;
  const go = (replace: boolean) => {
    if (!target || target === startsOn) return setProblem(t.sameWeek);
    setProblem("");
    start(async () => {
      try {
        const out = await duplicateWeekAction(startsOn, target, replace);
        if (!out.ok) return setCount(out.count);
        setOpen(false); setCount(0);
        router.push(`/agenda/week?w=${target}`);
      } catch { setProblem(all.records.failed); }
    });
  };
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}><Copy aria-hidden />{t.duplicate}</Button>
      <Dialog open={open} onOpenChange={(v) => { setOpen(v); setCount(0); }} title={t.duplicate}>
        <p>{t.duplicateText}</p>
        <label className="mt-4 block text-sm font-medium">{all.fields.date}<input type="date" value={date} onChange={(e) => { setDate(e.target.value); setCount(0); setProblem(""); }} className={`mt-1 ${fieldClass}`} /></label>
        {target && <p className="mt-2 text-sm text-muted-foreground">{t.weekOf} {formatDay(target, lang)}</p>}
        {count > 0 && <p role="alert" className="mt-4 rounded-lg bg-arena p-3 text-noche">{t.hasContent} <strong>{count}</strong>.</p>}
        {problem && <p role="alert" className="mt-3 font-medium text-destructive">{problem}</p>}
        <div className="mt-5 flex flex-wrap gap-2"><Button disabled={pending || !target} onClick={() => go(count > 0)}>{count > 0 ? t.replace : t.duplicateDo}</Button><Button variant="ghost" onClick={() => setOpen(false)}>{all.records.cancel}</Button></div>
      </Dialog>
    </>
  );
}

/** Interruptor que guarda al momento. */
export function PublicSwitch({ name, value, label }: { name: "showPrices" | "showStatus" | "showPromos" | "showRibbon"; value: boolean; label: string }) {
  const [pending, start] = useTransition();
  return <label className="flex min-h-11 items-center gap-3"><input type="checkbox" role="switch" checked={value} disabled={pending} onChange={(e) => { const next = e.target.checked; start(() => publicSettingAction(name, next)); }} className="size-5 accent-primary" />{label}</label>;
}

function FieldSwitch({ place, field, value, label }: { place: "card" | "web"; field: string; value: boolean; label: string }) {
  const [pending, start] = useTransition();
  return <label className="flex min-h-11 items-center gap-3"><input type="checkbox" role="switch" checked={value} disabled={pending} onChange={(e) => { const next = e.target.checked; start(() => shownFieldAction(place, field, next)); }} className="size-5 shrink-0 accent-primary" />{label}</label>;
}

/** Qué datos llevan las fichas del Hub y la agenda de la web. */
export function ShownFields({ week, t: all }: { week: WeekView; t: HubStrings }) {
  const t = all.agenda, [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}><SlidersHorizontal aria-hidden />{t.show}</Button>
      <Dialog open={open} wide onOpenChange={setOpen} title={t.show} description={t.showText} closeLabel={all.close}>
        <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <fieldset><legend className="mb-1 font-heading text-lg font-bold">{t.showCards}</legend>{CARD_FIELDS.map((f) => <FieldSwitch key={f} place="card" field={f} value={week.shows.card.includes(f)} label={t.showField[f]} />)}</fieldset>
          <fieldset><legend className="mb-1 font-heading text-lg font-bold">{t.showWeb}</legend>{WEB_FIELDS.map((f) => <FieldSwitch key={f} place="web" field={f} value={week.shows.web.includes(f)} label={t.showField[f]} />)}
            <PublicSwitch name="showPrices" value={week.settings.showPrices} label={t.showPrices} /><PublicSwitch name="showStatus" value={week.settings.showStatus} label={t.showStatus} />
            <p className="mt-1 text-sm text-muted-foreground">{t.publicNote}</p></fieldset>
        </div>
      </Dialog>
    </>
  );
}
