import "server-only";
import path from "node:path";
import { seed } from "@/data/seed";
import { createFileStore } from "./file-store";

/** Solo lo usan los archivos de lib/data. Las pantallas nunca lo importan. */
export const dataDir = process.env.YAK_DATA_DIR ?? path.join(/* turbopackIgnore: true */ process.cwd(), "data", "local");
export const store = createFileStore(dataDir, seed, ["keys.json", "secret.key"]);
