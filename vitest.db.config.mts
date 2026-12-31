import { fileURLToPath } from "node:url";
import base from "./vitest.config.mjs";

/** Pruebas contra la base de prueba (tests/db): las reglas de cada tabla y las mismas pruebas de datos de siempre. */
const dbStore = fileURLToPath(new URL("./tests/db/store.ts", import.meta.url));
export default {
  ...base,
  plugins: [{
    name: "yak-db-store", enforce: "pre" as const,
    resolveId: (id: string, from?: string) => (/lib[\\/]data[\\/]store$/.test(id) || (id === "./store" && /[\\/]lib[\\/]data[\\/]/.test(from ?? "")) ? dbStore : undefined),
  }],
  test: { include: ["tests/db/*.test.ts", "tests/data-*.test.ts", "tests/editor.test.ts"], env: { YAK_TEST_DB: "1", YAK_SECRET: "clave-inventada-para-pruebas" }, testTimeout: 30_000, hookTimeout: 60_000, maxWorkers: 3 },
};
