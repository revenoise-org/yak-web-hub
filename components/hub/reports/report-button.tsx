"use client";

import { useState, useTransition } from "react";
import { Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createReportAction, deleteReportAction } from "@/app/hub/settings-actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogFooter } from "@/components/ui/dialog";
import { Confirm } from "@/components/ui/confirm";
import { fieldClass } from "@/components/ui/field";
import { toast } from "@/components/ui/toast";
import type { HubStrings } from "@/lib/i18n/hub";

/** Pide un reporte del tablero que se está viendo, con el mismo periodo. */
export function ReportButton({ dashboard, query, ready, t }: { dashboard: string; query: Record<string, string>; ready: boolean; t: HubStrings }) {
  const r = t.report, router = useRouter();
  const [open, setOpen] = useState(false), [question, setQuestion] = useState(""), [error, setError] = useState("");
  const [pending, start] = useTransition();
  return (
    <>
      <Button onClick={() => { setError(""); setOpen(true); }}><Sparkles aria-hidden />{r.make}</Button>
      <Dialog open={open} onOpenChange={(o) => { if (!pending) setOpen(o); }} title={r.title} description={r.intro} closeLabel={r.cancel}>
        {!ready ? <><p>{r.noKey}</p><DialogFooter><Button asChild><Link href="/settings/account">{r.goAccount}</Link></Button></DialogFooter></> : (
          <form onSubmit={(e) => { e.preventDefault(); setError(""); start(async () => { try { const made = await createReportAction(dashboard, query, question); if (made.ok) router.push(`/metrics/reports/${made.id}`); else setError(r.errors[made.reason]); } catch { setError(r.errors.failed); } }); }}>
            <label className="text-sm font-medium">{r.question}<textarea value={question} onChange={(e) => setQuestion(e.target.value)} rows={3} maxLength={500} disabled={pending} className={`mt-1 ${fieldClass}`} /></label>
            <p className="mt-1 text-sm text-muted-foreground">{r.questionHint}</p><p className="mt-3 text-sm text-muted-foreground">{r.sends}</p>
            <p role="status" className="mt-3 text-sm font-medium">{pending ? r.writing : ""}</p>{error && <p role="alert" className="mt-3 text-sm font-medium text-destructive">{error}</p>}
            <DialogFooter><Button type="button" variant="outline" disabled={pending} onClick={() => setOpen(false)}>{r.cancel}</Button><Button disabled={pending}>{r.start}</Button></DialogFooter>
          </form>)}
      </Dialog>
    </>
  );
}
export function PrintButton({ label }: { label: string }) { return <Button variant="outline" onClick={() => window.print()}>{label}</Button>; }
export function DeleteReport({ id, title, t }: { id: string; title: string; t: HubStrings }) {
  const [open, setOpen] = useState(false), [pending, start] = useTransition();
  return <><Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label={`${t.report.remove}: ${title}`} title={t.report.remove} onClick={() => setOpen(true)}><Trash2 aria-hidden /></Button>
    <Confirm open={open} onClose={() => setOpen(false)} busy={pending} title={`${t.report.remove}: ${title}`} action={t.report.remove} cancel={t.report.cancel} onConfirm={() => start(async () => { try { await deleteReportAction(id); setOpen(false); } catch { toast(t.settings.failed, true); } })} /></>;
}
