import { client } from "@/client";
import "server-only";
import { randomUUID } from "node:crypto";
import { hubStrings } from "@/lib/i18n/hub";
import { access, can, fieldAccess } from "@/lib/permissions/check";
import { approvedOn, DEFAULT_REQUEST_LIMIT, isApproved } from "@/lib/hub/request-quota";
import { audit } from "./audit";
import { authorize, requireViewer, type Viewer } from "./index";
import { readAttachmentFile, saveAttachments } from "./attachments";
import { idsWho, notify, notifyWho } from "./notifications";
import { names } from "./people";
import { getAppearance } from "./look";
import { store, systemStore } from "./store";
import type { Attachment, ChangeRequest, HubLang, Id, Notification, RequestStatus, TableReservation } from "./types";

/** Solicitudes, reservaciones de mesa y avisos del Hub. */
export const REQUEST_STATUSES = ["new", "in_review", "in_progress", "done", "rejected"] as const satisfies readonly RequestStatus[];
export const TABLE_STATUSES = ["pending", "confirmed", "cancelled"] as const satisfies readonly TableReservation["status"][];

const monthOf = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: client.timeZone, year: "numeric", month: "2-digit" }).format(new Date(iso));

function onlyMine(viewer: Viewer, rows: ChangeRequest[]) {
  return access(viewer, "requests", "view") === "all" ? rows : rows.filter((r) => r.authorId === viewer.user.id);
}

export async function listRequests() {
  const viewer = await authorize("requests", "view");
  const [rows, people] = await Promise.all([store.read("requests"), names()]);
  const mine = onlyMine(viewer, rows).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const month = monthOf(new Date().toISOString());
  return { requests: mine.map((r) => ({ ...r, author: people.get(r.authorId) ?? "" })), thisMonth: mine.filter((r) => monthOf(r.createdAt) === month).length, total: mine.length };
}

/** El límite es de toda la casa: cuenta también las solicitudes que esta persona no ve, y solo entrega el número. */
async function approvedThisMonth() {
  const [rows, look] = await Promise.all([systemStore.read("requests"), getAppearance()]), month = monthOf(new Date().toISOString());
  return { month, used: rows.filter((r) => { const on = approvedOn(r); return on && monthOf(on) === month; }).length, limit: look.requestLimit ?? DEFAULT_REQUEST_LIMIT };
}

export async function getRequestQuota(lang: HubLang) {
  const viewer = await authorize("requests", "view");
  const { month, used, limit } = await approvedThisMonth(), [year, number] = month.split("-").map(Number);
  const renews = new Intl.DateTimeFormat(lang === "es" ? "es-MX" : "en-US", { timeZone: "UTC", day: "numeric", month: "long" }).format(Date.UTC(year, number, 1));
  return { used, limit, renews, canEdit: can(viewer, "settings", "edit") };
}

export async function getRequest(id: Id) {
  const viewer = await authorize("requests", "view");
  const [rows, comments, people] = await Promise.all([store.read("requests"), store.read("comments"), names()]);
  const request = onlyMine(viewer, rows).find((r) => r.id === id);
  if (!request) return null;
  return {
    ...request, author: people.get(request.authorId) ?? "",
    comments: comments.filter((c) => c.requestId === id).map((c) => ({ ...c, author: people.get(c.authorId) ?? "" })),
    canEdit: can(viewer, "requests", "edit"), canComment: can(viewer, "requests", "create"),
  };
}

export async function createRequest(input: { title: string; description: string; files: File[] }): Promise<{ id: Id } | { error: "files" }> {
  const { user } = await authorize("requests", "create");
  const attachments = await saveAttachments(input.files);
  if (!attachments) return { error: "files" };
  const now = new Date().toISOString();
  const id = randomUUID();
  await store.update("requests", (rows) => [...rows, { id, title: input.title, description: input.description, status: "new" as const, authorId: user.id, attachments, createdAt: now, updatedAt: now }]);
  await audit(user.id, "section_created", "requests");
  await notifyWho("requests", "edit", { path: `/web/requests/${id}`, text: {
    es: `${user.firstName} envió una solicitud: ${input.title}`, en: `${user.firstName} sent a request: ${input.title}`,
  } }, user.id);
  return { id };
}

