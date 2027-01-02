import type { ChangeRequest, Notification, RequestComment, TableReservation } from "@/lib/data/types";

/** Registros inventados para ver las pantallas con contenido. */
export const requests: ChangeRequest[] = [
  { id: "r-1", title: "Cambiar el horario de yoga en la web", description: "A partir de enero empieza a las 7:30 am.", status: "new", authorId: "u-activities", attachments: [], createdAt: "2026-12-28T15:10:00.000Z", updatedAt: "2026-12-28T15:10:00.000Z" },
  { id: "r-2", title: "Fotos nuevas de las habitaciones privadas", description: "Las tomamos esta semana. Falta elegir cuáles van.", status: "in_progress", authorId: "u-staff", attachments: [], approvedAt: "2026-12-22T16:30:00.000Z", createdAt: "2026-12-20T18:00:00.000Z", updatedAt: "2026-12-22T16:30:00.000Z" },
  { id: "r-3", title: "Agregar el enlace de TikTok", description: "Que salga en el pie de página.", status: "done", authorId: "u-admin", attachments: [], approvedAt: "2026-11-19T17:00:00.000Z", createdAt: "2026-11-18T17:00:00.000Z", updatedAt: "2026-11-20T17:00:00.000Z" },
];
export const comments: RequestComment[] = [
  { id: "c-1", requestId: "r-2", authorId: "u-admin", text: "¿Tienen una horizontal de la Suite Laguna?", createdAt: "2026-12-22T16:30:00.000Z" },
];
export const tables: TableReservation[] = [
  { id: "t-1", name: "Leo Ejemplo", phone: "+52 000 000 0001", email: "leo@example.com", date: "2027-01-08", time: "19:00", people: 4, status: "pending", notes: "Un cumpleaños", createdAt: "2026-12-28T20:00:00.000Z", updatedAt: "2026-12-28T20:00:00.000Z" },
  { id: "t-2", name: "Mar Ejemplo", email: "mar@example.com", date: "2027-01-05", time: "13:30", people: 2, status: "confirmed", createdAt: "2026-12-27T19:00:00.000Z", updatedAt: "2026-12-27T21:00:00.000Z" },
];
export const notifications: Notification[] = ["u-super", "u-admin"].map((userId) => ({
  id: `n-${userId}`, userId, path: "/web/requests/r-1", createdAt: "2026-12-28T15:10:00.000Z",
  text: { es: "Iker envió una solicitud: Cambiar el horario de yoga en la web", en: "Iker sent a request: Cambiar el horario de yoga en la web" },
}));
