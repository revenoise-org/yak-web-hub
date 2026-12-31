import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { vi } from "vitest";

/** Sesión simulada y datos en una carpeta temporal: ninguna prueba toca data/local. */
process.env.YAK_DATA_DIR = mkdtempSync(join(tmpdir(), "yak-"));
// Compartida: `freshData` vuelve a cargar los módulos y la sesión debe seguir siendo la misma.
const shared = globalThis as { yakSession?: { user: string } };
export const session = (shared.yakSession ??= { user: "u-super" });
export const as = (id: string) => { session.user = `u-${id}`; };
export const freshData = () => { process.env.YAK_DATA_DIR = mkdtempSync(join(tmpdir(), "yak-")); vi.resetModules(); as("super"); };
