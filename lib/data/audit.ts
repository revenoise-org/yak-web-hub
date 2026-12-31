import "server-only";
import { randomUUID } from "node:crypto";
import { systemStore } from "./store";
import type { AuditAction, AuditEntry, Id } from "./types";

/** Registro de cambios. `target` es solo un nombre: nunca llaves, teléfonos ni cuentas. */
export async function audit(userId: Id, action: AuditAction, target: string, extra: Pick<AuditEntry, "origin" | "outageId"> = {}): Promise<void> {
  await systemStore.add("audit", [{ id: randomUUID(), userId, action, target: target.slice(0, 200), createdAt: new Date().toISOString(), ...extra }], (rows) => rows.slice(0, 2000));
}
