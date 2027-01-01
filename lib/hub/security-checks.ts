import type { KpiState } from "./tech-kpis";

/** Semáforos de seguridad. Los primeros grupos se revisan solos; los de `MANUAL` los confirma una persona. */
export const SECURITY_AREAS = { site: ["web", "hub", "base", "old"], access: ["admins", "unused", "denied"], keys: ["age", "certificate", "mail"] } as const;
export const MANUAL = ["two_steps", "domain", "backups", "team", "search", "code"] as const;
export type SecurityArea = keyof typeof SECURITY_AREAS;
export type AutoCheck = (typeof SECURITY_AREAS)[SecurityArea][number];
export type ManualCheck = (typeof MANUAL)[number];
export interface SecurityLight<T extends string = AutoCheck> { id: T; state: KpiState; /** Cantidad que acompaña al semáforo: días, personas o intentos. */ n?: number }

export const DAY = 864e5, CONFIRM_DAYS = 90;
/** De más a menos exigente: bien si no pasa del primero, regular si no pasa del segundo. */
const upTo = (n: number, good: number, warn: number): KpiState => (n <= good ? "good" : n <= warn ? "warn" : "bad");

type Headers = { get(name: string): string | null };
/** Candados que deben traer la web y el Hub. En el Hub, además, el sello de cada visita. */
export function lockState(h: Headers, kind: "web" | "hub", secure: boolean): KpiState {
  const csp = h.get("content-security-policy") ?? "", scripts = /script-src([^;]*)/.exec(csp)?.[1] ?? "";
  if (!scripts || !csp.includes("frame-ancestors")) return "bad";
  if (kind === "hub" && (!scripts.includes("'nonce-") || scripts.includes("unsafe-inline"))) return "bad";
  const rest = [h.get("x-content-type-options") === "nosniff", !!h.get("referrer-policy"), !secure || !!h.get("strict-transport-security")];
  return rest.every(Boolean) ? "good" : "warn";
}
/** La entrada de WordPress en el dominio: si responde, el sitio anterior sigue abierto. */
export const oldSiteState = (status: number | null): KpiState => (status === 404 || status === 410 ? "good" : status !== null && status < 400 ? "bad" : "none");
/** Lo que alcanza a leer alguien sin entrar: no debe ser nada. */
export const baseState = (status: number, body: unknown): KpiState => (status === 401 || status === 403 ? "good" : status === 200 && Array.isArray(body) ? (body.length ? "bad" : "good") : "none");
/** Regla del correo contra quien se hace pasar por el dominio. */
export function mailState(records: string[] | null): KpiState {
  if (!records) return "none";
  const policy = /^v=DMARC1\b.*?;\s*p\s*=\s*(\w+)/i.exec(records.find((r) => /^v=DMARC1/i.test(r)) ?? "")?.[1]?.toLowerCase();
  return policy === "reject" || policy === "quarantine" ? "good" : policy === "none" ? "warn" : "bad";
}
export const certificateLight = (validTo: string | null, now: number): Omit<SecurityLight, "id"> => {
  const n = validTo ? Math.floor((Date.parse(validTo) - now) / DAY) : NaN;
  return Number.isNaN(n) ? { state: "none" } : { state: n > 14 ? "good" : n > 5 ? "warn" : "bad", n };
};

export interface AccessFacts { users: { active: boolean; levelId: string; authId?: string }[]; denied: string[]; keys: string[]; now: number }
export function accessLights({ users, denied, keys, now }: AccessFacts): SecurityLight[] {
  const active = users.filter((u) => u.active), admins = active.filter((u) => u.levelId === "super_admin").length, unused = active.filter((u) => !u.authId).length;
  const tries = denied.filter((at) => now - Date.parse(at) < 7 * DAY).length, oldest = Math.max(...keys.map((at) => Math.floor((now - Date.parse(at)) / DAY)));
  return [{ id: "admins", state: upTo(admins, 3, 5), n: admins }, { id: "unused", state: unused ? "warn" : "good", n: unused }, { id: "denied", state: upTo(tries, 5, 20), n: tries }, keys.length ? { id: "age", state: upTo(oldest, 180, 365), n: oldest } : { id: "age", state: "none" }];
}
/** Una confirmación vale 90 días; luego hay que volver a mirar. */
export function manualState(at: string | undefined, now: number): KpiState {
  if (!at) return "none";
  return now - Date.parse(at) <= CONFIRM_DAYS * DAY ? "good" : "warn";
}
