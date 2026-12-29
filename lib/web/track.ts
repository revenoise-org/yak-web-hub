type EventName = "search" | "begin_checkout" | "purchase";
declare global {
  interface Window { gtag?: (...args: unknown[]) => void; fbq?: (...args: unknown[]) => void }
}
const META = { search: "Search", begin_checkout: "InitiateCheckout", purchase: "Purchase" } as const;

/** Sin permiso de cookies, gtag y fbq no existen y esto no hace nada. */
export function track(event: EventName, params: Record<string, string> = {}) {
  window.gtag?.("event", event, params);
  window.fbq?.("track", META[event], params);
}
