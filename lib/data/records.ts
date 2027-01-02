import "server-only";
import { randomUUID } from "node:crypto";
import { BULK_FIELDS, forms, isFormId, readForm, type FieldDef, type FormId, type FormValues, type OptionKey, type Options } from "@/lib/hub/forms";
import { LISTS, listOf, SIMPLE_LISTS, TONES } from "@/lib/hub/lists";
import { calendar } from "@/lib/integrations";
import { access, can, canSeeField, fieldAccess } from "@/lib/permissions/check";
import type { Action, PermissionHolder, Section } from "@/lib/permissions/types";
import { audit } from "./audit";
import { seal, unseal } from "./crypto";
import { authorize, requireViewer, type Viewer } from "./index";
import { notify } from "./notifications";
import { peopleFor } from "./people";
import { store, systemStore } from "./store";
import type { BankDetails, Contact, Id, Meeting, TalentProfile } from "./types";
import { readRecords, refreshWeb } from "./web";

/** Alta, cambio y baja de catálogos, contactos y links con una sola puerta. */
export type SaveResult = { ok: true; id?: Id } | { ok: false; errors?: string[]; reason?: "gone" | "in_use" };

const places: Partial<Record<FormId, { collection: "activities" | "events" | "catalog" | "promos" | "contacts" | "categories" | "links" | "messages" | "meetings" | "lists" | "promotions"; section: Section; web?: true }>> = {
  activity: { collection: "activities", section: "agenda_activities", web: true },
  event: { collection: "events", section: "agenda_events", web: true },
  genre: { collection: "catalog", section: "agenda_events", web: true }, event_type: { collection: "catalog", section: "agenda_events", web: true },
  theme: { collection: "catalog", section: "agenda_events", web: true }, dresscode: { collection: "catalog", section: "agenda_events", web: true },
  promo: { collection: "promos", section: "agenda_promos", web: true },
  contact: { collection: "contacts", section: "contacts", web: true }, category: { collection: "categories", section: "contacts" },
  link: { collection: "links", section: "links" }, message: { collection: "messages", section: "links" }, minute: { collection: "meetings", section: "minutes" },
  link_category: { collection: "lists", section: "links" }, contact_status: { collection: "lists", section: "contacts" }, promotion: { collection: "promotions", section: "operations", web: true },
};
type Row = { id: Id };
// Cada colección tiene su tipo; aquí solo se usa el id y los campos que ya revisó readForm.
const update = (collection: string, change: (rows: Row[]) => Row[]) => store.update(collection as "activities", change as never);

export interface Choice { value: string; label: string }
/** Opciones de cada lista, con nombres seguros de mostrar. */
export async function getChoices(lang: "es" | "en"): Promise<Record<Exclude<OptionKey, "colors" | "kinds" | "people" | "tones" | "calendar">, Choice[]>> {
  const [lists, links, catalog, contacts, talents, categories, pages] = await Promise.all([systemStore.read("lists"), systemStore.read("links"), systemStore.read("catalog"), systemStore.read("contacts"), systemStore.read("talents"), systemStore.read("categories"), readRecords()]);
  const of = (kind: string) => catalog.filter((c) => c.kind === kind).map((c) => ({ value: c.id, label: c.name })).sort((a, b) => a.label.localeCompare(b.label));
  const talentIds = new Set(categories.filter((c) => c.kind === "talent").map((c) => c.id));
  const items = pages.find((p) => p.slug === "activities")!.published.blocks.flatMap((b) => b.items ?? []);
  const simple = (list: string) => lists.filter((x) => x.list === list).map((x) => ({ value: x.id, label: x.name[lang] }));
  return {
    linkCategories: simple("link_category"), contactStatuses: simple("contact_status"),
    tags: [...new Set(links.flatMap((l) => l.tags ?? []))].sort((a, b) => a.localeCompare(b)).map((x) => ({ value: x, label: x })),
    talents: contacts.filter((c) => talentIds.has(c.categoryId)).map((c) => ({ value: c.id, label: talents.find((t) => t.contactId === c.id)?.stageName || c.firstName })),
    categories: categories.map((c) => ({ value: c.id, label: c.name[lang] })),
    types: of("event_type"), genres: of("genre"), themes: of("theme"), dresscodes: of("dresscode"),
    webItems: items.map((i) => ({ value: i.id, label: i.texts.name?.values[lang] ?? i.id })),
  };
}
export const allowedOptions = async (): Promise<Options> => ({
  ...Object.fromEntries(Object.entries(await getChoices("es")).map(([k, v]) => [k, v.map((c) => c.value)])),
  colors: ["laguna", "arena", "atardecer", "agua", "noche"], kinds: ["supplier", "team", "talent", "other"], tones: [...TONES],
});

