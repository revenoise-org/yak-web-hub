import "server-only";
import { randomUUID } from "node:crypto";
import type { ClaudeProblem } from "@/lib/integrations/claude";
import { writeReport } from "@/lib/integrations/claude";
import { byWeeks } from "@/lib/hub/charts";
import { can } from "@/lib/permissions/check";
import { audit } from "./audit";
import { DASHBOARDS, getDashboard, type DashboardId } from "./dashboards";
import { authorize } from "./index";
import { claudeKeyOf } from "./keys";
import type { SpanQuery } from "./metrics";
import { store } from "./store";
import type { AiReport, Id, ReportContent } from "./types";

/** Reportes con IA. Salen de lo mismo que la persona ve en su tablero, así que respetan sus permisos. */
const KEEP = 50;
const cut = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

/** Lo que escribe el modelo se revisa: gráficas y datos que existen, y textos de tamaño razonable. */
export function cleanReport(raw: ReportContent, charts: { id: string; rows: { key: string }[] }[]): ReportContent | null {
  const findings = (Array.isArray(raw?.findings) ? raw.findings : []).slice(0, 5).flatMap((f) => {
    const chart = charts.find((c) => c.id === f.chart);
    return chart && f.title ? [{ title: cut(f.title, 240), explanation: cut(f.explanation, 1500), chart: chart.id, highlight: (Array.isArray(f.highlight) ? f.highlight : []).filter((k) => chart.rows.some((r) => r.key === k)).slice(0, 4), so_what: cut(f.so_what, 800) }] : [];
  });
  const headline = cut(raw?.headline, 400);
  if (!headline || !findings.length) return null;
  return { headline, context: cut(raw.context, 1500), findings, limits: cut(raw.limits, 1200), actions: (Array.isArray(raw.actions) ? raw.actions : []).slice(0, 6).map((a) => ({ action: cut(a.action, 400), reason: cut(a.reason, 600), owner: cut(a.owner, 80), when: cut(a.when, 80) })) };
}

export async function createReport(dashboard: string, query: SpanQuery, question: string): Promise<{ ok: true; id: Id } | { ok: false; reason: ClaudeProblem | "permission" }> {
  const viewer = await authorize("reports", "create"), { user, preference: { lang } } = viewer;
  const id = DASHBOARDS.find((d) => d === dashboard) as DashboardId | undefined;
  if (!id) throw new Error("Tablero desconocido");
  const key = await claudeKeyOf(user.id);
  if (!key) return { ok: false, reason: "no_key" };
  const d = await getDashboard(id, query, lang);
  if (d.problem) return { ok: false, reason: "failed" };
  const all = d.modules.flatMap((m) => ("nature" in m ? [m] : [])).filter((m) => m.rows.length);
  // Periodos largos van por semana: se leen mejor y no llenan la solicitud.
  const charts = all.map((m) => ((m.nature === "time" || m.nature === "rate") && m.rows.length > 92 ? { ...m, rows: byWeeks(m.rows, m.nature === "rate") } : m));
  const asked = cut(question, 500);
  const made = await writeReport(key, {
    lang, dashboard: id, range: `${d.range.from} a ${d.range.to}`, sample: d.sample, question: asked, kpis: d.kpis,
    charts: charts.map(({ id, title, note, unit, series, rows }) => ({ id, title, note, unit, series, rows })), tables: d.modules.flatMap((m) => ("table" in m ? [{ title: m.title, head: m.head, rows: m.table.slice(0, 30) }] : [])),
  });
  if (!made.ok) return made;
  const content = cleanReport(made.content, charts);
  if (!content) return { ok: false, reason: "failed" };
  const used = charts.filter((c) => content.findings.some((f) => f.chart === c.id));
  const report: AiReport = { id: randomUUID(), userId: user.id, dashboard: id, lang, question: asked, sample: d.sample, range: d.range, model: made.model, createdAt: new Date().toISOString(), charts: used, kpis: d.kpis, content };
  await store.update("reports", (rows) => { let n = 0; return [report, ...rows].filter((r) => r.userId !== user.id || ++n <= KEEP); });
  await audit(user.id, "report_created", id);
  return { ok: true, id: report.id };
}
export async function listReports() {
  const viewer = await authorize("reports", "view");
  return { reports: (await store.read("reports")).filter((r) => r.userId === viewer.user.id).map(({ id, dashboard, createdAt, range, content, sample }) => ({ id, dashboard, createdAt, range, sample, headline: content.headline })) };
}
export async function getReport(id: Id): Promise<AiReport | null> {
  const { user } = await authorize("reports", "view");
  return (await store.read("reports")).find((r) => r.id === id && r.userId === user.id) ?? null;
}
/** Cada quien borra los suyos. */
export async function deleteReport(id: Id): Promise<void> {
  const viewer = await authorize("reports", "view");
  if (!can(viewer, "reports", "delete")) throw new Error("Sin permiso para borrar reportes");
  await store.update("reports", (rows) => rows.filter((r) => r.id !== id || r.userId !== viewer.user.id));
}
