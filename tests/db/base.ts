import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { seed } from "@/data/seed";
import { seal } from "@/lib/data/crypto";
import { changesBetween, type Change, type Connection, type DbRow } from "@/lib/data/db-store";
import { TABLES } from "@/lib/data/tables";

/** Base de datos de prueba dentro de esta computadora, con las tablas y reglas de supabase/schemas. No usa internet. */
const dir = "supabase/schemas";
const START = `
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  grant usage on schema public to anon, authenticated, service_role;
  create schema auth; grant usage on schema auth to anon, authenticated, service_role;
  create table auth.users (id uuid primary key);
  create schema storage; create table storage.buckets (id text primary key, name text not null, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
`;
export async function openBase(): Promise<PGlite> {
  const pg = await PGlite.create();
  await pg.exec(START);
  for (const f of readdirSync(dir).sort()) await pg.exec(readFileSync(`${dir}/${f}`, "utf8"));
  return pg;
}

export type Who = { role: "anon" | "service_role" } | { role: "authenticated"; user: string };
/** Una solicitud como la haría Supabase: con el papel y la identidad de quien entra. */
export const run = <T>(pg: PGlite, who: Who, work: (q: (sql: string, params?: unknown[]) => Promise<T[]>) => Promise<T[]>) => pg.transaction(async (tx) => {
  if (who.role === "authenticated") await tx.query("select set_config('request.jwt.claim.sub', md5($1)::uuid::text, true)", [who.user]);
  await tx.exec(`set local role ${who.role}`);
  return work(async (sql, params) => (await tx.query<T>(sql, params)).rows);
});
export const connection = (pg: PGlite, who: Who): Connection => ({
  read: async (table, latest) => (await run<{ row: DbRow }>(pg, who, (q) => q(`select row from (select to_json(t) as row, position from public.${table} t order by position desc limit ${latest ?? "all"}) x order by position`))).map((r) => r.row),
  save: async (changes: Change[]) => { await run(pg, who, (q) => q("select public.save_changes($1::jsonb)", [JSON.stringify(changes)])); },
});

/** Deja solo los ejemplos. Cada persona inventada recibe una cuenta de entrada. */
const ORDER = ["levels", "users", "lists", "categories", "contacts", "catalog", "weeks", "wallPosts", "requests"];
export async function fill(pg: PGlite): Promise<void> {
  const names = [...ORDER, ...Object.keys(TABLES).filter((n) => !ORDER.includes(n))] as (keyof typeof TABLES)[];
  const changes: Change[] = [];
  for (const name of names) {
    let rows = seed[name] as unknown as Record<string, unknown>[];
    if (name === "bank") rows = await Promise.all(seed.bank.map(async (b) => ({ ...b, account: await seal(`${b.contactId}:account`, b.account), clabe: await seal(`${b.contactId}:clabe`, b.clabe) })));
    // Las páginas y fotos iniciales salen del proyecto; en la base solo van las que alguien cambió.
    if (name !== "web" && name !== "media") changes.push(...changesBetween(TABLES[name], [], rows, new Map()));
  }
  await pg.exec(`truncate ${Object.values(TABLES).map((t) => `public.${t.table}`).join(", ")}, auth.users restart identity cascade`);
  await connection(pg, { role: "service_role" }).save(changes);
  await pg.exec("insert into auth.users select md5(id)::uuid from public.people; update public.people set auth_id = md5(id)::uuid");
}