/** Las listas las cambia quien puede en su sección o quien administra listas en Settings. */
const mayChange = (viewer: Viewer, form: FormId, section: Section, action: Action) => access(viewer, section, action) === "all" || (!!listOf(form) && access(viewer, "lists", action) === "all");
async function gate(form: FormId, section: Section, action: Action): Promise<Viewer> {
  if (listOf(form)) {
    const viewer = await requireViewer();
    if (!mayChange(viewer, form, section, action)) throw new Error(`Sin permiso: ${section}/${action}`);
    return viewer;
  }
  return authorize(section, action);
}

/** Listas donde esta persona puede agregar opciones desde el menú. */
export async function addableLists(): Promise<OptionKey[]> {
  const viewer = await requireViewer();
  return [...LISTS.filter((l) => mayChange(viewer, l.form, l.section, "create")).map((l) => l.key), ...(access(viewer, "contacts", "create") === "all" ? ["talents" as const] : [])];
}
/** El "+" de cada menú. Si ya existe una con ese nombre, la entrega sin repetirla. */
export async function addOption(key: string, text: string): Promise<{ ok: true; value: Id; label: string } | { ok: false }> {
  const viewer = await requireViewer(), name = text.trim().replace(/\s+/g, " ").slice(0, 60);
  if (!(await addableLists()).includes(key as OptionKey)) throw new Error("Sin permiso para agregar opciones");
  if (!name) return { ok: false };
  const lang = viewer.preference.lang;
  const same = (await getChoices(lang))[key as "types"].find((c) => c.label.toLowerCase() === name.toLowerCase());
  if (same) return { ok: true, ...same };
  const list = LISTS.find((l) => l.key === key);
  const talentCategory = list ? undefined : (await store.read("categories")).find((c) => c.kind === "talent")?.id;
  const both = { nameEs: name, nameEn: name };
  const r = list ? await saveRecord(list.form, null, list.form === "category" ? { ...both, kind: "other" } : (SIMPLE_LISTS as readonly string[]).includes(list.form) ? { ...both, tone: "neutral" } : { name }) : await saveRecord("contact", null, { categoryId: talentCategory, firstName: name, stageName: name });
  return r.ok && r.id ? { ok: true, value: r.id, label: name } : { ok: false };
}

/** Todas las listas, para Settings → Listas. */
export async function getLists() {
  const viewer = await authorize("lists", "view");
  const [lists, categories, catalog, links, contacts, events] = await Promise.all([store.read("lists"), store.read("categories"), store.read("catalog"), systemStore.read("links"), systemStore.read("contacts"), systemStore.read("events")]);
  const uses = (id: Id) => links.filter((l) => l.categoryId === id).length + contacts.filter((c) => c.categoryId === id || c.statusId === id).length + events.filter((e) => [e.typeId, e.genreId, e.themeId, e.dresscodeId].includes(id)).length;
  return { lists, categories, catalog, uses: Object.fromEntries([...lists, ...categories, ...catalog].map((x) => [x.id, uses(x.id)])), can: { create: can(viewer, "lists", "create"), edit: can(viewer, "lists", "edit"), delete: can(viewer, "lists", "delete") } };
}

