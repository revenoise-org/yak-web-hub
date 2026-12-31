import "server-only";
import path from "node:path";
import { seed, type Collections } from "@/data/seed";
import { usesBase } from "@/lib/supabase/env";
import { connectionOf, personClient, systemClient } from "@/lib/supabase/server";
import { createDbStore } from "./db-store";
import { createFileStore, type Store } from "./file-store";

/** Solo lo usan los archivos de lib/data. Las pantallas nunca lo importan. */
export const dataDir = process.env.YAK_DATA_DIR ?? path.join(/* turbopackIgnore: true */ process.cwd(), "data", "local");
const files: Store<Collections> | null = usesBase() ? null : createFileStore(dataDir, seed, ["keys.json", "secret.key"]);
/** Con la sesión de la persona: además del servidor, la base revisa sus permisos. */
export const store = files ?? createDbStore(async () => connectionOf(await personClient()));
/**
 * Para lo que hace el servidor y no la persona: contenido público, registro de cambios, avisos, llaves y nombres para mostrar.
 * En archivos es lo mismo que `store`; con la base, entra con la llave del servidor y sin permisos.
 * Quien lo usa revisa antes el permiso y entrega solo lo que esa pantalla necesita.
 */
export const systemStore = files ?? createDbStore(() => connectionOf(systemClient()));
