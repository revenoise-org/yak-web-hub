import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { checks } from "@/lib/integrations";
import { readService, SERVICES } from "@/lib/integrations/status";
import { can } from "@/lib/permissions/check";
import { usesBase } from "@/lib/supabase/env";
import { sendAlert } from "./alerts";
import { audit } from "./audit";
import { authorize } from "./index";
import { names } from "./people";
import { idsWho } from "./notifications";
import { store, systemStore } from "./store";
import type { AlertRule, AuditEntry, HubLang, Id, Outage, Provider } from "./types";

/** Estado de plataformas y conexiones, caídas documentadas, registro de todo y avisos. */
const CONNECTIONS = ["cloudbeds", "metricool", "ga4", "google_drive", "google_flyers"] as const satisfies readonly Provider[];
const STALE = 5 * 60_000, KEEP = 300;
const NAMES: Record<string, string> = { vercel: "Vercel", github: "GitHub", supabase: "Supabase", claude: "Claude", cloudbeds: "Cloudbeds", metricool: "Metricool", ga4: "Google Analytics", google_drive: "Google Drive", google_flyers: "Google Drive (flyers)" };

export async function getMonitoring() {
  const viewer = await authorize("monitoring", "view");
  const [saved, services, outages, log, people] = await Promise.all([store.read("integrations"), store.read("services"), store.read("outages"), store.read("audit"), names()]);
  const last = services.map((s) => s.checkedAt).sort()[0];
  return {
    integrations: CONNECTIONS.map((provider) => saved.find((i) => i.provider === provider) ?? { provider, state: "sample" as const }),
    services: SERVICES.map((service) => services.find((s) => s.service === service) ?? { service, state: null, checkedAt: undefined, text: undefined, latencyMs: undefined }),
    stale: !last || Date.now() - Date.parse(last) > STALE,
    outages: outages.toSorted((a, b) => Number(!!a.endedAt) - Number(!!b.endedAt) || b.startedAt.localeCompare(a.startedAt)),
    audit: log.slice(0, 300).map((a) => ({ ...a, author: people.get(a.userId) ?? "" })),
    can: { edit: can(viewer, "monitoring", "edit"), /** Solo con datos de ejemplo en esta computadora. */ restore: !usesBase() && viewer.user.levelId === "super_admin" },
  };
}
export async function getOutage(id: Id) {
  await authorize("monitoring", "view");
  const [outages, log, people] = await Promise.all([store.read("outages"), store.read("audit"), names()]);
  const outage = outages.find((o) => o.id === id);
  if (!outage) return null;
  const from = new Date(Date.parse(outage.startedAt) - 3600_000).toISOString(), to = new Date(Date.parse(outage.startedAt) + 3600_000).toISOString();
  return { outage, person: outage.userId ? people.get(outage.userId) : undefined, related: log.filter((a: AuditEntry) => !a.origin && a.createdAt >= from && a.createdAt <= to).slice(0, 50).map((a) => ({ ...a, author: people.get(a.userId) ?? "" })) };
}