export async function saveRecord(form: string, id: Id | null, input: unknown): Promise<SaveResult> {
  const place = isFormId(form) ? places[form] : undefined;
  if (!place || !isFormId(form)) throw new Error("Formulario desconocido");
  const viewer = await gate(form, place.section, id ? "edit" : "create");
  if (form === "contact") return saveContact(viewer, id, input);
  if (form === "minute") return saveMinute(viewer, id, input);
  if (!mayChange(viewer, form, place.section, id ? "edit" : "create")) throw new Error("Sin permiso");
  const { data, errors } = readForm(forms[form], input, await allowedOptions());
  if (form === "promotion" && !errors.length && data.validTo! < data.validFrom!) errors.push("validTo");
  if (errors.length) return { ok: false, errors };
  const name = { es: data.nameEs, en: data.nameEn };
  const record: Record<string, unknown> = place.collection === "catalog" ? { ...data, kind: form } : form === "category" ? { kind: data.kind, name } : place.collection === "lists" ? { list: form, name, tone: data.tone } : data;
  const newId = randomUUID();
  let found = !id;
  await update(place.collection, (rows) => {
    if (!id) return [...rows, { ...record, id: newId }];
    return rows.map((r) => (r.id === id ? ((found = true), { ...record, id }) : r));
  });
  if (!found) return { ok: false, reason: "gone" };
  await audit(viewer.user.id, id ? "record_changed" : "record_created", nameOf(record));
  if (place.web) refreshWeb();
  return { ok: true, id: id ?? newId };
}

/** Lo que se puede cambiar celda por celda en su tabla. */
const SHEETS: readonly string[] = ["activity", "event", "promo", "genre", "event_type", "theme", "dresscode"];
/** Cambia un solo dato y deja lo demás como está, aunque otra persona lo haya cambiado hace un momento. */
export async function saveField(form: string, id: Id, key: string, value: unknown): Promise<SaveResult> {
  const place = isFormId(form) && SHEETS.includes(form) ? places[form] : undefined;
  if (!place || !isFormId(form)) throw new Error("Formulario desconocido");
  const viewer = await gate(form, place.section, "edit");
  const def = forms[form].find((d) => d.key === key);
  if (!def) throw new Error("Dato desconocido");
  const { data, errors } = readForm([def], { [key]: value }, await allowedOptions());
  if (errors.length) return { ok: false, errors };
  let changed: Record<string, unknown> | undefined;
  await update(place.collection, (rows) => rows.map((r) => (r.id === id ? ((changed = { ...r, [key]: data[key] }), changed as Row) : r)));
  if (!changed) return { ok: false, reason: "gone" };
  await audit(viewer.user.id, "record_changed", nameOf(changed));
  if (place.web) refreshWeb();
  return { ok: true, id };
}

/** Nombre corto para el registro de cambios. */
function nameOf(r: Record<string, unknown>): string {
  const n = r.name as string | { values?: Record<string, string>; es?: string } | undefined;
  return String(r.title ?? r.firstName ?? (typeof n === "string" ? n : n?.values?.es ?? n?.values?.en ?? n?.es) ?? "");
}

/** Cambia el mismo dato en varios registros. Los que esta persona no puede cambiar se quedan igual. */
export async function changeRecords(form: string, ids: Id[], key: string, value: unknown): Promise<{ ok: true; changed: number } | { ok: false }> {
  const place = isFormId(form) && BULK_FIELDS[form]?.includes(key) ? places[form] : undefined;
  if (!place || !isFormId(form)) throw new Error("Dato desconocido");
  const viewer = await gate(form, place.section, "edit");
  if (form !== "contact" && !mayChange(viewer, form, place.section, "edit")) throw new Error("Sin permiso");
  const { data, errors } = readForm((forms[form] as FieldDef[]).filter((d) => d.key === key), { [key]: value }, await allowedOptions());
  if (errors.length) return { ok: false };
  const mine = new Set(form === "contact" ? await visibleContacts(viewer, ids, "edit") : ids), names: string[] = [];
  await update(place.collection, (rows) => { names.length = 0; return rows.map((r) => (mine.has(r.id) ? (names.push(nameOf(r as unknown as Record<string, unknown>)), { ...r, [key]: data[key] } as Row) : r)); });
  if (names.length) await audit(viewer.user.id, "record_changed", names.join(", "));
  if (place.web) refreshWeb();
  return { ok: true, changed: names.length };
}

