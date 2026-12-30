import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { providers } from "@/lib/integrations";
import { testClaudeKey, type ClaudeProblem } from "@/lib/integrations/claude";
import { can } from "@/lib/permissions/check";
import { alertSecurity } from "./alerts";
import { audit } from "./audit";
import { authorize } from "./index";
import { dataDir, store } from "./store";
import type { Id } from "./types";

/**
 * Llaves de las conexiones y la de Claude de cada persona. Se guardan cifradas (AES-256-GCM) y nunca vuelven completas al navegador.
 * La clave que cifra sale de YAK_SECRET; en esta computadora, si no existe, se crea una en data/local/secret.key.
 */
const secretFile = path.join(dataDir, "secret.key");
async function secret(): Promise<Buffer> {
  const own = process.env.YAK_SECRET?.trim();
  if (own) return createHash("sha256").update(own).digest();
  if (process.env.VERCEL) throw new Error("Falta YAK_SECRET");
  const read = async () => Buffer.from((await readFile(secretFile, "utf8")).trim(), "base64");
  try { return await read(); } catch (e) { if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e; }
  await mkdir(dataDir, { recursive: true });
  // Si dos solicitudes la crean a la vez, gana la primera.
  await writeFile(secretFile, randomBytes(32).toString("base64"), { flag: "wx", mode: 0o600 }).catch((e: NodeJS.ErrnoException) => { if (e.code !== "EEXIST") throw e; });
  return read();
}
/** El nombre va atado al cifrado: una llave copiada a otro renglón no se puede leer. */
async function encrypt(id: string, text: string): Promise<string> {
  const iv = randomBytes(12), cipher = createCipheriv("aes-256-gcm", await secret(), iv).setAAD(Buffer.from(id));
  const body = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), body].map((b) => b.toString("base64")).join(".");
}
async function decrypt(id: string, value: string): Promise<string> {
  const [iv, tag, body] = value.split(".").map((x) => Buffer.from(x, "base64"));
  const d = createDecipheriv("aes-256-gcm", await secret(), iv).setAAD(Buffer.from(id));
  d.setAuthTag(tag);
  return Buffer.concat([d.update(body), d.final()]).toString("utf8");
}
/** Una llave corta no muestra nada, para no revelar buena parte de ella. */
const tail = (value: string) => (value.length >= 12 ? value.slice(-4) : "");
/** Las llaves privadas de Google traen renglones; las demás van en una sola línea. */
const clean = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const valid = (id: string, value: string) => value.length > 0 && value.length <= 8000 && (id.endsWith("PRIVATE_KEY") ? /^[\x20-\x7e\r\n]+$/.test(value) : /^[\x21-\x7e]+$/.test(value));

async function write(id: string, value: string, by: Id) {
  const row = { id, value: await encrypt(id, value), last4: tail(value), updatedAt: new Date().toISOString(), updatedBy: by };
  await store.update("keys", (rows) => [...rows.filter((r) => r.id !== id), row]);
}
/** Solo para lib/data y lib/integrations: el valor completo. */
export async function readKey(id: string): Promise<string | undefined> {
  const row = (await store.read("keys")).find((k) => k.id === id);
  return row ? decrypt(id, row.value) : process.env[id]?.trim() || undefined;
}

const VARS = providers.flatMap((p) => p.vars);
export async function listKeys() {
  const viewer = await authorize("keys", "view");
  const saved = await store.read("keys");
  return {
    can: { edit: can(viewer, "keys", "edit"), create: can(viewer, "keys", "create"), delete: can(viewer, "keys", "delete") },
    providers: providers.map(({ id, vars }) => ({ id, vars: vars.map(({ name, secret: hidden }) => {
      const row = saved.find((k) => k.id === name), env = process.env[name]?.trim() ?? "";
      const last4 = hidden ? (row ? row.last4 : tail(env)) : "";
      return { name, from: row ? "hub" as const : env ? "file" as const : null, ...(last4 && { last4 }), ...(row && { updatedAt: row.updatedAt }) };
    }) })),
  };
}
export async function saveKey(name: string, input: unknown): Promise<{ ok: boolean }> {
  const known = VARS.find((v) => v.name === name), exists = (await store.read("keys")).some((k) => k.id === name);
  const { user } = await authorize("keys", exists ? "edit" : "create");
  const value = clean(input);
  if (!known) throw new Error("Llave desconocida");
  if (!valid(name, value)) return { ok: false };
  await write(name, value, user.id);
  await audit(user.id, "key_set", name);
  await alertSecurity({ es: `${user.firstName} guardó la llave ${name}`, en: `${user.firstName} saved the key ${name}` }, user.id);
  return { ok: true };
}
export async function removeKey(name: string): Promise<void> {
  const { user } = await authorize("keys", "delete");
  if (!VARS.some((v) => v.name === name)) throw new Error("Llave desconocida");
  await store.update("keys", (rows) => rows.filter((k) => k.id !== name));
  await audit(user.id, "key_removed", name);
  await alertSecurity({ es: `${user.firstName} quitó la llave ${name}`, en: `${user.firstName} removed the key ${name}` }, user.id);
}

// La llave de Claude es de cada persona: nadie más la ve ni la usa.
const mine = (userId: Id) => `claude:${userId}`;
export async function getOwnKey(): Promise<{ last4: string; updatedAt: string } | null> {
  const { user } = await authorize("reports", "view");
  const row = (await store.read("keys")).find((k) => k.id === mine(user.id));
  return row ? { last4: row.last4, updatedAt: row.updatedAt } : null;
}
export async function hasOwnKey(): Promise<boolean> { return !!(await getOwnKey()); }
export async function saveOwnKey(input: unknown): Promise<{ ok: boolean }> {
  const { user } = await authorize("reports", "view");
  const value = clean(input);
  if (!valid("claude", value)) return { ok: false };
  await write(mine(user.id), value, user.id);
  await audit(user.id, "key_set", "Claude");
  return { ok: true };
}
export async function removeOwnKey(): Promise<void> {
  const { user } = await authorize("reports", "view");
  await store.update("keys", (rows) => rows.filter((k) => k.id !== mine(user.id)));
  await audit(user.id, "key_removed", "Claude");
}
export async function testOwnKey(): Promise<{ ok: true } | { ok: false; reason: ClaudeProblem }> {
  const { user } = await authorize("reports", "view");
  const key = await readKey(mine(user.id));
  return key ? testClaudeKey(key) : { ok: false, reason: "no_key" };
}
/** Solo para reports.ts, después de revisar el permiso. */
export const claudeKeyOf = (userId: Id) => readKey(mine(userId));
