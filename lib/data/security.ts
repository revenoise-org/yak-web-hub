import "server-only";
import { readSecurity } from "@/lib/integrations/security";
import { accessLights, MANUAL, manualState, SECURITY_AREAS, type SecurityArea } from "@/lib/hub/security-checks";
import { KPI_STATES } from "@/lib/hub/tech-kpis";
import { can } from "@/lib/permissions/check";
import { hubOrigin, webOrigin } from "@/lib/routing";
import { supabaseEnv } from "@/lib/supabase/env";
import { SITE_URL } from "@/lib/web/config";
import { audit } from "./audit";
import { authorize } from "./index";
import { names } from "./people";
import { store, systemStore } from "./store";

/** Semáforos de seguridad de Monitoreo. Solo salen cantidades: ni nombres de cuentas ni llaves. */
export async function getSecurity(host: string | null) {
  const viewer = await authorize("monitoring", "view");
  const { url, publishable } = supabaseEnv();
  const [outside, users, keys, log, people] = await Promise.all([readSecurity({ web: `${webOrigin(host)}/es`, hub: `${hubOrigin(host)}/login`, site: SITE_URL, base: { url, publishable } }), systemStore.read("users"), systemStore.read("keys"), store.read("audit"), names()]);
  const now = Date.now();
  const lights = [...outside, ...accessLights({ users, keys: keys.map((k) => k.updatedAt), denied: log.filter((a) => a.action === "denied").map((a) => a.createdAt), now })];
  const areas = (Object.keys(SECURITY_AREAS) as SecurityArea[]).map((area) => ({ area, lights: SECURITY_AREAS[area].map((id) => lights.find((l) => l.id === id)!) }));
  // Lo que confirma una persona vive en el registro. Si ya no alcanza a leerse, se vuelve a pedir.
  const manual = MANUAL.map((id) => { const last = log.find((a) => a.action === "security_confirmed" && a.target === id); return { id, state: manualState(last?.createdAt, now), at: last?.createdAt, by: last && people.get(last.userId) }; });
  const all = [...lights, ...manual];
  return { areas, manual, counts: KPI_STATES.map((state) => ({ state, n: all.filter((l) => l.state === state).length })), can: { edit: can(viewer, "monitoring", "edit") } };
}

export async function confirmSecurity(id: string): Promise<void> {
  const { user } = await authorize("monitoring", "edit");
  const known = MANUAL.find((m) => m === id);
  if (!known) throw new Error("Revisión desconocida");
  await audit(user.id, "security_confirmed", known);
}