/** De estos, cuáles usa algo más. No se borran: se perderían la semana o los resultados. */
async function inUse(form: FormId, ids: Id[]): Promise<Set<Id>> {
  if (form === "promotion" || form === "link" || form === "message" || form === "promo" || form === "minute") return new Set();
  const [slots, events, activities, contacts, links] = await Promise.all([systemStore.read("slots"), systemStore.read("events"), systemStore.read("activities"), systemStore.read("contacts"), systemStore.read("links")]);
  const used = new Set<Id | undefined>(
    form === "link_category" ? links.map((l) => l.categoryId)
      : form === "contact_status" ? contacts.map((c) => c.statusId)
        : form === "activity" || form === "event" ? slots.filter((s) => (s.kind === "activity") === (form === "activity")).map((s) => s.catalogId)
          : form === "category" ? contacts.map((c) => c.categoryId)
            : form === "contact" ? [...activities.map((a) => a.talentId), ...events.flatMap((e) => [e.talentId, e.warmUpId]), ...slots.map((s) => (s.talent.mode === "set" ? s.talent.contactId : undefined))]
              : events.flatMap((e) => [e.typeId, e.genreId, e.themeId, e.dresscodeId]));
  return new Set(ids.filter((id) => used.has(id)));
}

/** Borra uno o varios. `kept`: los que se usan en otra parte. */
export async function deleteRecords(form: string, ids: Id[]): Promise<{ removed: Id[]; kept: Id[] }> {
  const place = isFormId(form) ? places[form] : undefined;
  if (!place || !isFormId(form)) throw new Error("Formulario desconocido");
  const viewer = await gate(form, place.section, "delete");
  let mine = [...new Set(ids)];
  if (form === "contact") mine = await visibleContacts(viewer, mine, "delete");
  else if (form === "minute") { const meetings = await store.read("meetings"); mine = mine.filter((id) => meetings.some((m) => m.id === id && m.attendeeIds.includes(viewer.user.id))); }
  else if (!mayChange(viewer, form, place.section, "delete")) throw new Error("Sin permiso");
  const used = await inUse(form, mine), kept = mine.filter((id) => used.has(id)), go = new Set(mine.filter((id) => !used.has(id))), gone: Record<string, unknown>[] = [];
  if (!go.size) return { removed: [], kept };
  await update(place.collection, (rows) => { gone.length = 0; return rows.filter((r) => !go.has(r.id) || (gone.push(r as unknown as Record<string, unknown>), false)); });
  // Las minutas son privadas: su título no va al registro.
  if (gone.length) await audit(viewer.user.id, form === "minute" ? "minute_deleted" : "record_deleted", form === "minute" ? "" : gone.map(nameOf).join(", "));
  if (form === "contact") {
    await store.update("talents", (rows) => rows.filter((r) => !go.has(r.contactId)));
    await store.update("bank", (rows) => rows.filter((r) => !go.has(r.contactId)));
  }
  if (place.web) refreshWeb();
  return { removed: gone.map((g) => g.id as Id), kept };
}
export async function deleteRecord(form: string, id: Id): Promise<SaveResult> {
  const { removed, kept } = await deleteRecords(form, [id]);
  return kept.length ? { ok: false, reason: "in_use" } : removed.length ? { ok: true } : { ok: false, reason: "gone" };
}

// Minutas

