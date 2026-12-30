import type { BrandFile, Meeting, UsefulLink, WallComment, WallPost } from "@/lib/data/types";

/** Ejemplos inventados, salvo los enlaces públicos de Yak. */
export const links: UsefulLink[] = [
  { id: "l-brandbook", category: "Marca", title: "Brandbook oficial", url: "https://brandbookyak.netlify.app/" },
  { id: "l-web", category: "Web", title: "Web actual de Yak", url: "https://yakbacalar.com" },
  { id: "l-cloudbeds", category: "Operación", title: "Cloudbeds", url: "https://hotels.cloudbeds.com" },
  { id: "l-metricool", category: "Operación", title: "Metricool", url: "https://app.metricool.com" },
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
