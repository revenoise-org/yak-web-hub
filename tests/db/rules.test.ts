import type { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, describe, expect, test } from "vitest";
import { seed } from "@/data/seed";
import { createDbStore, type DbRow } from "@/lib/data/db-store";
import { access, fieldAccess } from "@/lib/permissions/check";
import { ACTIONS, SECTIONS, SENSITIVE_FIELDS } from "@/lib/permissions/types";
import { connection, fill, openBase, run, type Who } from "./base";

/** Alguien que se salta las pantallas y le habla directo a la base. */
let pg: PGlite;
beforeAll(async () => { pg = await openBase(); });
beforeEach(() => fill(pg));
const person = (id: string): Who => ({ role: "authenticated", user: `u-${id}` });
const server: Who = { role: "service_role" };
const ask = (who: Who, sql: string, params?: unknown[]) => run<DbRow>(pg, who, (q) => q(sql, params));
const count = async (who: Who, table: string) => (await ask(who, `select 1 from public.${table}`)).length;
const tables = async () => (await pg.query<{ t: string }>("select tablename t from pg_tables where schemaname = 'public' order by 1")).rows.map((r) => r.t);
const override = (id: string, value: object) => ask(server, "update public.people set overrides = $2::jsonb where id = $1", [`u-${id}`, JSON.stringify(value)]);

describe("los permisos de la base son los mismos de la app", () => {
  test("cada persona, sección, acción y campo sensible", async () => {
    await override("reader", { sections: { contacts: { actions: ["view"], scope: "talent" }, links: { actions: ["create"] }, agenda_week: { actions: [] } }, fields: { phone: "talent", clabe: "all" } });
    const users = seed.users.map((u) => (u.id === "u-reader" ? { ...u, overrides: { sections: { contacts: { actions: ["view"], scope: "talent" }, links: { actions: ["create"] }, agenda_week: { actions: [] } }, fields: { phone: "talent", clabe: "all" } } as typeof u.overrides } : u));
    for (const u of users) {
      const who = { level: seed.levels.find((l) => l.id === u.levelId)!, overrides: u.overrides };
      const rows = await ask({ role: "authenticated", user: u.id }, "select s || '/' || a as k, private.access(s, a) as v from unnest($1::text[]) s cross join unnest($2::text[]) a union all select 'campo/' || f, private.field(f) from unnest($3::text[]) f", [SECTIONS, ACTIONS, SENSITIVE_FIELDS]);
      const wanted = [...SECTIONS.flatMap((s) => ACTIONS.map((a) => [`${s}/${a}`, access(who, s, a)])), ...SENSITIVE_FIELDS.map((f) => [`campo/${f}`, fieldAccess(who, f)])];
      expect(Object.fromEntries(rows.map((r) => [r.k, r.v])), u.id).toEqual(Object.fromEntries(wanted));
    }
  });
  test("Settings no se da por excepción", async () => {
    await override("staff", { sections: { settings: { actions: ["view", "create", "edit", "delete"] } } });
    expect(await count(person("staff"), "people")).toBe(1);
    expect(await count(person("staff"), "invitations")).toBe(0);
  });
});

describe("sin permiso no hay camino a la CLABE", () => {
  const BLIND = ["staff", "activities", "dj", "volunteer", "reader", "exception"];
  test("ni leyendo, ni guardando, ni borrando", async () => {
    for (const id of BLIND) {
      const who = person(id);
      for (const t of ["contact_banks", "contact_accounts", "contact_clabes"]) expect(await count(who, t), `${id} ${t}`).toBe(0);
      expect(await ask(who, "update public.contact_clabes set clabe = 'enc:x' returning clabe")).toEqual([]);
      expect(await ask(who, "delete from public.contact_clabes returning clabe")).toEqual([]);
      await expect(ask(who, "insert into public.contact_banks (contact_id) values ('t-sol') returning *")).rejects.toThrow(/row-level security/);
      for (const op of ["update", "delete"]) await expect(ask(who, "select public.save_changes($1::jsonb)", [JSON.stringify([{ table: "contact_clabes", op, key: { contact_id: "t-marea" }, version: 1, row: { clabe: "enc:x" } }])])).rejects.toThrow("conflict");
    }
    expect(await count(server, "contact_clabes")).toBe(2);
  });
  test("nadie se sube de nivel ni toma la cuenta de otra persona", async () => {
    for (const id of [...BLIND, "admin"]) {
      const who = person(id);
      expect(await ask(who, "update public.people set level_id = 'super_admin' returning id")).toEqual([]);
      expect(await ask(who, "update public.people set overrides = '{\"fields\":{\"clabe\":\"all\"}}' returning id")).toEqual([]);
      expect(await ask(who, "update public.levels set fields = '{\"clabe\":\"all\"}' returning id")).toEqual([]);
      await expect(ask(who, "insert into public.people (id, auth_id, first_name, email, level_id) values ('x', null, 'X', 'x@example.com', 'super_admin')")).rejects.toThrow(/row-level security/);
      await expect(ask(who, "select public.save_changes($1::jsonb)", [JSON.stringify([{ table: "people", op: "update", key: { id: `u-${id}` }, version: 2, row: { level_id: "super_admin" } }])])).rejects.toThrow("conflict");
    }
  });
  test("cuenta y CLABE sin cifrar no entran, ni desde el servidor", async () => {
    await expect(ask(server, "update public.contact_clabes set clabe = '000000000000000011'")).rejects.toThrow(/check constraint/);
    await expect(ask(server, "update public.contact_accounts set account = '0000000011'")).rejects.toThrow(/check constraint/);
    expect(JSON.stringify(await ask(person("super"), "select * from public.contact_clabes"))).not.toContain("000000000000000011");
  });
  test("ver solo la cuenta no enseña la CLABE", async () => {
    await override("staff", { fields: { account: "all" } });
    expect(await count(person("staff"), "contact_accounts")).toBe(2);
    expect(await count(person("staff"), "contact_clabes")).toBe(0);
  });
});

