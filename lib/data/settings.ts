import "server-only";
import { randomUUID } from "node:crypto";
import { levels as initialLevels } from "@/data/seed/levels";
import { cleanAccess, cleanOverrides, hasAdmin } from "@/lib/hub/access-form";
import type { LevelId } from "@/lib/permissions/types";
import { alertSecurity } from "./alerts";
import { audit } from "./audit";
import { authorize } from "./index";
import { store } from "./store";
import type { Id, User } from "./types";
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
    problem = null;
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
  await alertSecurity({ es: `${user.firstName} cambió el acceso de ${saved!.firstName}`, en: `${user.firstName} changed ${saved!.firstName}'s access` }, user.id);
  return { ok: true };
}

/** Quien reciba la invitación entra con ese correo (session.ts). El aviso por correo llega en la 8D. */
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

/** Vuelve a los datos de ejemplo. Lo que había se mueve a una carpeta de respaldo, no se borra. */
export async function restoreSamples(): Promise<void> {
  const { user } = await authorize("settings", "delete");
  await store.reset();
  await audit(user.id, "samples_restored", "");
  refreshWeb();
}
