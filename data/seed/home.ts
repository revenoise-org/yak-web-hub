import type { HomeData } from "@/lib/data/types";

/** Números inventados. En la fase 7 llegan de Cloudbeds. */
export const homeSample: Omit<HomeData, "events"> = {
  operation: { arrivals: 12, departures: 9, occupancy: 78 },
  income: { month: 412500, previousMonth: 386200 },
};
