import "server-only";
import { cache } from "react";
import { cleanAppearance } from "@/lib/hub/appearance";
import { audit } from "./audit";
import { authorize } from "./index";
import { store, systemStore } from "./store";
import type { HubAppearance } from "./types";
import { listMedia } from "./web";

const ORIGINAL_LOOK: HubAppearance = { id: "hub", images: {}, colors: {}, updatedAt: "" };

/** Fotos, colores y frase del Hub. No lleva nada privado: también la usa la pantalla de entrada. Si falla la lectura, el Hub abre con su apariencia original. */
export const getAppearance = cache(async (): Promise<HubAppearance> => {
  try {
    return (await systemStore.read("appearance"))[0] ?? ORIGINAL_LOOK;
  } catch (e) {
    console.error("No se pudo leer la apariencia del Hub", e);
    return ORIGINAL_LOOK;
  }
});

/** Para cambiarla: solo Super admin. */
export async function getAppearanceEditor() {
  await authorize("settings", "edit");
  const [rows, media] = await Promise.all([store.read("appearance"), listMedia()]);
  return { look: rows[0] ?? ORIGINAL_LOOK, media: media.filter((m) => m.kind === "image").reverse() };
}

export async function saveAppearance(input: unknown): Promise<boolean> {
  const { user } = await authorize("settings", "edit");
  const look = cleanAppearance(input, (await listMedia()).filter((m) => m.kind === "image").map((m) => m.url));
  if (!look) return false;
  await store.update("appearance", () => [{ id: "hub" as const, ...look, updatedAt: new Date().toISOString() }]);
  await audit(user.id, "section_changed", "settings");
  return true;
}
