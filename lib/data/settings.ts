import "server-only";
import { randomUUID } from "node:crypto";
import { levels as initialLevels } from "@/data/seed/levels";
import { cleanAccess, cleanOverrides, hasAdmin } from "@/lib/hub/access-form";
import { checks, isSample, providers } from "@/lib/integrations";
import type { LevelId } from "@/lib/permissions/types";
import { audit } from "./audit";
import { authorize } from "./index";
import { names } from "./people";
import { store } from "./store";
import type { Id, Provider, User } from "./types";
import { refreshWeb } from "./web";

/** Settings: solo Super admin. Cada cambio queda en el registro. */
const LEVELS = initialLevels.map((l) => l.id);
const INVITE_DAYS = 7;

export async function listPeople() {
  const viewer = await authorize("settings", "view");
  const [users, levels, invitations] = await Promise.all([store.read("users"), store.read("levels"), store.read("invitations")]);
  return { users, levels, invitations: invitations.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)), me: viewer.user.id };
}

export async function saveUser(id: Id, input: unknown): Promise<{ ok: true } | { ok: false; reason: "gone" | "last_admin" }> {
  const { user } = await authorize("settings", "edit");
  const change = (typeof input === "object" && input !== null ? input : {}) as { levelId?: unknown; active?: unknown; overrides?: unknown };
  const levels = await store.read("levels");
  let problem: "gone" | "last_admin" | null = null, saved: User | undefined;
  await store.update("users", (rows) => {
    const old = rows.find((u) => u.id === id);
    if (!old) { problem = "gone"; return rows; }
    const { overrides: before, ...rest } = old;
    const levelId = LEVELS.find((l) => l === change.levelId) ?? old.levelId;
    // A Super admin no le aplican excepciones: siempre puede todo.
    const overrides = levelId === "super_admin" ? undefined : "overrides" in change ? cleanOverrides(change.overrides) : before;
    saved = { ...rest, levelId, active: typeof change.active === "boolean" ? change.active : old.active, ...(overrides && { overrides }) };
    const next = rows.map((u) => (u.id === id ? saved! : u));
    if (!hasAdmin(next, levels)) { problem = "last_admin"; return rows; }
    return next;
  });
  if (problem) return { ok: false, reason: problem };
  await audit(user.id, "user_changed", `${saved!.firstName} ${saved!.lastName}`);
  return { ok: true };
}

/** Simulada: el correo y el registro real llegan en la fase 8. */
export async function invite(email: string, levelId: string): Promise<{ ok: true } | { ok: false; reason: "email" | "taken" }> {
  const { user } = await authorize("settings", "create");
  const address = email.trim().toLowerCase(), level = LEVELS.find((l) => l === levelId);
  if (!level) throw new Error("Nivel no válido");
  if (address.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return { ok: false, reason: "email" };
  if ((await store.read("users")).some((u) => u.email.toLowerCase() === address)) return { ok: false, reason: "taken" };
  const now = new Date(), createdAt = now.toISOString();
  let taken = false;
  await store.update("invitations", (rows) => {
    taken = rows.some((i) => i.email === address && !i.acceptedAt && i.expiresAt > createdAt);
    if (taken) return rows;
    return [...rows.filter((i) => i.email !== address), { id: randomUUID(), email: address, levelId: level, expiresAt: new Date(now.getTime() + INVITE_DAYS * 864e5).toISOString(), createdAt, updatedAt: createdAt }];
  });
  if (taken) return { ok: false, reason: "taken" };
  await audit(user.id, "invited", address);
  return { ok: true };
}
export async function cancelInvitation(id: Id): Promise<void> {
  const { user } = await authorize("settings", "delete");
  let email: string | undefined;
  await store.update("invitations", (rows) => rows.filter((i) => (i.id === id ? ((email = i.email), false) : true)));
  if (email) await audit(user.id, "invitation_cancelled", email);
}

export async function listLevels() {
  await authorize("settings", "view");
  return { levels: await store.read("levels") };
}
async function replaceLevel(id: string, input: unknown, action: "level_changed" | "level_reset") {
  const { user } = await authorize("settings", "edit");
  const levelId = LEVELS.find((l) => l === id);
  if (!levelId || levelId === "super_admin") throw new Error("Este nivel no se modifica");
  await store.update("levels", (rows) => rows.map((l) => (l.id === levelId ? { id: levelId as LevelId, ...cleanAccess(input) } : l)));
  await audit(user.id, action, levelId);
}
export const saveLevel = (id: string, input: unknown) => replaceLevel(id, input, "level_changed");
export const resetLevel = (id: string) => replaceLevel(id, initialLevels.find((l) => l.id === id), "level_reset");

/** Solo dice si están puestas. Una llave corta no muestra nada, para no revelar buena parte de ella. */
export async function listKeys() {
  await authorize("settings", "view");
  return providers.map(({ id, vars }) => ({ id, vars: vars.map(({ name, secret }) => {
    const value = process.env[name]?.trim() ?? "";
    return { name, set: !!value, ...(secret && value.length >= 12 && { last4: value.slice(-4) }) };
  }) }));
}

const CONNECTIONS = ["cloudbeds", "metricool", "ga4"] as const satisfies readonly Provider[];
export async function getMonitoring() {
  await authorize("settings", "view");
  const [saved, log, people] = await Promise.all([store.read("integrations"), store.read("audit"), names()]);
  return {
    integrations: CONNECTIONS.map((provider) => saved.find((i) => i.provider === provider) ?? { provider, state: "sample" as const }),
    audit: log.slice(0, 100).map((a) => ({ ...a, author: people.get(a.userId) ?? "" })),
  };
}
export async function checkConnection(id: string): Promise<void> {
  await authorize("settings", "edit");
  const provider = CONNECTIONS.find((p) => p === id);
  if (!provider) throw new Error("Conexión desconocida");
  const started = performance.now(), lastCallAt = new Date().toISOString();
  let lastError: string | undefined;
  // El mensaje original puede traer datos de la conexión: se guarda solo el tipo de error.
  try { await checks[provider]!(); } catch (e) { lastError = e instanceof Error ? e.name : "Error"; }
  const latencyMs = Math.round(performance.now() - started);
  await store.update("integrations", (rows) => {
    const old = rows.find((r) => r.provider === provider);
    return [...rows.filter((r) => r.provider !== provider), { provider, state: lastError ? "error" as const : isSample(provider) ? "sample" as const : "ok" as const, lastCallAt, latencyMs, errors: (old?.errors ?? 0) + (lastError ? 1 : 0), ...(lastError ? { lastError } : old?.lastError && { lastError: old.lastError }) }];
  });
}

/** Vuelve a los datos de ejemplo. Lo que había se mueve a una carpeta de respaldo, no se borra. */
export async function restoreSamples(): Promise<void> {
  const { user } = await authorize("settings", "delete");
  await store.reset();
  await audit(user.id, "samples_restored", "");
  refreshWeb();
}
