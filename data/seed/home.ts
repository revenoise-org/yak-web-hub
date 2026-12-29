import type { HomeData } from "@/lib/data/types";

/** Números inventados. En la fase 7 llegan de Cloudbeds y en la 4, de la agenda. */
export const homeSample: HomeData = {
  operation: { arrivals: 12, departures: 9, occupancy: 78 },
  income: { month: 412500, previousMonth: 386200 },
  events: [
    { id: "e1", name: { es: "Yoga en el muelle", en: "Yoga on the dock" }, daysFromToday: 0, startTime: "08:00", kind: "activity" },
    { id: "e2", name: { es: "Karaoke", en: "Karaoke" }, daysFromToday: 0, startTime: "21:00", kind: "night" },
    { id: "e3", name: { es: "Clase de baile", en: "Dance class" }, daysFromToday: 1, startTime: "18:00", kind: "activity" },
    { id: "e4", name: { es: "Talent Night", en: "Talent Night" }, daysFromToday: 2, startTime: "20:30", kind: "night" },
  ],
};
