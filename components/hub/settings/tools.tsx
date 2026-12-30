"use client";

import { useState, useTransition } from "react";
import { checkConnectionAction, resetLevelAction, restoreSamplesAction, saveLevelAction } from "@/app/hub/settings-actions";
import { Button } from "@/components/ui/button";
import type { HubStrings } from "@/lib/i18n/hub";
import type { Level } from "@/lib/permissions/types";
import { AccessEditor } from "./access-editor";

export function LevelForm({ level, t }: { level: Level; t: HubStrings }) {
  const s = t.settings;
  const [value, setValue] = useState<Pick<Level, "sections" | "fields">>({ sections: level.sections, fields: level.fields });
  const [message, setMessage] = useState("");
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  const run = (work: () => Promise<void>) => start(async () => { setMessage(""); try { await work(); setMessage(s.saved); } catch { setMessage(s.failed); } });
  return (
    <form onSubmit={(e) => { e.preventDefault(); run(() => saveLevelAction(level.id, value)); }}>
      <AccessEditor value={value} onChange={(v) => { setMessage(""); setValue({ sections: v.sections ?? {}, fields: v.fields ?? {} }); }} t={t} />
      <div className="sticky bottom-0 -mx-1 mt-6 flex flex-wrap items-center gap-2 border-t bg-background px-1 py-3"><Button disabled={pending}>{pending ? s.saving : s.save}</Button>
        {asking ? <><Button type="button" variant="outline" disabled={pending} onClick={() => { setAsking(false); run(async () => { setValue(await resetLevelAction(level.id)); }); }}>{s.resetSure}</Button><Button type="button" variant="ghost" onClick={() => setAsking(false)}>{s.cancel}</Button></> : <Button type="button" variant="ghost" onClick={() => setAsking(true)}>{s.reset}</Button>}<p role="status" className="text-sm font-medium">{message}</p></div>
    </form>
  );
}

export function CheckButton({ provider, name, t }: { provider: string; name: string; t: HubStrings["settings"] }) {
  const [pending, start] = useTransition();
  return <Button variant="outline" disabled={pending} aria-label={`${t.check}: ${name}`} onClick={() => start(() => checkConnectionAction(provider))}>{pending ? t.checking : t.check}</Button>;
}

export function RestoreSamples({ t }: { t: HubStrings["settings"] }) {
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();
  return <div className="mt-3 flex flex-wrap gap-2">
    {asking ? <><Button disabled={pending} onClick={() => start(async () => { setFailed(false); try { await restoreSamplesAction(); setAsking(false); } catch { setFailed(true); } })}>{t.restoreSure}</Button><Button variant="ghost" onClick={() => setAsking(false)}>{t.cancel}</Button></> : <Button variant="outline" onClick={() => setAsking(true)}>{t.restore}</Button>}
    {failed && <p role="alert" className="w-full text-destructive">{t.failed}</p>}</div>;
}
