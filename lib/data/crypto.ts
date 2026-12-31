import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { dataDir } from "./store";

/**
 * Cifrado AES-256-GCM de llaves, cuentas y CLABE. La clave que cifra sale de YAK_SECRET;
 * en esta computadora, si no existe, se crea una en data/local/secret.key.
 */
const secretFile = () => path.join(dataDir, "secret.key");
async function secret(): Promise<Buffer> {
  const own = process.env.YAK_SECRET?.trim();
  if (own) return createHash("sha256").update(own).digest();
  if (process.env.VERCEL) throw new Error("Falta YAK_SECRET");
  const read = async () => Buffer.from((await readFile(secretFile(), "utf8")).trim(), "base64");
  try { return await read(); } catch (e) { if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e; }
  await mkdir(dataDir, { recursive: true });
  // Si dos solicitudes la crean a la vez, gana la primera.
  await writeFile(secretFile(), randomBytes(32).toString("base64"), { flag: "wx", mode: 0o600 }).catch((e: NodeJS.ErrnoException) => { if (e.code !== "EEXIST") throw e; });
  return read();
}
/** El nombre va atado al cifrado: una llave copiada a otro renglón no se puede leer. */
export async function encrypt(id: string, text: string): Promise<string> {
  const iv = randomBytes(12), cipher = createCipheriv("aes-256-gcm", await secret(), iv).setAAD(Buffer.from(id));
  const body = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), body].map((b) => b.toString("base64")).join(".");
}
export async function decrypt(id: string, value: string): Promise<string> {
  const [iv, tag, body] = value.split(".").map((x) => Buffer.from(x, "base64"));
  const d = createDecipheriv("aes-256-gcm", await secret(), iv).setAAD(Buffer.from(id));
  d.setAuthTag(tag);
  return Buffer.concat([d.update(body), d.final()]).toString("utf8");
}

/** Cuenta y CLABE llevan una marca: la base rechaza cualquier valor sin ella. */
const MARK = "enc:";
export const seal = async (id: string, text?: string) => (text ? MARK + (await encrypt(id, text)) : undefined);
/** Los datos de ejemplo no están cifrados y pasan tal cual. */
export const unseal = async (id: string, value?: string) => (value?.startsWith(MARK) ? decrypt(id, value.slice(MARK.length)) : value);
