import "server-only";
import type { Visit } from "@/lib/data/tracking";
import { EVENTS, type Channel } from "@/lib/web/tracking";

/** Meta Conversions API y TikTok Events API. Nunca se mandan nombres, correos ni teléfonos: el sitio no los tiene. */
export async function sendEvent(channel: Channel, { id, token, test }: { id: string; token: string; test?: string }, v: Visit): Promise<boolean> {
  const time = Math.floor(Date.now() / 1000), { value, currency, ...rest } = v.params;
  const data = { ...rest, ...(value && currency && { value: Number(value), currency }) };
  const [url, headers, body] = channel === "meta"
    ? [`https://graph.facebook.com/v26.0/${id}/events`, {}, { access_token: token, ...(test && { test_event_code: test }), data: [{ event_name: EVENTS[v.event].meta, event_time: time, event_id: v.eventId, action_source: "website", event_source_url: v.page, user_data: { client_ip_address: v.ip, client_user_agent: v.agent, ...(v.fbp && { fbp: v.fbp }), ...(v.fbc && { fbc: v.fbc }) }, custom_data: data }] }] as const
    : ["https://business-api.tiktok.com/open_api/v1.3/event/track/", { "Access-Token": token }, { event_source: "web", event_source_id: id, ...(test && { test_event_code: test }), data: [{ event: EVENTS[v.event].tiktok, event_time: time, event_id: v.eventId, user: { ip: v.ip, user_agent: v.agent, ...(v.ttp && { ttp: v.ttp }) }, page: { url: v.page }, properties: data }] }] as const;
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(8_000), cache: "no-store" });
    const answer = (await res.json().catch(() => ({}))) as { code?: number };
    // TikTok responde 200 aunque no lo acepte: el código dice si entró.
    const ok = res.ok && (channel === "meta" || answer.code === 0);
    if (!ok) console.error(`${channel} no aceptó el evento: ${res.status}`);
    return ok;
  } catch {
    console.error(`${channel} no respondió`);
    return false;
  }
}
