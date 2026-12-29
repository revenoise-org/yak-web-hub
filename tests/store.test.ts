import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { createFileStore } from "@/lib/data/file-store";

let dir: string;
beforeEach(async () => { dir = await mkdtemp(path.join(tmpdir(), "yak-")); });
afterEach(() => rm(dir, { recursive: true, force: true }));

const seed = { preferences: [{ userId: "a", lang: "es" }] };

test("sin cambios guardados entrega los ejemplos", async () => {
  expect(await createFileStore(dir, seed).read("preferences")).toEqual(seed.preferences);
});
test("lo guardado permanece y no toca los ejemplos", async () => {
  await createFileStore(dir, seed).update("preferences", (rows) => [...rows, { userId: "b", lang: "en" }]);
  expect(await createFileStore(dir, seed).read("preferences")).toHaveLength(2);
  expect(seed.preferences).toHaveLength(1);
});
test("cambios simultáneos no se pierden", async () => {
  const store = createFileStore(dir, seed);
  await Promise.all(Array.from({ length: 20 }, (_, i) => store.update("preferences", (r) => [...r, { userId: `u${i}`, lang: "es" }])));
  expect(await store.read("preferences")).toHaveLength(21);
  expect(await readdir(dir)).toEqual(["preferences.json"]);
});
test("un archivo dañado avisa en lugar de borrarse", async () => {
  await writeFile(path.join(dir, "preferences.json"), "{roto");
  const store = createFileStore(dir, seed);
  await expect(store.read("preferences")).rejects.toThrow(/preferences\.json/);
  await expect(store.update("preferences", (r) => r)).rejects.toThrow();
  expect(await readFile(path.join(dir, "preferences.json"), "utf8")).toBe("{roto");
});
