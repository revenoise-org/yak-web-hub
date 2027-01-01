import { EVENTS, type EventName, type TrackingIds } from "./tracking";

declare global {
  interface Window { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[]; fbq?: (...args: unknown[]) => void; ttq?: { track: (...args: unknown[]) => void }; webTracking?: TrackingIds }
}
const cookie = (name: string) => document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);

/** `webTracking` lo pone Consent cuando la persona acepta. Sin permiso no existe y esto no hace nada. */
export function track(event: EventName, params: Record<string, string> = {}) {
  const ids = window.webTracking;
  if (!ids) return;
  const id = crypto.randomUUID(), value = params.value ? { value: Number(params.value), currency: params.currency } : {}, data = { ...params, ...value };
  if (ids.ga4) window.gtag?.("event", event, { ...data, send_to: ids.ga4 });
  if (ids.ads && ids.adsLabel && event === "begin_checkout") window.gtag?.("event", "conversion", { send_to: `${ids.ads}/${ids.adsLabel}`, ...value });
  if (ids.gtm) (window.dataLayer ??= []).push({ event, ...data });
  window.fbq?.("track", EVENTS[event].meta, data, { eventID: id });
  window.ttq?.track(EVENTS[event].tiktok, data, { event_id: id });
  if (ids.server) navigator.sendBeacon(`/${location.pathname.split("/")[1]}/track`, JSON.stringify({ event, id, params, page: location.origin + location.pathname, fbp: cookie("_fbp"), fbc: cookie("_fbc"), ttp: cookie("_ttp") }));
}
