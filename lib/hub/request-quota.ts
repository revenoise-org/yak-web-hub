import type { ChangeRequest, RequestStatus } from "@/lib/data/types";

/** Cambios de la web aprobados por mes. Aprobar es pasar una solicitud a "En progreso" o "Listo". */
export const DEFAULT_REQUEST_LIMIT = 4, MAX_REQUEST_LIMIT = 99;
export const isApproved = (status: RequestStatus) => status === "in_progress" || status === "done";

/** Cuándo se aprobó. Las de antes de guardar esa fecha usan la de su último cambio. */
export const approvedOn = (r: Pick<ChangeRequest, "status" | "approvedAt" | "updatedAt">) => (isApproved(r.status) ? r.approvedAt ?? r.updatedAt : undefined);

/** 0 es sin límite. `null`: no es un número válido. */
export function cleanLimit(value: unknown): number | null {
  const n = typeof value === "string" && /^\d{1,2}$/.test(value.trim()) ? Number(value) : value;
  return typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= MAX_REQUEST_LIMIT ? n : null;
}
