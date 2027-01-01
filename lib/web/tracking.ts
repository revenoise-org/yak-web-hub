/** Medición de la web. Los identificadores son públicos; los tokens, no. Cada uno se revisa porque va dentro de la página. */
export const TRACKING = [
  { id: "ga4", group: "google", ok: /^G-[A-Z0-9]{4,20}$/, example: "G-XXXXXXXXXX", env: "NEXT_PUBLIC_GA4_ID" },
  { id: "gtm", group: "google", ok: /^GTM-[A-Z0-9]{4,12}$/, example: "GTM-XXXXXXX" },
  { id: "ads", group: "google", ok: /^AW-\d{6,14}$/, example: "AW-000000000" },
  { id: "adsLabel", group: "google", ok: /^[\w-]{6,60}$/, example: "AbC-D_efGhIjKlM" },
  { id: "meta", group: "meta", ok: /^\d{8,20}$/, example: "000000000000000", env: "NEXT_PUBLIC_META_PIXEL_ID" },
  { id: "metaToken", group: "meta", ok: /^[\x21-\x7e]{20,1000}$/, secret: true },
  { id: "metaTest", group: "meta", ok: /^[A-Z0-9]{4,20}$/i, example: "TEST00000", server: true },
  { id: "tiktok", group: "tiktok", ok: /^[A-Z0-9]{12,30}$/, example: "C0000000000000000000" },
  { id: "tiktokToken", group: "tiktok", ok: /^[\x21-\x7e]{20,1000}$/, secret: true },
  { id: "tiktokTest", group: "tiktok", ok: /^[A-Z0-9]{4,20}$/i, example: "TEST00000", server: true },
] as const satisfies readonly { id: string; group: "google" | "meta" | "tiktok"; ok: RegExp; example?: string; env?: string; /** Nunca sale del servidor. */ secret?: boolean; server?: boolean }[];
export type TrackingField = (typeof TRACKING)[number]["id"];
export const TRACKING_GROUPS = ["google", "meta", "tiktok"] as const;
export type Channel = "meta" | "tiktok";
/** Lo único que recibe el navegador. `server`: además se avisa desde el servidor, con el mismo número de evento para no contar doble. */
export type TrackingIds = Partial<Record<"ga4" | "gtm" | "ads" | "adsLabel" | "meta" | "tiktok", string>> & { server?: boolean };

export const EVENTS = { search: { meta: "Search", tiktok: "Search" }, view_item: { meta: "ViewContent", tiktok: "ViewContent" }, begin_checkout: { meta: "InitiateCheckout", tiktok: "InitiateCheckout" } } as const;
export type EventName = keyof typeof EVENTS;
export const isEvent = (v: unknown): v is EventName => typeof v === "string" && Object.hasOwn(EVENTS, v);
