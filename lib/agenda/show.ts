import type { AgendaSettings } from "@/lib/data/types";

/** Qué se ve en las fichas de la semana del Hub y en la agenda de la web. Hora y nombre salen siempre. */
export const CARD_FIELDS = ["talent", "price", "details", "endTime", "attended", "status", "notes"] as const;
export const WEB_FIELDS = ["talent", "details", "description", "endTime"] as const;
export type CardField = (typeof CARD_FIELDS)[number];
export type WebField = (typeof WEB_FIELDS)[number];
/** Mientras nadie elija. En la web, lo que ya salía. */
const CARD_START: readonly CardField[] = ["talent", "attended", "status", "notes"];

export const cardShows = (s?: Pick<AgendaSettings, "cardFields">): CardField[] => CARD_FIELDS.filter((f) => (s?.cardFields ?? CARD_START).includes(f));
export const webShows = (s?: Pick<AgendaSettings, "webFields">): WebField[] => WEB_FIELDS.filter((f) => s?.webFields?.includes(f) ?? true);

/** Los ajustes con un dato encendido o apagado. `null`: ese dato no existe ahí. */
export function withField(s: AgendaSettings, place: unknown, field: unknown, on: boolean): AgendaSettings | null {
  const change = <T extends string>(all: readonly T[], now: T[]) => (all.some((f) => f === field) ? all.filter((f) => (f === field ? on : now.includes(f))) : null);
  if (place === "card") { const cardFields = change(CARD_FIELDS, cardShows(s)); return cardFields && { ...s, cardFields }; }
  if (place === "web") { const webFields = change(WEB_FIELDS, webShows(s)); return webFields && { ...s, webFields }; }
  return null;
}
