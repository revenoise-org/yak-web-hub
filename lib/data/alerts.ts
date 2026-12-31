import "server-only";
import { notify, idsWho } from "./notifications";
import { systemStore } from "./store";
import type { AlertKind, HubLang, Id, Outage } from "./types";

/** Avisos de Monitoreo según lo que se configuró. El correo se guarda como preferencia y se enciende en la fase 8. */
const LEVELS: Outage["impact"][] = ["none", "minor", "major", "critical"];
export async function sendAlert(kind: AlertKind, text: Record<HubLang, string>, path: string, impact: Outage["impact"] = "critical", except?: Id): Promise<void> {
  const rule = (await systemStore.read("alertRules")).find((r) => r.id === kind);
  if (!rule?.active || !rule.channels.includes("hub") || LEVELS.indexOf(impact) < LEVELS.indexOf(rule.minImpact)) return;
  const allowed = await idsWho("monitoring", "view");
  await notify(rule.userIds.filter((id) => id !== except && allowed.includes(id)), { text, path });
}
export const alertSecurity = (text: Record<HubLang, string>, except?: Id) => sendAlert("security", text, "/settings/monitoring?tab=log", "critical", except);