describe("lo demás que es sensible", () => {
  test("sin entrar no se lee ni se guarda nada", async () => {
    for (const t of await tables()) await expect(ask({ role: "anon" }, `select * from public.${t}`), t).rejects.toThrow(/permission denied/);
    await expect(ask({ role: "anon" }, "select public.save_changes('[]'::jsonb)")).rejects.toThrow(/permission denied/);
  });
  test("quien entra sin invitación, o ya no está activo, no ve nada", async () => {
    await ask(server, "update public.people set active = false where id = 'u-admin'");
    const { stored_keys: _, ...open } = Object.fromEntries((await tables()).map((t) => [t, true]));
    for (const who of [{ role: "authenticated", user: "desconocido" }, person("admin")] as Who[]) for (const t of Object.keys(open)) expect(await count(who, t), t).toBe(0);
  });
  test("las llaves no las lee nadie, ni Super admin", async () => {
    await expect(ask(person("super"), "select * from public.stored_keys")).rejects.toThrow(/permission denied/);
  });
  test("teléfonos: todos, solo talento o ninguno", async () => {
    expect([await count(person("staff"), "contact_phones"), await count(person("dj"), "contact_phones"), await count(person("activities"), "contact_phones"), await count(person("reader"), "contact_phones")]).toEqual([5, 3, 0, 0]);
    expect([await count(person("staff"), "table_reservation_contacts"), await count(person("reader"), "table_reservation_contacts")]).toEqual([2, 0]);
    expect(await count(person("dj"), "contacts")).toBe(3);
  });
  test("ingresos de la agenda", async () => {
    await override("reader", { sections: { agenda_results: { actions: ["view", "edit"] } } });
    expect(await count(person("reader"), "slot_results")).toBeGreaterThan(0);
    for (const t of ["slot_revenue", "week_goal_revenue"]) { expect(await count(person("reader"), t)).toBe(0); expect(await count(person("activities"), t)).toBeGreaterThan(0); }
    expect(JSON.stringify(await ask(person("reader"), "select * from public.week_goals"))).not.toMatch(/revenue|15000|6000/);
  });
  test("solo noche, minutas, avisos y reportes ajenos", async () => {
    expect(await ask(person("dj"), "select distinct kind from public.slots")).toEqual([{ kind: "night" }]);
    expect(await ask(person("dj"), "update public.slots set status = 'cancelled' where kind = 'activity' returning id")).toEqual([]);
    await expect(ask(person("dj"), "update public.slots set kind = 'activity'")).rejects.toThrow(/row-level security/);
    expect(await count(person("staff"), "meetings")).toBe(1);
    expect(await ask(person("staff"), "select user_id from public.notifications")).toEqual([]);
    await expect(ask(person("staff"), "insert into public.wall_posts (id, author_id, text, created_at) values ('x', 'u-super', 'Falso', now())")).rejects.toThrow(/row-level security/);
    await expect(ask(person("staff"), "insert into public.audit_log (id, action, created_at) values ('x', 'signed_in', now())")).rejects.toThrow(/row-level security/);
    await expect(ask(person("staff"), "insert into public.notifications (id, user_id, text, path, created_at) values ('x', 'u-super', '{}', '/', now())")).rejects.toThrow(/row-level security/);
  });
  test("lo público de la agenda: cada quien cambia solo su parte", async () => {
    await override("reader", { sections: { operations: { actions: ["view", "edit"] } } });
    await ask(person("reader"), "update public.agenda_settings set show_ribbon = true");
    await expect(ask(person("reader"), "update public.agenda_settings set show_prices = false")).rejects.toThrow("Sin permiso");
    for (const column of ["card_fields", "web_fields"]) await expect(ask(person("reader"), `update public.agenda_settings set ${column} = '{}'`), column).rejects.toThrow("Sin permiso");
    await expect(ask(person("reader"), "update public.agenda_settings set show_promos = false")).rejects.toThrow("Sin permiso");
    for (const id of ["reader", "admin"]) await expect(ask(person(id), "update public.agenda_settings set flyers = '{}'"), id).rejects.toThrow("Sin permiso");
    await ask(person("super"), "update public.agenda_settings set flyers = '{\"lang\":\"es\"}'");
  });
});