export async function addComment(requestId: Id, text: string): Promise<void> {
  const { user } = await authorize("requests", "create");
  const request = await getRequest(requestId);
  if (!request) throw new Error("La solicitud no existe");
  const createdAt = new Date().toISOString();
  await store.update("comments", (rows) => [...rows, { id: randomUUID(), requestId, authorId: user.id, text, createdAt }]);
  await audit(user.id, "section_changed", "requests");
  const people = [request.authorId, ...request.comments.map((c) => c.authorId), ...(await idsWho("requests", "edit"))];
  await notify(people.filter((id) => id !== user.id), { path: `/web/requests/${requestId}`, text: {
    es: `${user.firstName} comentó en: ${request.title}`, en: `${user.firstName} commented on: ${request.title}`,
  } });
}

/** "limit": ya se aprobaron los cambios del mes y esta sería una más. */
export async function setRequestStatus(id: Id, status: RequestStatus): Promise<"limit" | void> {
  const { user } = await authorize("requests", "edit");
  const now = new Date().toISOString(), { used, limit } = await approvedThisMonth();
  let changed: ChangeRequest | undefined, blocked = false;
  await store.update("requests", (rows) => rows.map((r) => {
    if (r.id !== id || r.status === status) return r;
    const { approvedAt: _, ...rest } = r;
    blocked = isApproved(status) && !isApproved(r.status) && limit > 0 && used >= limit;
    if (blocked) return r;
    return (changed = { ...rest, status, ...(isApproved(status) && { approvedAt: approvedOn(r) ?? now }), updatedAt: now });
  }));
  if (blocked) return "limit";
  if (changed) await audit(user.id, "section_changed", "requests");
  if (!changed || changed.authorId === user.id) return;
  const text = (lang: HubLang) => hubStrings[lang].requests.status[status];
  await notify([changed.authorId], { path: `/web/requests/${id}`, text: { es: `Tu solicitud ahora está en “${text("es")}”: ${changed.title}`, en: `Your request is now “${text("en")}”: ${changed.title}` } });
}

export async function getAttachment(id: Id): Promise<{ info: Attachment; data: Buffer } | null> {
  const viewer = await authorize("requests", "view");
  const info = onlyMine(viewer, await store.read("requests")).flatMap((r) => r.attachments).find((a) => a.id === id);
  return info ? { info, data: await readAttachmentFile(info.id) } : null;
}

/** Sin permiso de teléfonos, los datos de contacto no salen del servidor. */
export async function listTables() {
  const viewer = await authorize("table_reservations", "view");
  const showContact = fieldAccess(viewer, "phone") === "all";
  const rows = (await store.read("tables")).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  return {
    showContact, canEdit: can(viewer, "table_reservations", "edit"),
    tables: showContact ? rows : rows.map(({ phone: _, email: __, ...r }): TableReservation => r),
  };
}

export async function setTableStatus(id: Id, status: TableReservation["status"]): Promise<void> {
  const { user } = await authorize("table_reservations", "edit");
  await store.update("tables", (rows) => rows.map((r) => (r.id === id ? { ...r, status, updatedAt: new Date().toISOString() } : r)));
  await audit(user.id, "section_changed", "table_reservations");
}

export async function myNotifications(): Promise<Notification[]> {
  const { user } = await requireViewer();
  return (await store.read("notifications")).filter((n) => n.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 30);
}

/** Sin `id`, marca todos. Cada quien solo puede marcar los suyos. */
export async function markRead(id?: Id): Promise<void> {
  const { user } = await requireViewer();
  const readAt = new Date().toISOString();
  await store.update("notifications", (rows) => rows.map((n) => (n.userId === user.id && !n.readAt && (!id || n.id === id) ? { ...n, readAt } : n)));
}
