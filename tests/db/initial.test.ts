import { afterAll, expect, test } from "vitest";
import { seed } from "@/data/seed";
import { changesBetween, type Change } from "@/lib/data/db-store";
import { TABLES } from "@/lib/data/tables";
import { connection, openBase } from "./base";

/** Con qué empieza la base real: niveles, listas, categorías, catálogo y ajustes. Nada de personas, contactos ni resultados inventados. */
const NAMES = ["levels", "lists", "categories", "catalog", "agendaSettings", "alertRules"] as const;
const rows = (name: (typeof NAMES)[number]) => (name === "alertRules" ? seed.alertRules.map((r) => ({ ...r, userIds: [] })) : seed[name]) as unknown as Record<string, unknown>[];
const pg = await openBase();
afterAll(() => pg.close());

test("el contenido inicial entra en una base vacía y no lleva nada inventado", async () => {
  const changes: Change[] = NAMES.flatMap((n) => changesBetween(TABLES[n], [], rows(n), new Map()));
  const sql = `-- Contenido inicial de la base. Lo genera tests/db/initial.test.ts con los datos del proyecto (npm run test:db -- -u).\nselect public.save_changes($yak$${JSON.stringify(changes, null, 1)}$yak$::jsonb);\n`;
  await expect(sql).toMatchFileSnapshot("../../supabase/initial.sql");
  await pg.exec(sql);
  const base = connection(pg, { role: "service_role" });
  for (const n of NAMES) expect(await base.read(TABLES[n].table), n).toHaveLength(rows(n).length);
  for (const t of Object.values(TABLES)) if (!NAMES.some((n) => TABLES[n] === t)) expect(await base.read(t.table), t.table).toEqual([]);
  expect(sql).not.toMatch(/@|\+52|clabe":"\d|u-super/);
});
