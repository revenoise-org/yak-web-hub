import type { Collections } from "@/data/seed";
import type { Store } from "./file-store";
import { split, TABLES, type Table } from "./tables";

/**
 * Los mismos datos, guardados por renglón en la base. De cada cambio solo viajan los renglones y campos que cambiaron;
 * si alguien guardó antes, se vuelve a leer y se intenta otra vez. La conexión decide los permisos: con la sesión de
 * la persona, la base aplica sus reglas; con la del servidor, no.
 */
export type DbRow = Record<string, unknown>;
export interface Change { table: string; op: "insert" | "update" | "delete"; key?: DbRow; version?: number; row?: DbRow }
export interface Connection {
  /** Todos los renglones que esta conexión puede ver, en el orden en que se agregaron. */
  read(table: string, /** Solo los últimos que se agregaron. */ latest?: number): Promise<DbRow[]>;
  /** Llama a save_changes: todo o nada. */
  save(changes: Change[]): Promise<void>;
}
type Row = Record<string, unknown>;

const snake = (s: string) => s.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const camel = (s: string) => s.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
const toDb = (row: Row): DbRow => Object.fromEntries(Object.entries(row).map(([k, v]) => [snake(k), v ?? null]));
/** Los vacíos no viajan, y las fechas con hora quedan como las escribe la app. Un número que termina en `_at` no es fecha: es el segundo donde empieza una canción. */
const fromDb = (row: DbRow): Row => Object.fromEntries(Object.entries(row).filter(([k, v]) => v !== null && k !== "row_version" && k !== "position")
  .map(([k, v]) => [camel(k), k.endsWith("_at") && typeof v === "string" ? new Date(v).toISOString() : v]));
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** Alguien guardó antes (PT409), o dos personas crearon lo mismo o se cruzaron: vale la pena volver a intentar. */
const RETRY = ["PT409", "23505", "40001", "40P01"], TRIES = 5;
const codeOf = (e: unknown) => (typeof e === "object" && e !== null && "code" in e ? String(e.code) : "");

interface Loaded { rows: Row[]; versions: Map<string, number> }
const partKey = (def: Table, key?: string) => key ?? def.key;

async function load(db: Connection, def: Table): Promise<Loaded> {
  const [main, ...parts] = await Promise.all([db.read(def.table, def.latest), ...(def.parts ?? []).map((p) => db.read(p.table))]);
  const versions = new Map<string, number>(), extra = (def.parts ?? []).map((p, i) => new Map(parts[i].map((r) => {
    const id = String(r[snake(partKey(def, p.key))]);
    versions.set(`${p.table}:${id}`, r.row_version as number);
    return [id, fromDb(r)];
  })));
  const rows = main.map((r) => {
    const id = String(r[snake(def.key)]);
    versions.set(`${def.table}:${id}`, r.row_version as number);
    return (def.parts ?? []).reduce((row, p, i) => { const part = extra[i].get(id); return part ? p.put(row, part) : row; }, fromDb(r));
  });
  if (def.newest) rows.sort((a, b) => String(b[def.newest!]).localeCompare(String(a[def.newest!])));
  return { rows, versions };
}

/** Compara antes y después, y arma solo lo que cambió. */
export function changesBetween(def: Table, before: Row[], after: Row[], versions: Map<string, number>): Change[] {
  const old = new Map(before.map((r) => [String(r[def.key]), r])), next = new Map(after.map((r) => [String(r[def.key]), r]));
  const removed: Change[] = [], saved: Change[] = [];
  const one = (table: string, key: string, id: string, a: Row | undefined, b: Row | undefined) => {
    const at = { key: { [snake(key)]: id }, version: versions.get(`${table}:${id}`) };
    if (!b) { if (a) removed.push({ table, op: "delete", ...at }); return; }
    if (!a) { saved.push({ table, op: "insert", row: toDb({ ...b, [key]: id }) }); return; }
    const changed = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !same(a[k], b[k]));
    if (changed.length) saved.push({ table, op: "update", ...at, row: toDb(Object.fromEntries(changed.map((k) => [k, b[k]]))) });
  };
  for (const id of new Set([...old.keys(), ...next.keys()])) {
    const a = old.get(id), b = next.get(id), from = a && split(def, a), to = b && split(def, b);
    one(def.table, def.key, id, from?.main, to?.main);
    // Al borrar el principal, la base borra sus partes, también las que esta persona no ve.
    if (to) (def.parts ?? []).forEach((p, i) => { const x = from?.parts[i], y = to.parts[i], has = (r?: Row) => (r && Object.keys(r).length ? r : undefined); one(p.table, partKey(def, p.key), id, has(x), has(y)); });
  }
  return [...removed, ...saved];
}

export function createDbStore(connect: () => Connection | Promise<Connection>): Store<Collections> {
  const defOf = (name: string) => TABLES[name as keyof typeof TABLES];
  const insert = async (name: string, rows: Row[]) => {
    if (rows.length) await (await connect()).save(changesBetween(defOf(name), [], rows, new Map()));
  };
  return {
    read: async (name) => (await load(await connect(), defOf(String(name)))).rows as never,
    async update(name, change) {
      const def = defOf(String(name)), db = await connect();
      for (let n = 1; ; n++) {
        const { rows, versions } = await load(db, def);
        const next = change(structuredClone(rows) as never) as Row[], changes = changesBetween(def, rows, next, versions);
        if (!changes.length) return next as never;
        try { await db.save(changes); return next as never; } catch (e) {
          if (n >= TRIES || !RETRY.includes(codeOf(e))) throw e;
        }
      }
    },
    add: (name, rows) => insert(String(name), rows as Row[]),
    reset: async () => { throw new Error("Los ejemplos solo se restauran en local"); },
  };
}
