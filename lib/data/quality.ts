import "server-only";
import { randomUUID } from "node:crypto";
import { client } from "@/client";
import { AuditError, auditPage, type AuditProblem } from "@/lib/integrations/pagespeed";
import { addMonths, KPI_AREAS, KPI_STATES, monthOf, techKpis } from "@/lib/hub/tech-kpis";
import { can } from "@/lib/permissions/check";
import { isLocalHost, webOrigin } from "@/lib/routing";
import { audit } from "./audit";
import { authorize } from "./index";
import { readKey } from "./keys";
import { store, systemStore } from "./store";
import type { SiteCheck } from "./types";

/** Indicadores técnicos de Monitoreo: caídas registradas más las revisiones de la web con Google. */
const DEVICES = ["mobile", "desktop"] as const;
/** Mientras la base no tenga la tabla, la pantalla abre igual y lo dice. */
const readChecks = async (): Promise<SiteCheck[] | null> => store.read("siteChecks").catch(() => null);

export async function getTechKpis(q: { area?: string; state?: string; device?: string; month?: string }) {
  const viewer = await authorize("monitoring", "view");
  const [outages, services, checks, key] = await Promise.all([store.read("outages"), store.read("services"), readChecks(), readKey("YAK_PAGESPEED_API_KEY")]);
  const now = new Date().toISOString(), zone = client.timeZone, current = monthOf(now, zone);
  // Al revisar por primera vez, las plataformas entregan sus últimos 30 días.
  const seen = [...outages.filter((o) => o.cause === "platform").map((o) => o.detectedAt), ...services.map((s) => s.checkedAt)].sort()[0];
  const since = seen ? new Date(Date.parse(seen) - 30 * 864e5).toISOString() : null;
  const months = Array.from({ length: 12 }, (_, i) => addMonths(current, -i));
  const month = months.find((m) => m === q.month) ?? current, device = DEVICES.find((d) => d === q.device) ?? "mobile";
  const area = KPI_AREAS.find((a) => a === q.area), state = KPI_STATES.find((s) => s === q.state);
  const all = techKpis({ outages, checks: checks ?? [], since, month, device, now, zone });
  const last = (checks ?? []).filter((c) => c.device === device).sort((a, b) => b.checkedAt.localeCompare(a.checkedAt))[0];
  return {
    kpis: all.filter((k) => (!area || k.area === area) && (!state || k.state === state)), counts: KPI_STATES.map((s) => ({ state: s, n: all.filter((k) => k.state === s).length })),
    filters: { area, state, device, month }, months, since, last: last ? { checkedAt: last.checkedAt, hidden: last.hidden, url: last.url } : null,
    ready: checks !== null, hasKey: !!key, can: { edit: can(viewer, "monitoring", "edit") },
  };
}

/** Pide a Google la calificación en celular y en computadora. Tarda cerca de un minuto. */
export async function measureSite(host: string | null): Promise<{ ok: true } | { ok: false; reason: AuditProblem }> {
  const { user } = await authorize("monitoring", "edit");
  if (isLocalHost(host)) return { ok: false, reason: "local" };
  const key = await readKey("YAK_PAGESPEED_API_KEY");
  if (!key) return { ok: false, reason: "no_key" };
  const url = `${webOrigin(host)}/es`;
  try {
    const found = await Promise.all(DEVICES.map(async (device) => ({ device, ...(await auditPage(url, device, key)) })));
    const checkedAt = new Date().toISOString();
    await systemStore.add("siteChecks", found.map((f) => ({ id: randomUUID(), checkedAt, url, ...f })));
  } catch (e) { return { ok: false, reason: e instanceof AuditError ? e.reason : "failed" }; }
  await audit(user.id, "site_checked", "");
  return { ok: true };
}
