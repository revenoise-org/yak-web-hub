import type { HomeData } from "@/lib/data/types";
import { isOff } from "./modules";
import { can, fieldAccess } from "@/lib/permissions/check";
import type { PermissionHolder } from "@/lib/permissions/types";

/** Arma Home con solo lo permitido: lo demás ni siquiera sale del servidor. */
export function buildHome(who: PermissionHolder, data: HomeData): Partial<HomeData> {
  return {
    ...(!isOff(who.off, "operations") && can(who, "operations", "view") && { operation: data.operation }),
    // Son los ingresos del hostal: no basta con ver los de la agenda.
    ...(!isOff(who.off, "operations") && fieldAccess(who, "income") === "all" && { income: data.income }),
    ...(!isOff(who.off, "agenda_week", "agenda") && can(who, "agenda_week", "view") && { events: data.events }),
  };
}