describe("apariencia del Hub", () => {
  test("solo Super admin la guarda", async () => {
    const add = "insert into public.hub_appearance (id, updated_at) values ('hub', now()) returning id";
    for (const id of ["admin", "staff", "reader"]) await expect(ask(person(id), add), id).rejects.toThrow(/row-level security/);
    expect(await ask(person("super"), add)).toHaveLength(1);
    for (const id of ["admin", "reader"]) expect(await ask(person(id), "update public.hub_appearance set colors = '{\"light\":{}}' returning id"), id).toEqual([]);
    expect(await ask(person("super"), "update public.hub_appearance set colors = '{}' returning id")).toHaveLength(1);
  });
});

describe("música de los flyers", () => {
  test("solo Super admin la cambia", async () => {
    const add = (id: string, duration = 90) => `insert into public.flyer_songs (id, name, mood, start_at, duration, file, created_at) values ('${id}', 'Ejemplo', 'party', 5, ${duration}, '{}', now()) returning id`;
    for (const id of ["admin", "staff", "reader"]) {
      await expect(ask(person(id), add("x")), id).rejects.toThrow(/row-level security/);
      expect(await ask(person(id), "select id from public.flyer_songs"), id).toEqual([]);
    }
    expect(await ask(person("super"), add("x"))).toHaveLength(1);
    await expect(ask(person("super"), add("y", 5))).rejects.toThrow(/check constraint/);
  });
});

describe("presupuesto de innovación", () => {
  test("solo Super admin lo ve y lo cambia", async () => {
    const add = "insert into public.innovation_costs (id, name, amount, from_month) values ('x', 'Ejemplo', 100, '2027-01') returning id";
    for (const id of ["admin", "staff", "reader"]) {
      await expect(ask(person(id), add), id).rejects.toThrow(/row-level security/);
      expect(await ask(person(id), "select id from public.innovation_costs"), id).toEqual([]);
      expect(await ask(person(id), "update public.innovation_costs set amount = 1 returning id"), id).toEqual([]);
    }
    expect(await ask(person("super"), add)).toHaveLength(1);
    await expect(ask(person("super"), "insert into public.innovation_costs (id, name, amount, from_month, until_month) values ('y', 'Ejemplo', 100, '2027-02', '2027-01')")).rejects.toThrow(/check constraint/);
  });
});

