import "server-only";
import { can } from "@/lib/permissions/check";
import type { Section } from "@/lib/permissions/types";
import { authorize, type Viewer } from "./index";
import { addableLists, getChoices } from "./records";
import { store } from "./store";

/** Lectura de los catálogos de la agenda. Se guardan con lib/data/records.ts. */
const allowed = (viewer: Viewer, section: Section) => ({ create: can(viewer, section, "create"), edit: can(viewer, section, "edit"), delete: can(viewer, section, "delete") });
const byStart = <T extends { startTime: string }>(rows: T[]) => rows.sort((a, b) => a.startTime.localeCompare(b.startTime));

export async function getActivities() {
  const viewer = await authorize("agenda_activities", "view");
  return { rows: byStart(await store.read("activities")), choices: await getChoices(viewer.preference.lang), addable: await addableLists(), can: allowed(viewer, "agenda_activities") };
}
export async function getEvents() {
  const viewer = await authorize("agenda_events", "view");
  const [events, catalog, choices] = await Promise.all([store.read("events"), store.read("catalog"), getChoices(viewer.preference.lang)]);
  return { events: events.sort((a, b) => (a.date ?? "0").localeCompare(b.date ?? "0")), catalog, choices, addable: await addableLists(), can: allowed(viewer, "agenda_events") };
}
export async function getPromos() {
  const viewer = await authorize("agenda_promos", "view");
  return { rows: byStart(await store.read("promos")), showPromos: (await store.read("agendaSettings"))[0].showPromos, can: allowed(viewer, "agenda_promos") };
}
