import "server-only";
import { randomUUID } from "node:crypto";
import { store } from "./store";
import type { AuditAction, Id } from "./types";

/** Registro de cambios. `target` es solo un nombre: nunca llaves, teléfonos ni cuentas. */
export async function audit(userId: Id, action: AuditAction, target: string): Promise<void> {
  await store.update("audit", (rows) => [{ id: randomUUID(), userId, action, target: target.slice(0, 200), createdAt: new Date().toISOString() }, ...rows].slice(0, 500));
}