describe("guardar por renglón", () => {
  const change = (row: object, version = 1) => connection(pg, person("super")).save([{ table: "useful_links", op: "update", key: { id: "l-web" }, version, row: row as DbRow }]);
  test("un cambio sobre algo que ya cambió no entra", async () => {
    await change({ title: "Primero" });
    await expect(change({ title: "Segundo" })).rejects.toMatchObject({ code: "PT409" });
    await change({ title: "Segundo" }, 2);
  });
  test("si una parte falla, no se guarda nada", async () => {
    await expect(connection(pg, person("super")).save([{ table: "useful_links", op: "update", key: { id: "l-web" }, version: 1, row: { title: "A medias" } }, { table: "useful_links", op: "delete", key: { id: "no-existe" }, version: 1 }])).rejects.toThrow("conflict");
    expect(await ask(server, "select title from public.useful_links where id = 'l-web'")).toEqual([{ title: "Web actual de Yak" }]);
  });
  test("siempre queda un Super admin y una sola semana activa", async () => {
    await expect(ask(server, "update public.people set active = false where level_id = 'super_admin'")).rejects.toThrow("Super admin");
    await expect(ask(server, "update public.weeks set active = true")).rejects.toThrow(/weeks_one_active/);
  });
  test("lo que alguien no ve se conserva cuando guarda", async () => {
    const { createDbStore } = await import("@/lib/data/db-store");
    await override("admin", { fields: { phone: "none", clabe: "none" } });
    const mine = createDbStore(() => connection(pg, person("admin"))), all = createDbStore(() => connection(pg, server));
    const before = (await all.read("contacts")).find((c) => c.id === "t-marea")!;
    expect((await mine.read("contacts")).some((c) => c.phone)).toBe(false);
    await mine.update("contacts", (rows) => rows.map((c) => (c.id === "t-marea" ? { ...c, lastName: "Cambiada", phone: undefined } : c)));
    await mine.update("bank", (rows) => rows.map((b) => ({ ...b, bank: "Otro banco" })));
    expect((await all.read("contacts")).find((c) => c.id === "t-marea")).toEqual({ ...before, lastName: "Cambiada" });
    expect((await all.read("bank")).every((b) => b.bank === "Otro banco" && b.clabe?.startsWith("enc:") && b.account)).toBe(true);
  });
  test("cambios de varias personas a la vez no se pierden", async () => {
    const { createDbStore } = await import("@/lib/data/db-store");
    const stores = ["super", "admin"].map((id) => createDbStore(() => connection(pg, person(id))));
    await Promise.all([
      stores[0].update("links", (rows) => rows.map((l) => (l.id === "l-web" ? { ...l, title: "Uno" } : l))), stores[1].update("links", (rows) => rows.map((l) => (l.id === "l-web" ? { ...l, tags: ["dos"] } : l))),
      stores[1].update("links", (rows) => rows.map((l) => (l.id === "l-cloudbeds" ? { ...l, title: "Tres" } : l))),
    ]);
    const links = await stores[0].read("links");
    expect(links.find((l) => l.id === "l-web")).toMatchObject({ title: "Uno", tags: ["dos"] });
    expect(links.find((l) => l.id === "l-cloudbeds")?.title).toBe("Tres");
  });
  test("todo lo guardado regresa igual", async () => {
    const { createDbStore } = await import("@/lib/data/db-store");
    const { TABLES } = await import("@/lib/data/tables");
    const all = createDbStore(() => connection(pg, server));
    await all.add("web", seed.web); await all.add("media", seed.media);
    const plain = (x: unknown) => JSON.parse(JSON.stringify(x));
    for (const name of Object.keys(TABLES) as (keyof typeof TABLES)[]) if (name !== "bank" && name !== "users") expect(plain(await all.read(name)).toSorted((a: object, b: object) => JSON.stringify(a).localeCompare(JSON.stringify(b))).length, name).toBe(seed[name].length);
    for (const name of ["web", "contacts", "goals", "results", "tables", "events", "promos", "slots", "promotions", "meetings", "agendaSettings"] as const) expect(plain(await all.read(name)), name).toEqual(plain(seed[name]));
  });
});

describe("orden de la base", () => {
  test("todas las tablas tienen reglas activas y cada unión tiene su índice", async () => {
    const open = await pg.query("select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity");
    expect(open.rows).toEqual([]);
    const bare = await pg.query<{ t: string }>("select tablename t from pg_tables p where schemaname = 'public' and not exists (select 1 from pg_policies x where x.schemaname = 'public' and x.tablename = p.tablename)");
    expect(bare.rows.map((r) => r.t)).toEqual(["stored_keys"]);
    const slow = await pg.query("select conrelid::regclass::text t, a.attname from pg_constraint c join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1] where contype = 'f' and connamespace = 'public'::regnamespace and not exists (select 1 from pg_index i where i.indrelid = c.conrelid and i.indkey[0] = a.attnum)");
    expect(slow.rows).toEqual([]);
  });
});

test("los horarios extra de una promo se guardan, se cambian y se quitan", async () => {
  const db = createDbStore(() => connection(pg, server)), more = [{ startTime: "18:00", endTime: "20:00" }], mine = async () => (await db.read("promos")).find((p) => p.id === "p-dos")?.moreTimes;
  await db.add("promos", [{ ...seed.promos[0], id: "p-dos", moreTimes: more, deal: "2x1" }]);
  expect((await db.read("promos")).find((p) => p.id === "p-dos")?.deal).toBe("2x1");
  expect(await mine()).toEqual(more);
  await db.update("promos", (rows) => rows.map((p) => (p.id === "p-dos" ? { ...p, moreTimes: undefined } : p)));
  expect(await mine()).toBeUndefined();
  await db.update("promos", (rows) => rows.filter((p) => p.id !== "p-dos"));
});

test("el segundo donde empieza una canción vuelve como número, y su fecha como fecha", async () => {
  const songs = createDbStore(() => connection(pg, server)), base = { mood: "calm" as const, duration: 90.5, file: { id: "f", name: "ejemplo.mp3", type: "audio/mpeg", size: 10 }, createdAt: "2026-12-01T10:00:00.000Z" };
  const rows = [{ ...base, id: "s-cero", name: "Desde el inicio", startAt: 0 }, { ...base, id: "s-medio", name: "A la mitad", startAt: 12.5 }];
  await songs.add("songs", rows);
  expect(await songs.read("songs")).toEqual(rows);
});
