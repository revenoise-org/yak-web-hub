import "server-only";
import type { Outage, ServiceId, ServiceStatus } from "@/lib/data/types";

/** Avisos públicos de cada plataforma. No llevan llave ni datos nuestros. */
const PAGES: Record<ServiceId, string> = { vercel: "https://www.vercel-status.com", github: "https://www.githubstatus.com", supabase: "https://status.supabase.com", claude: "https://status.claude.com", cloudbeds: "https://status.cloudbeds.com" };
export const SERVICES = Object.keys(PAGES) as ServiceId[];
export interface ServiceReading { status: ServiceStatus; incidents: Omit<Outage, "id" | "detectedAt">[] }

const get = async (url: string) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(8000), cache: "no-store", headers: { accept: "application/json" } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return (await r.json()) as unknown;
};
interface Incident { id?: string; name?: string; impact?: string; status?: string; created_at?: string; started_at?: string | null; resolved_at?: string | null; incident_updates?: { created_at?: string; status?: string; body?: string }[] }
const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "");
const iso = (v: unknown) => (typeof v === "string" && !Number.isNaN(Date.parse(v)) ? new Date(v).toISOString() : undefined);
const IMPACTS = ["none", "minor", "major", "critical"] as const;

/** Traduce el formato común de avisos. Lo que no se entiende se descarta. */
export function readIncidents(service: ServiceId, raw: unknown, since: string): ServiceReading["incidents"] {
  const list = (raw as { incidents?: Incident[] } | null)?.incidents;
  return (Array.isArray(list) ? list : []).flatMap((i) => {
    const startedAt = iso(i.started_at) ?? iso(i.created_at), title = str(i.name, 200);
    if (!startedAt || !title || startedAt < since) return [];
    const endedAt = iso(i.resolved_at) ?? (i.status === "resolved" || i.status === "postmortem" ? iso(i.incident_updates?.[0]?.created_at) : undefined);
    const code = typeof i.id === "string" && /^[\w-]{1,60}$/.test(i.id) ? i.id : "";
    return [{ service, cause: "platform" as const, title, impact: IMPACTS.find((x) => x === i.impact) ?? "minor", startedAt, ...(endedAt && { endedAt }), url: code ? `${PAGES[service]}/incidents/${code}` : PAGES[service],
      updates: (i.incident_updates ?? []).slice(0, 20).flatMap((u) => { const at = iso(u.created_at), text = str(u.body, 1200); return at && text ? [{ at, status: str(u.status, 40), text }] : []; }) }];
  }).slice(0, 15);
}
export function stateOf(raw: unknown): Pick<ServiceStatus, "state" | "text"> {
  const page = raw as { status?: { indicator?: string; description?: string }; page?: { status?: string } } | null;
  const own = page?.page?.status;
  // Cloudbeds usa otro formato.
  if (typeof own === "string" && !page?.status) return { state: own === "UP" ? "ok" : own === "HASISSUES" ? "issue" : own === "UNDERMAINTENANCE" ? "issue" : "unknown" };
  const indicator = page?.status?.indicator, text = str(page?.status?.description, 160);
  return { state: indicator === "none" ? "ok" : indicator === "minor" || indicator === "maintenance" ? "issue" : indicator === "major" || indicator === "critical" ? "down" : "unknown", ...(text && { text }) };
}

export async function readService(service: ServiceId): Promise<ServiceReading> {
  const started = performance.now(), checkedAt = new Date().toISOString(), since = new Date(Date.now() - 30 * 864e5).toISOString();
  try {
    const summary = await get(`${PAGES[service]}/api/v2/summary.json`), latencyMs = Math.round(performance.now() - started);
    const history = service === "cloudbeds" ? null : await get(`${PAGES[service]}/api/v2/incidents.json`).catch(() => summary);
    return { status: { service, ...stateOf(summary), checkedAt, latencyMs }, incidents: readIncidents(service, history, since) };
  } catch { return { status: { service, state: "unknown", checkedAt }, incidents: [] }; }
}
