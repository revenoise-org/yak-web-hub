import { Badge } from "@/components/ui/surface";
import type { Outage, Provider, ServiceId } from "@/lib/data/types";
import type { HubStrings } from "@/lib/i18n/hub";

export const serviceName = (id: Outage["service"], t: HubStrings) => (id === "app" ? t.monitor.app : (t.monitor.services[id as ServiceId] ?? t.providers[id as Provider]));
export function ImpactBadge({ impact, t }: { impact: Outage["impact"]; t: HubStrings }) {
  return <Badge tone={({ none: "outline", minor: "neutral", major: "arena", critical: "strong" } as const)[impact]}>{t.monitor.impact[impact]}</Badge>;
}
export const OutageState = ({ outage, t }: { outage: Outage; t: HubStrings }) => <Badge tone={outage.endedAt ? "outline" : "arena"}>{outage.endedAt ? t.monitor.ended : t.monitor.ongoing}</Badge>;
/** "2 h 15 min". Un error de la app es un instante: no lleva duración. */
export function duration(o: Outage): string {
  const min = Math.max(0, Math.round((Date.parse(o.endedAt ?? new Date().toISOString()) - Date.parse(o.startedAt)) / 60_000)), h = Math.floor(min / 60);
  return h >= 24 ? `${Math.floor(h / 24)} d ${h % 24} h` : h ? `${h} h ${min % 60} min` : `${min} min`;
}
