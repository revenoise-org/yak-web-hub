import "server-only";
import { cache } from "react";
import { systemStore } from "./store";
import type { HubAppearance } from "./types";

export const ORIGINAL_LOOK: HubAppearance = { id: "hub", images: {}, colors: {}, updatedAt: "" };

/** Identidad, fotos, colores y módulos del Hub. No lleva nada privado: también la usa la pantalla de entrada. Si falla la lectura, el Hub abre como el original. */
export const getAppearance = cache(async (): Promise<HubAppearance> => {
  try {
    return (await systemStore.read("appearance"))[0] ?? ORIGINAL_LOOK;
  } catch (e) {
    console.error("No se pudo leer la apariencia del Hub", e);
    return ORIGINAL_LOOK;
  }
});
