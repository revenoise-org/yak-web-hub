import "server-only";
import { createSign } from "node:crypto";
import { ConnectionError } from "./remember";

/** Pase de una hora para una cuenta de servicio de Google. Lo usan Google Analytics y la carpeta de flyers. */
const TOKEN = "https://oauth2.googleapis.com/token";
export interface Robot { email: string; key: string }
/** Copiada del archivo de Google, la llave trae "\n" escrito y a veces comillas. */
export const cleanKey = (key: string) => key.replace(/^"|",?$/g, "").replaceAll("\\n", "\n");

const passes = new Map<string, { key: string; token: string; until: number }>();
export async function robotToken(provider: ConnectionError["provider"], { email, key }: Robot, scope: string): Promise<string> {
  const id = `${provider}|${email}`, old = passes.get(id);
  if (old && old.key === key && old.until > Date.now()) return old.token;
  const part = (v: object) => Buffer.from(JSON.stringify(v)).toString("base64url"), now = Math.floor(Date.now() / 1000);
  const head = `${part({ alg: "RS256", typ: "JWT" })}.${part({ iss: email, scope, aud: TOKEN, iat: now, exp: now + 3600 })}`;
  let signed: string;
  try { signed = createSign("RSA-SHA256").update(head).sign(key, "base64url"); } catch { throw new ConnectionError(provider, "access", "llave privada inválida"); }
  const res = await fetch(TOKEN, { method: "POST", body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${signed}` }), signal: AbortSignal.timeout(12_000), cache: "no-store" }).catch(() => { throw new ConnectionError(provider, "down"); });
  if (!res.ok) throw new ConnectionError(provider, res.status < 500 ? "access" : "down", String(res.status));
  const made = (await res.json()) as { access_token: string; expires_in: number };
  passes.set(id, { key, token: made.access_token, until: Date.now() + (made.expires_in - 120) * 1000 });
  return made.access_token;
}
