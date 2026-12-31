import "server-only";
import path from "node:path";
import { seed } from "@/data/seed";
import { createFileStore } from "./file-store";

/** Solo lo usan los archivos de lib/data. Las pantallas nunca lo importan. */
export const dataDir = process.env.YAK_DATA_DIR ?? path.join(/* turbopackIgnore: true */ process.cwd(), "data", "local");
export const store = createFileStore(dataDir, seed, ["keys.json", "secret.key"]);
/**
 * Para lo que hace el servidor y no la persona: contenido público, registro de cambios, avisos, llaves y nombres para mostrar.
 * En archivos es lo mismo que `store`; con la base (8B), `store` entra con la sesión de la persona y este con la del servidor.
 * Quien lo usa revisa antes el permiso y entrega solo lo que esa pantalla necesita.
 */
export const systemStore = store;
