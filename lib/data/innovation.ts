import "server-only";
import { randomUUID } from "node:crypto";
import { cleanCosts } from "@/lib/hub/innovation";
import { audit } from "./audit";
import { authorize } from "./index";
import { store } from "./store";
import type { InnovationCost } from "./types";

/** Cada concepto del presupuesto de innovación. Solo Super admin lo ve y lo cambia; los demás solo reciben el total en el ROI. */
export async function getInnovationCosts(): Promise<InnovationCost[]> {
  await authorize("settings", "edit");
  return store.read("innovation");
}
export async function saveInnovationCosts(input: unknown): Promise<boolean> {
  const { user } = await authorize("settings", "edit"), costs = cleanCosts(input, randomUUID);
  if (!costs) return false;
  await store.update("innovation", () => costs);
  // Sin montos ni conceptos: el registro lo ve más gente.
  await audit(user.id, "section_changed", "settings");
  return true;
}
