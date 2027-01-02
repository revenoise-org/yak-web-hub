import "server-only";
import { inScope, talentOf } from "@/lib/agenda/week";
import { access, can } from "@/lib/permissions/check";
import type { Section } from "@/lib/permissions/types";
import { authorize, type Viewer } from "./index";
import { addableLists, getChoices, listContacts } from "./records";
import { store, systemStore } from "./store";
import type { Id } from "./types";

/** Lectura de los catálogos de la agenda. Se guardan con lib/data/records.ts. */
const allowed = (viewer: Viewer, section: Section) => ({ create: can(viewer, section, "create"), edit: can(viewer, section, "edit"), delete: can(viewer, section, "delete") });
const byStart = <T extends { startTime: string }>(rows: T[]) => rows.sort((a, b) => a.startTime.localeCompare(b.startTime));

export async function getActivities() {
  const viewer = await authorize("agenda_activities", "view");
  return { rows: byStart(await store.read("activities")), choices: await getChoices(viewer.preference.lang), addable: await addableLists(), can: allowed(viewer, "agenda_activities") };
}
export interface TalentCard { id: Id; stageName: string; name: string; country?: string; instagram?: string; mixesUrl?: string; notes?: string; /** Días en que ya vino o viene, en orden. */ dates: string[] }
/** Talento con sus fechas. Solo para quien puede ver contactos, y nunca trae teléfono, correo ni datos bancarios. */
async function talentCards(viewer: Viewer): Promise<TalentCard[] | null> {
  if (!["all", "talent"].includes(access(viewer, "contacts", "view"))) return null;
  const [categories, contacts, talents, events, activities, slots] = await Promise.all([store.read("categories"), store.read("contacts"), store.read("talents"), systemStore.read("events"), systemStore.read("activities"), systemStore.read("slots")]);
  const kinds = new Set(categories.filter((c) => c.kind === "talent").map((c) => c.id));
  const dates = new Map<Id, Set<string>>();
  const add = (date?: string, ...ids: (Id | undefined)[]) => { if (date) for (const id of ids) if (id) dates.set(id, (dates.get(id) ?? new Set()).add(date)); };
  for (const e of events) add(e.date, e.talentId, e.warmUpId);
  for (const s of slots) {
    if (s.status === "cancelled") continue;
    const event = s.kind === "night" ? events.find((e) => e.id === s.catalogId) : undefined;
    add(s.date, talentOf(s.talent, (event ?? activities.find((a) => a.id === s.catalogId))?.talentId), event?.warmUpId);
  }
  return contacts.filter((c) => kinds.has(c.categoryId)).map((c) => {
    const p = talents.find((x) => x.contactId === c.id), name = `${c.firstName} ${c.lastName ?? ""}`.trim();
    return { id: c.id, stageName: p?.stageName || name, name, country: p?.country, instagram: p?.instagram, mixesUrl: p?.mixesUrl, notes: c.notes, dates: [...(dates.get(c.id) ?? [])].sort() };
  }).sort((a, b) => a.stageName.localeCompare(b.stageName));
}
/** Las fichas de talento, con sus fechas. Lo que cada quien puede ver y cambiar lo decide listContacts. */
export async function getTalent() {
  const viewer = await authorize("contacts", "view"), [list, cards] = await Promise.all([listContacts("talent"), talentCards(viewer)]);
  const dates = new Map((cards ?? []).map((c) => [c.id, c.dates]));
  return { ...list, contacts: list.contacts.map((c) => ({ ...c, dates: dates.get(c.contact.id) ?? [] })) };
}
export async function getEvents() {
  const viewer = await authorize("agenda_events", "view");
  const [events, catalog, choices] = await Promise.all([store.read("events"), store.read("catalog"), getChoices(viewer.preference.lang)]);
  return { talents: await talentCards(viewer), events: events.sort((a, b) => (a.date ?? "0").localeCompare(b.date ?? "0")), catalog, choices, addable: await addableLists(), can: allowed(viewer, "agenda_events"), canWeek: inScope("night", access(viewer, "agenda_week", "create")) };
}
export async function getPromos() {
  const viewer = await authorize("agenda_promos", "view");
  return { rows: byStart(await store.read("promos")), showPromos: (await store.read("agendaSettings"))[0].showPromos, can: allowed(viewer, "agenda_promos") };
}
