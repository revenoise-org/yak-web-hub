import "server-only";
import { sendEvent } from "@/lib/integrations/conversions";
import { can } from "@/lib/permissions/check";
import { TRACKING, type Channel, type EventName, type TrackingField, type TrackingIds } from "@/lib/web/tracking";
import { audit } from "./audit";
import { authorize } from "./index";
import { dropKey, readKeys, writeKey } from "./keys";
import { systemStore } from "./store";
import { refreshWeb } from "./web";

/** Se guardan cifrados junto a las llaves, con su propio nombre para que no se mezclen. */
const keyOf = (id: TrackingField) => `track:${id}`;
/** Todo lo guardado que tiene la forma correcta. Lo demás se trata como si no estuviera. */
async function readAll(): Promise<Partial<Record<TrackingField, string>>> {
  const saved = await readKeys(TRACKING.map((f) => keyOf(f.id)));
  return Object.fromEntries(TRACKING.flatMap((f) => {
    const value = saved[keyOf(f.id)] ?? ("env" in f ? process.env[f.env]?.trim() : undefined);
    return value && f.ok.test(value) ? [[f.id, value]] : [];
  }));
}

/** Público. Si algo falla, la web sale igual, sin medición. */
export async function publicTracking(): Promise<TrackingIds> {
  try {
    const { ga4, gtm, ads, adsLabel, meta, tiktok, metaToken, tiktokToken } = await readAll();
    return Object.fromEntries(Object.entries({ ga4, gtm, ads, adsLabel, meta, tiktok, server: !!((meta && metaToken) || (tiktok && tiktokToken)) }).filter(([, v]) => v));
  } catch (error) {
    console.error("No se pudo leer la medición", error);
    return {};
  }
}

export async function getTracking() {
  const viewer = await authorize("keys", "view"), rows = await systemStore.read("keys");
  const all = await readAll();
  const fields = TRACKING.map((f) => {
    const value = all[f.id], secret = "secret" in f;
    return { id: f.id, group: f.group, secret, example: "example" in f ? f.example : "", value: secret ? "" : (value ?? ""), has: !!value, last4: secret && value ? (rows.find((r) => r.id === keyOf(f.id))?.last4 ?? "") : "" };
  });
  return { fields, canEdit: can(viewer, "keys", "edit") && can(viewer, "keys", "create") && can(viewer, "keys", "delete") };
}
export type TrackingSettings = Awaited<ReturnType<typeof getTracking>>;

/** Solo llegan los campos que cambiaron. Vacío: se quita. */
export async function saveTracking(input: unknown): Promise<{ ok: true } | { ok: false; fields: TrackingField[] }> {
  const { user } = await authorize("keys", "edit");
  await authorize("keys", "create"); await authorize("keys", "delete");
  const values = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const changes = TRACKING.flatMap((f) => (typeof values[f.id] === "string" ? [{ f, value: (values[f.id] as string).trim() }] : []));
  const bad = changes.filter(({ f, value }) => value && !f.ok.test(value)).map(({ f }) => f.id);
  if (bad.length) return { ok: false, fields: bad };
  for (const { f, value } of changes) {
    if (value) await writeKey(keyOf(f.id), value, user.id); else await dropKey(keyOf(f.id));
    await audit(user.id, value ? "key_set" : "key_removed", keyOf(f.id));
  }
  if (changes.length) refreshWeb();
  return { ok: true };
}

export async function testTracking(channel: Channel): Promise<"ok" | "failed" | "missing"> {
  await authorize("keys", "edit");
  const { [channel]: id, [`${channel}Token` as const]: token, [`${channel}Test` as const]: test } = await readAll();
  if (!id || !token || !test) return "missing";
  return (await sendEvent(channel, { id, token, test }, { event: "search", eventId: crypto.randomUUID(), page: "https://example.com/", agent: "Mozilla/5.0", ip: "203.0.113.10", params: {} })) ? "ok" : "failed";
}

export interface Visit { event: EventName; eventId: string; page: string; agent: string; ip: string; params: Record<string, string>; fbp?: string; fbc?: string; ttp?: string }
/** Público: avisa a Meta y TikTok desde el servidor. Solo se llama con permiso de cookies. */
export async function reportVisit(visit: Visit): Promise<void> {
  const { meta, metaToken, tiktok, tiktokToken } = await readAll();
  await Promise.all([meta && metaToken && sendEvent("meta", { id: meta, token: metaToken }, visit), tiktok && tiktokToken && sendEvent("tiktok", { id: tiktok, token: tiktokToken }, visit)]);
}