/** Solo la cambian sus asistentes, y quien guarda siempre lo es. */
async function saveMinute({ user }: Viewer, id: Id | null, input: unknown): Promise<SaveResult> {
  const before = id ? (await store.read("meetings")).find((m) => m.id === id && m.attendeeIds.includes(user.id)) : undefined;
  if (id && !before) return { ok: false, reason: "gone" };
  // Quien ya estaba puede seguir en la lista aunque haya cambiado de nivel.
  const people = [...(await peopleFor("minutes")).map((p) => p.value), ...(before?.attendeeIds ?? [])];
  const { data, errors } = readForm(forms.minute, input, { people, calendar: [...(await calendar.events(user.id)).map((e) => e.id), ...(before?.calendarEventId ? [before.calendarEventId] : [])] });
  if (errors.length) return { ok: false, errors };
  const v = data as unknown as Omit<Meeting, "id">;
  const meeting: Meeting = { ...before, id: id ?? randomUUID(), ...v, notes: v.notes ?? "", attendeeIds: [...new Set([...v.attendeeIds, user.id])] };
  await store.update("meetings", (rows) => (id ? rows.map((m) => (m.id === id ? meeting : m)) : [...rows, meeting]));
  await notify(meeting.attendeeIds.filter((a) => a !== user.id && !before?.attendeeIds.includes(a)), { path: `/docs/minutes/${meeting.id}`, text: { es: `${user.firstName} te agregó a una minuta: ${meeting.title}`, en: `${user.firstName} added you to minutes: ${meeting.title}` } });
  await audit(user.id, "minute_saved", "");
  return { ok: true, id: meeting.id };
}

// Contactos

const canSeeBank = (who: PermissionHolder) => canSeeField(who, "account") || canSeeField(who, "clabe");
const seesPhone = (who: PermissionHolder, isTalent: boolean) => { const a = fieldAccess(who, "phone"); return a === "all" || (a === "talent" && isTalent); };

/** Campos que esta persona no puede ver ni cambiar. */
function hiddenFields(who: PermissionHolder, isTalent: boolean): string[] {
  return [
    ...(seesPhone(who, isTalent) ? [] : ["phone"]), ...(canSeeBank(who) ? [] : ["bank"]),
    ...(canSeeField(who, "account") ? [] : ["account"]), ...(canSeeField(who, "clabe") ? [] : ["clabe"]),
  ];
}

async function visibleContact(viewer: Viewer, id: Id, action: "view" | "edit" | "delete") {
  const [contacts, categories] = await Promise.all([store.read("contacts"), store.read("categories")]);
  const contact = contacts.find((c) => c.id === id);
  const isTalent = categories.find((c) => c.id === contact?.categoryId)?.kind === "talent";
  const scope = access(viewer, "contacts", action);
  return contact && (scope === "all" || (scope === "talent" && isTalent)) ? { contact, isTalent } : null;
}

async function visibleContacts(viewer: Viewer, ids: Id[], action: "edit" | "delete"): Promise<Id[]> {
  const scope = access(viewer, "contacts", action), [contacts, categories] = await Promise.all([store.read("contacts"), store.read("categories")]);
  const talents = new Set(categories.filter((c) => c.kind === "talent").map((c) => c.id));
  return contacts.filter((c) => ids.includes(c.id) && (scope === "all" || (scope === "talent" && talents.has(c.categoryId)))).map((c) => c.id);
}

/** `team`: los contactos de Documentación, sin el talento. `talent`: solo el talento, que vive en la Agenda. */
export async function listContacts(group: "team" | "talent") {
  const viewer = await authorize("contacts", "view");
  const scope = access(viewer, "contacts", "view");
  const [lists, contacts, all, talents, bank] = await Promise.all([store.read("lists"), store.read("contacts"), store.read("categories"), store.read("talents"), store.read("bank")]);
  const categories = all.filter((c) => (group === "talent" ? c.kind === "talent" : c.kind !== "talent" && scope === "all"));
  const showBank = canSeeBank(viewer);
  return {
    addable: await addableLists(), categories, statuses: lists.filter((x) => x.list === "contact_status"),
    contacts: contacts.flatMap((c) => {
      const category = categories.find((x) => x.id === c.categoryId);
      if (!category) return [];
      const isTalent = category.kind === "talent", hide = hiddenFields(viewer, isTalent);
      const { phone, ...rest } = c;
      return [{
        contact: { ...rest, ...(!hide.includes("phone") && phone && { phone }) }, category, hide, talent: isTalent ? talents.find((t) => t.contactId === c.id) : undefined,
        // El listado solo dice si hay datos; los datos se piden al abrir la ficha.
        hasBank: showBank && bank.some((b) => b.contactId === c.id && (b.account || b.clabe)),
      }];
    }).sort((a, b) => (a.talent?.stageName || a.contact.firstName).localeCompare(b.talent?.stageName || b.contact.firstName)),
    hideForNew: hiddenFields(viewer, group === "talent").filter((f) => f !== "phone" || fieldAccess(viewer, "phone") === "none"),
    can: { create: access(viewer, "contacts", "create") === "all", edit: access(viewer, "contacts", "edit") !== "none", delete: access(viewer, "contacts", "delete") !== "none", lists: can(viewer, "lists", "view") },
  };
}

