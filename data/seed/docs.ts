import { seedText } from "./web/pages";
import type { BrandFile, ListItem, ManualPromotion, Meeting, UsefulLink, WallComment, WallPost } from "@/lib/data/types";

/** Ejemplos inventados, salvo los enlaces públicos de Yak. */
export const lists: ListItem[] = [
  { id: "lc-brand", list: "link_category", name: { es: "Marca", en: "Brand" }, tone: "arena" },
  { id: "lc-web", list: "link_category", name: { es: "Web", en: "Website" }, tone: "laguna" },
  { id: "lc-ops", list: "link_category", name: { es: "Operación", en: "Operations" }, tone: "neutral" },
  { id: "cs-active", list: "contact_status", name: { es: "Activo", en: "Active" }, tone: "strong" },
  { id: "cs-pending", list: "contact_status", name: { es: "Pendiente", en: "Pending" }, tone: "arena" },
  { id: "cs-inactive", list: "contact_status", name: { es: "Inactivo", en: "Inactive" }, tone: "outline" },
];
export const promotions: ManualPromotion[] = [
  { id: "mp-direct", name: "Listón: reserva directa", discount: 0, minNights: 1, validFrom: "2026-01-01", validTo: "2027-12-31", active: true, ribbon: true, webText: seedText("home.direct.title") },
  { id: "mp-1", name: "Semana de estudiantes", discount: 12, minNights: 2, validFrom: "2027-02-01", validTo: "2027-02-28", code: "ESTUDIA", active: true, internalNotes: "Pedir credencial al llegar." },
];
export const links: UsefulLink[] = [
  { id: "l-brandbook", categoryId: "lc-brand", title: "Brandbook oficial", url: "https://yak-web-hub.vercel.app/brandbook", tags: ["logo", "diseño"] },
  { id: "l-web", categoryId: "lc-web", title: "Web actual de Yak", url: "https://yakbacalar.com", tags: ["reservas"] },
  { id: "l-cloudbeds", categoryId: "lc-ops", title: "Cloudbeds", url: "https://hotels.cloudbeds.com", tags: ["reservas", "recepción"] },
  { id: "l-metricool", categoryId: "lc-ops", title: "Metricool", url: "https://app.metricool.com", tags: ["redes"] },
];
export const meetings: Meeting[] = [
  { id: "m-1", title: "Plan de fin de año", date: "2026-12-22", startTime: "11:00", attendeeIds: ["u-super", "u-admin", "u-activities"], topics: ["Fiesta de Año Nuevo", "Seguridad"], notes: "Se revisó el horario y la lista de invitados.", agreements: ["Iker confirma el talento", "Bruno contrata seguridad extra"] },
  { id: "m-2", title: "Arranque de enero", date: "2027-01-05", startTime: "10:00", attendeeIds: ["u-super", "u-admin", "u-staff"], topics: ["Horario nuevo de yoga"], notes: "", agreements: [] },
];
export const wallPosts: WallPost[] = [
  { id: "p-1", authorId: "u-activities", text: "El miércoles hay Party Night. Ayuden a correr la voz en recepción.", createdAt: "2026-12-28T16:00:00.000Z" },
  { id: "p-2", authorId: "u-super", text: "Bienvenidos al muro de Yak. Aquí escribimos los dos equipos.", createdAt: "2026-12-27T17:00:00.000Z" },
];
export const wallComments: WallComment[] = [{ id: "wc-1", postId: "p-1", authorId: "u-staff", text: "Listo, ya está en el pizarrón.", createdAt: "2026-12-28T17:20:00.000Z" }];
export const brandFiles: BrandFile[] = [];
