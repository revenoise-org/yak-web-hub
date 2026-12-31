import type { PGlite } from "@electric-sql/pglite";
import { createDbStore, type Connection } from "@/lib/data/db-store";
import type { Collections } from "@/data/seed";
import type { Store } from "@/lib/data/file-store";
import { connection, fill, openBase } from "./base";

/** Reemplaza a lib/data/store.ts en `npm run test:db`: las mismas pruebas de datos, contra la base y con sus reglas. */
export const dataDir = process.env.YAK_DATA_DIR!;
const shared = globalThis as { yakBase?: Promise<PGlite>; yakSession?: { user: string } };
const base = (shared.yakBase ??= openBase());
// Cada prueba vuelve a cargar este módulo y empieza con los ejemplos.
const ready = new Promise<PGlite>((ok, no) => setImmediate(() => base.then(async (pg) => { await fill(pg); ok(pg); }).catch(no)));
ready.catch(() => {});

/** Corre cada cambio dos veces, como cuando alguien guarda al mismo tiempo. */
const twice = (s: Store<Collections>): Store<Collections> => ({ ...s, update: (name, change) => s.update(name, (rows) => { change(structuredClone(rows)); return change(rows); }) });
const open = (who: () => Parameters<typeof connection>[1]) => twice(createDbStore(async (): Promise<Connection> => connection(await ready, who())));
export const store = open(() => ({ role: "authenticated", user: shared.yakSession!.user }));
export const systemStore = open(() => ({ role: "service_role" }));