const trim = (rows: Outage[]) => rows.toSorted((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, KEEP);

/** Lee los avisos públicos. Una caída nueva que sigue abierta avisa; una que terminó, también. */
export async function checkServices(): Promise<void> {
  await authorize("monitoring", "view");
  const readings = await Promise.all(SERVICES.map(readService)), now = new Date().toISOString();
  await systemStore.update("services", () => readings.map((r) => r.status));
  const opened: Outage[] = [], closed: Outage[] = [];
  await systemStore.update("outages", (rows) => {
    opened.length = closed.length = 0;
    const next = new Map(rows.map((o) => [o.id, o]));
    for (const i of readings.flatMap((r) => r.incidents)) {
      const id = createHash("sha256").update(`${i.service}|${i.url}|${i.startedAt}`).digest("hex").slice(0, 24), old = next.get(id);
      const row: Outage = { ...i, id, detectedAt: old?.detectedAt ?? now };
      next.set(id, row);
      if (!old && !row.endedAt) opened.push(row);
      if (old && !old.endedAt && row.endedAt) closed.push(row);
    }
    return trim([...next.values()]);
  });
  for (const [list, action, es, en] of [[opened, "outage_found", "tiene una falla", "is having an issue"], [closed, "outage_ended", "ya se recuperó", "has recovered"]] as const) for (const o of list) {
    await audit("", action, `${NAMES[o.service]}: ${o.title}`, { origin: "platform", outageId: o.id });
    await sendAlert("platform", { es: `${NAMES[o.service]} ${es}: ${o.title}`, en: `${NAMES[o.service]} ${en}: ${o.title}` }, `/settings/monitoring/${o.id}`, o.impact);
  }
}

/** Prueba una conexión. Si falla se documenta como caída, y al volver se cierra. */
export async function checkConnection(id: string): Promise<void> {
  const { user } = await authorize("monitoring", "edit");
  const provider = CONNECTIONS.find((p) => p === id);
  if (!provider) throw new Error("Conexión desconocida");
  const started = performance.now(), lastCallAt = new Date().toISOString();
  let lastError: string | undefined, unset = false;
  // El mensaje original puede traer datos de la conexión: se guarda solo el tipo de error.
  try { unset = (await checks[provider]!()) === null; } catch (e) { lastError = e instanceof Error ? e.name : "Error"; }
  const latencyMs = Math.round(performance.now() - started);
  await systemStore.update("integrations", (rows) => {
    const old = rows.find((r) => r.provider === provider);
    return [...rows.filter((r) => r.provider !== provider), { provider, state: lastError ? "error" as const : unset ? "sample" as const : "ok" as const, lastCallAt, latencyMs, errors: (old?.errors ?? 0) + (lastError ? 1 : 0), ...(lastError ? { lastError } : old?.lastError && { lastError: old.lastError }) }];
  });
  let outage: Outage | undefined;
  await systemStore.update("outages", (rows) => {
    outage = undefined;
    const open = rows.find((o) => o.cause === "connection" && o.service === provider && !o.endedAt);
    if (!lastError) return open ? rows.map((o) => (o === open ? { ...o, endedAt: lastCallAt } : o)) : rows;
    if (open) return rows.map((o) => (o === open ? { ...o, count: (o.count ?? 1) + 1 } : o));
    outage = { id: randomUUID(), service: provider, cause: "connection", title: `${NAMES[provider]}: ${lastError}`, impact: "major", startedAt: lastCallAt, detectedAt: lastCallAt, userId: user.id, count: 1, updates: [] };
    return trim([outage, ...rows]);
  });
  await audit(user.id, lastError ? "connection_failed" : "connection_checked", NAMES[provider], outage && { outageId: outage.id });
  if (outage) await sendAlert("connection", { es: `Falló la conexión con ${NAMES[provider]}`, en: `The connection with ${NAMES[provider]} failed` }, `/settings/monitoring/${outage.id}`, "major");
}

/** Lo llama instrumentation.ts con cada error del servidor. Los iguales de la misma hora se juntan. */
export async function recordAppError(e: unknown, path: string, kind: string, userId?: Id): Promise<void> {
  const message = e instanceof Error ? e.message : "";
  // Un acceso negado no es una falla: ya quedó en el registro.
  if (message.startsWith("Sin permiso")) return;
  const now = new Date().toISOString(), hour = new Date(Date.now() - 3600_000).toISOString();
  const digest = typeof e === "object" && e !== null && "digest" in e ? String(e.digest).slice(0, 40) : "";
  const title = `${e instanceof Error ? e.name : "Error"}${digest ? ` (${digest})` : ""}`, where = path.split("?")[0].slice(0, 200);
  let fresh: Outage | undefined;
  await systemStore.update("outages", (rows) => {
    fresh = undefined;
    const same = rows.find((o) => o.cause === "app" && o.title === title && o.path === where && o.startedAt > hour);
    if (same) return rows.map((o) => (o === same ? { ...o, count: (o.count ?? 1) + 1, endedAt: now } : o));
    fresh = { id: randomUUID(), service: "app", cause: "app", title, impact: "major", startedAt: now, endedAt: now, detectedAt: now, path: where, count: 1, ...(userId && { userId }), updates: [{ at: now, status: kind, text: where }] };
    return trim([fresh, ...rows]);
  });
  if (!fresh) return;
  await audit(userId ?? "", "app_error", where, { origin: "app", outageId: fresh.id });
  await sendAlert("app", { es: `Hubo un error en ${where}`, en: `There was an error in ${where}` }, `/settings/monitoring/${fresh.id}`, "major");
}

// Avisos
const KINDS = ["platform", "connection", "app", "security"] as const, IMPACTS = ["minor", "major", "critical"] as const;
export async function getAlerts() {
  const viewer = await authorize("monitoring", "view");
  const [rules, users, allowed] = await Promise.all([store.read("alertRules"), systemStore.read("users"), idsWho("monitoring", "view")]);
  return { rules, people: users.filter((u) => allowed.includes(u.id)).map((u) => ({ id: u.id, name: `${u.firstName} ${u.lastName}` })), canEdit: can(viewer, "monitoring", "edit") };
}
export async function saveAlerts(input: unknown): Promise<void> {
  const { user } = await authorize("monitoring", "edit");
  const allowed = await idsWho("monitoring", "view"), raw = Array.isArray(input) ? (input as Partial<AlertRule>[]) : [];
  const list = <T extends string>(v: unknown, from: readonly T[]) => from.filter((x) => Array.isArray(v) && v.includes(x));
  await store.update("alertRules", (rows) => KINDS.map((id) => {
    const r = raw.find((x) => x?.id === id), old = rows.find((x) => x.id === id);
    return r ? { id, active: r.active === true, userIds: list(r.userIds, allowed), channels: list(r.channels, ["hub", "email"] as const), minImpact: IMPACTS.find((x) => x === r.minImpact) ?? "major" } : (old ?? { id, active: false, userIds: [], channels: ["hub"], minImpact: "major" });
  }));
  await audit(user.id, "alerts_changed", "");
}
export type AuditView = Awaited<ReturnType<typeof getMonitoring>>["audit"][number];
/** Lo que se dice de cada renglón del registro, con nombres de secciones y niveles traducidos. */
export function describeAudit(a: { action: AuditEntry["action"]; target: string }, t: { security: { byHand: Record<string, { name: string }> }; settings: { audit: Record<AuditEntry["action"], string> }; levels: Record<string, string>; sections: Record<string, string>; pages: Record<string, string> }): string {
  const target = a.action.startsWith("level_") ? t.levels[a.target] : a.action.startsWith("section_") || a.action === "denied" ? t.sections[a.target] : a.action === "report_created" ? t.pages[a.target]  : a.action === "security_confirmed" ? t.security.byHand[a.target]?.name : undefined;
  return `${t.settings.audit[a.action]} ${target ?? a.target}`.trim();
}
export type { HubLang };
