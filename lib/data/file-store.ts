import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/** Lo que cualquier almacén de datos sabe hacer: estos archivos o la base (db-store.ts). */
export interface Store<T extends Record<string, unknown[]>> {
  read<K extends keyof T>(name: K): Promise<T[K]>;
  /** `change` puede correr más de una vez si alguien guardó al mismo tiempo: lo que anote fuera debe empezar de cero cada vez. */
  update<K extends keyof T>(name: K, change: (rows: T[K]) => T[K]): Promise<T[K]>;
  /** Agrega al principio sin leer lo demás. `trim` limita cuánto guardan los archivos; la base lo ignora. */
  add<K extends keyof T>(name: K, rows: T[K], trim?: (rows: T[K]) => T[K]): Promise<void>;
  reset(): Promise<void>;
}

/** Guarda cada colección en un archivo. Si aún no hay cambios, entrega los datos de ejemplo. */
export function createFileStore<T extends Record<string, unknown[]>>(dir: string, seed: T, /** Archivos que `reset` no mueve. */ keep: string[] = []): Store<T> {
  const queues = new Map<keyof T, Promise<unknown>>();
  const fileOf = (name: keyof T) => path.join(dir, `${String(name)}.json`);

  async function read<K extends keyof T>(name: K): Promise<T[K]> {
    const file = fileOf(name);
    let raw: string;
    try {
      raw = await readFile(file, "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return structuredClone(seed[name]);
      throw error;
    }
    try {
      return JSON.parse(raw) as T[K];
    } catch (cause) {
      throw new Error(`El archivo ${file} está dañado`, { cause });
    }
  }

  /** Los cambios a una misma colección van en fila, y el archivo se reemplaza completo o no se toca. */
  function update<K extends keyof T>(name: K, change: (rows: T[K]) => T[K]): Promise<T[K]> {
    const run = async () => {
      const next = change(await read(name));
      await mkdir(dir, { recursive: true });
      const temp = `${fileOf(name)}.${process.pid}.tmp`;
      try {
        await writeFile(temp, JSON.stringify(next, null, 2), "utf8");
        await rename(temp, fileOf(name));
      } finally {
        await rm(temp, { force: true });
      }
      return next;
    };
    const result = (queues.get(name) ?? Promise.resolve()).then(run, run);
    queues.set(name, result.catch(() => undefined));
    return result;
  }

  async function add<K extends keyof T>(name: K, rows: T[K], trim = (all: T[K]) => all): Promise<void> {
    await update(name, (old) => trim([...rows, ...old] as T[K]));
  }

  /** Mueve todo a una carpeta de respaldo; después se vuelven a leer los ejemplos. */
  async function reset(): Promise<void> {
    await Promise.all(queues.values());
    const files = (await readdir(dir).catch(() => [] as string[])).filter((f) => !f.startsWith("respaldo-") && !keep.includes(f));
    if (!files.length) return;
    const backup = path.join(dir, `respaldo-${new Date().toISOString().replace(/[:.]/g, "-")}`);
    await mkdir(backup, { recursive: true });
    for (const f of files) await rename(path.join(dir, f), path.join(backup, f));
  }

  return { read, update, add, reset };
}