export async function getBank(id: Id): Promise<FormValues> {
  const viewer = await authorize("contacts", "view");
  if (!canSeeBank(viewer) || !(await visibleContact(viewer, id, "view"))) throw new Error("Sin permiso");
  const b = (await store.read("bank")).find((x) => x.contactId === id);
  return { bank: b?.bank, ...(canSeeField(viewer, "account") && { account: await unseal(`${id}:account`, b?.account) }), ...(canSeeField(viewer, "clabe") && { clabe: await unseal(`${id}:clabe`, b?.clabe) }) };
}

async function saveContact(viewer: Viewer, id: Id | null, input: unknown): Promise<SaveResult> {
  const action = id ? "edit" : "create", scope = access(viewer, "contacts", action);
  const old = id ? await visibleContact(viewer, id, "edit") : null;
  if (id && !old) return { ok: false, reason: "gone" };
  const categories = await store.read("categories");
  const kindOf = (categoryId: unknown) => categories.find((c) => c.id === categoryId)?.kind;
  const options = { contactStatuses: (await store.read("lists")).filter((x) => x.list === "contact_status").map((x) => x.id), categories: categories.filter((c) => scope === "all" || c.kind === "talent").map((c) => c.id) };
  const isTalent = kindOf((input as { categoryId?: unknown } | null)?.categoryId) === "talent";
  // Lo que no puede ver, no se lee: se conserva lo guardado.
  const hide = new Set([...hiddenFields(viewer, isTalent), ...(old ? hiddenFields(viewer, old.isTalent) : [])]);
  const { data, errors } = readForm(forms.contact.filter((d) => !hide.has(d.key) && (isTalent || !("talentOnly" in d))), input, options);
  if (errors.length) return { ok: false, errors };
  const v = data as Record<string, string | undefined>;
  const contactId = id ?? randomUUID(), now = new Date().toISOString();
  const contact: Contact = {
    id: contactId, categoryId: v.categoryId!, statusId: v.statusId, firstName: v.firstName!, lastName: v.lastName ?? "", phone: hide.has("phone") ? old?.contact.phone : v.phone, email: v.email, notes: v.notes, createdAt: old?.contact.createdAt ?? now, updatedAt: now,
  };
  await store.update("contacts", (rows) => (id ? rows.map((r) => (r.id === id ? contact : r)) : [...rows, contact]));
  if (isTalent) {
    const profile: TalentProfile = { contactId, stageName: v.stageName ?? "", country: v.country, instagram: v.instagram, mixesUrl: v.mixesUrl };
    await store.update("talents", (rows) => [...rows.filter((r) => r.contactId !== contactId), profile]);
  }
  const account = await seal(`${contactId}:account`, v.account), clabe = await seal(`${contactId}:clabe`, v.clabe);
  if (canSeeBank(viewer)) await store.update("bank", (rows) => {
    const before = rows.find((r) => r.contactId === contactId);
    const next: BankDetails = { contactId, bank: v.bank, account: hide.has("account") ? before?.account : account, clabe: hide.has("clabe") ? before?.clabe : clabe };
    const rest = rows.filter((r) => r.contactId !== contactId);
    // Si hay algo que esta persona no ve, la ficha se queda.
    return next.bank || next.account || next.clabe || hide.has("account") || hide.has("clabe") ? [...rest, next] : rest;
  });
  await audit(viewer.user.id, id ? "record_changed" : "record_created", isTalent && v.stageName ? v.stageName : v.firstName!);
  refreshWeb();
  return { ok: true, id: contactId };
}
