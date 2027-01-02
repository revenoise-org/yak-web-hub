import "server-only";
import { isRibbonTone } from "@/lib/hub/ribbon";
import { randomUUID } from "node:crypto";
import { goalProgress, type Range, type Session } from "@/lib/agenda/results";
import { houseNow, copyWeek, daySlots, hasStarted, inScope, isMonday, MAX_REPEAT, placeSlot, repeatDates, SLOT_STATUSES, talentOf, weekDates, weekId, weekStart } from "@/lib/agenda/week";
import { forms, readForm } from "@/lib/hub/forms";
import { cardShows, webShows, withField } from "@/lib/agenda/show";
import { access, can, fieldAccess } from "@/lib/permissions/check";
import type { Action, PermissionHolder } from "@/lib/permissions/types";
import { addDays } from "@/lib/web/booking";
import { oneText } from "@/lib/web/localized";
import { audit } from "./audit";
import { authorize, requireViewer } from "./index";
import { allowedOptions, getChoices, type SaveResult } from "./records";
import { store, systemStore } from "./store";
import type { ActivityColor, AgendaSettings, HubLang, Id, Localized, NightEvent, Slot, SlotResult, SlotTalent, WeekGoal } from "./types";
import { refreshWeb } from "./web";

/** Semana, resultados y objetivos. Quien tiene alcance "night" solo recibe y cambia eventos nocturnos. */
const both = (t: Localized): Record<HubLang, string> => ({ es: oneText(t), en: oneText(t) });
/** Los ingresos de la agenda los ve quien tenga ingresos "all" o solo "agenda". */
const seesRevenue = (who: PermissionHolder) => ["all", "agenda"].includes(fieldAccess(who, "income"));

export interface SlotView extends Slot { name: Record<HubLang, string>; description: Record<HubLang, string>; details: string[]; color?: ActivityColor; talentId?: Id; talentName?: string; warmUpName?: string; started: boolean; result?: Partial<SlotResult> }

async function describe(slots: Slot[]): Promise<SlotView[]> {
  const [activities, events, catalog, contacts, talents] = await Promise.all([systemStore.read("activities"), systemStore.read("events"), systemStore.read("catalog"), systemStore.read("contacts"), systemStore.read("talents")]);
  const now = houseNow(), itemOf = (id?: Id) => catalog.find((c) => c.id === id)?.name;
  return slots.map((s) => {
    const activity = s.kind === "activity" ? activities.find((a) => a.id === s.catalogId) : undefined;
    const event = s.kind === "night" ? events.find((e) => e.id === s.catalogId) : undefined;
    const talentId = talentOf(s.talent, (activity ?? event)?.talentId);
    const nameOf = (id?: Id) => id && (talents.find((t) => t.contactId === id)?.stageName || contacts.find((c) => c.id === id)?.firstName);
    const about = (activity ?? event)?.description;
    return {
      ...s, description: about ? both(about) : { es: "", en: "" }, warmUpName: nameOf(event?.warmUpId), name: activity ? both(activity.name) : { es: event?.name ?? "", en: event?.name ?? "" }, color: activity?.color, started: hasStarted(s, now),
      details: event ? [event.typeId, event.genreId, event.themeId, event.dresscodeId].flatMap((id) => itemOf(id) ?? []).filter((d) => d !== event.name) : [],
      talentId, talentName: nameOf(talentId),
    };
  });
}

export async function getWeek(startsOn: string) {
  const viewer = await authorize("agenda_week", "view");
  const lang = viewer.preference.lang;
  const scope = access(viewer, "agenda_week", "view");
  const [weeks, all, results, settings, activities, events, choices] = await Promise.all([
    store.read("weeks"), store.read("slots"), store.read("results"), store.read("agendaSettings"), systemStore.read("activities"), systemStore.read("events"), getChoices(lang),
  ]);
  const mine = all.filter((s) => inScope(s.kind, scope));
  const showResults = can(viewer, "agenda_results", "view"), revenue = seesRevenue(viewer);
  const slots = (await describe(mine.filter((s) => s.weekId === weekId(startsOn)))).map((s) => {
    const r = showResults ? results.find((x) => x.slotId === s.id) : undefined;
    if (!r) return s;
    const { revenue: sold, ...rest } = r;
    return { ...s, result: { ...rest, ...(revenue && { revenue: sold }) } };
  });
  const edit = access(viewer, "agenda_week", "edit"), create = access(viewer, "agenda_week", "create");
  const pick = <T extends { id: Id; startTime: string; endTime: string; guestPrice: number; externalPrice: number; talentId?: Id; date?: string }>(kind: Slot["kind"], label: (x: T) => string) => (x: T) => ({
    kind, value: x.id, label: label(x), dated: !!x.date, startTime: x.startTime, endTime: x.endTime, guestPrice: x.guestPrice, externalPrice: x.externalPrice, talent: choices.talents.find((t) => t.value === x.talentId)?.label,
  });
  const active = weeks.find((w) => w.active)?.startsOn;
  return {
    slots, days: weekDates(startsOn), active, activeEnded: !!active && addDays(active, 6) < houseNow().date,
    weeks: weeks.map((w) => ({ startsOn: w.startsOn, active: w.active, count: mine.filter((s) => s.weekId === w.id).length })).filter((w) => w.count || w.active).sort((a, b) => b.startsOn.localeCompare(a.startsOn)),
    catalog: [...activities.map(pick("activity", (a) => both(a.name)[lang])), ...events.filter((e) => !e.date || weekStart(e.date) === startsOn || slots.some((s) => s.catalogId === e.id)).map(pick("night", (e) => (e.date ? `${e.name} (${e.date})` : e.name)))].filter((c) => inScope(c.kind, edit) || inScope(c.kind, create)),
    talents: choices.talents, settings: settings[0], shows: { card: cardShows(settings[0]), web: webShows(settings[0]) },
    can: { create, edit, events: can(viewer, "agenda_events", "edit"), delete: access(viewer, "agenda_week", "delete"), manage: edit === "all" && create === "all", results: showResults && can(viewer, "agenda_results", "edit"), seeResults: showResults, revenue },
  };
}
export type WeekView = Awaited<ReturnType<typeof getWeek>>;

const ensureWeeks = (starts: string[]) => store.update("weeks", (rows) => { const missing = [...new Set(starts)].filter((x) => !rows.some((w) => w.startsOn === x)); return missing.length ? [...rows, ...missing.map((startsOn) => ({ id: weekId(startsOn), startsOn, active: false }))] : rows; });
const ensureWeek = (startsOn: string) => ensureWeeks([startsOn]);

/** Revisa todo antes de guardar. `result` solo se guarda si la ficha ya empezó. */
export async function saveSlot(id: Id | null, input: unknown, result?: unknown): Promise<SaveResult | { ok: false; reason: "full" }> {
  const viewer = await authorize("agenda_week", id ? "edit" : "create");
  const scope = access(viewer, "agenda_week", id ? "edit" : "create");
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const { data, errors } = readForm(forms.slot, raw, {});
  const kind = raw.kind === "night" ? "night" : "activity";
  if (!inScope(kind, scope)) throw new Error("Sin permiso para este tipo de ficha");
  const status = SLOT_STATUSES.find((s) => s === raw.status);
  const source = (await systemStore.read(kind === "night" ? "events" : "activities")).some((x) => x.id === raw.catalogId);
  const talents = (await getChoices("es")).talents;
  const talent: SlotTalent | null = raw.talent === "inherit" || raw.talent === "none" ? { mode: raw.talent } : talents.some((t) => t.value === raw.talent) ? { mode: "set", contactId: raw.talent as Id } : null;
  if (!source) errors.unshift("catalogId");
  if (!status) errors.push("status");
  if (!talent) errors.push("talent");

  let outcome: { data: Record<string, unknown> } | undefined;
  if (result !== undefined) {
    if (!can(viewer, "agenda_results", "edit")) throw new Error("Sin permiso para resultados");
    const read = readForm(seesRevenue(viewer) ? forms.result : forms.result.filter((d) => d.key !== "revenue"), result, {});
    errors.push(...read.errors, ...["guestPax", "externalPax"].filter((k) => !read.errors.includes(k) && !Number.isInteger(read.data[k])));
    outcome = read;
  }
  if (errors.length) return { ok: false, errors };

  const values = data as unknown as Pick<Slot, "date" | "startTime" | "endTime" | "guestPrice" | "externalPrice" | "internalNotes">;
  const startsOn = weekStart(values.date), now = new Date().toISOString(), slotId = id ?? randomUUID();
  let problem: "gone" | "full" | null = null;
  // La semana va primero: en la base, cada ficha pertenece a una que ya existe.
  await ensureWeek(startsOn);
  await store.update("slots", (rows) => {
    problem = null;
    const old = rows.find((s) => s.id === id);
    if (id && (!old || !inScope(old.kind, scope))) { problem = "gone"; return rows; }
    const next = placeSlot(rows, { ...values, id: slotId, weekId: weekId(startsOn), order: old?.order ?? 0, kind, catalogId: raw.catalogId as Id, status: status!, talent: talent!, createdAt: old?.createdAt ?? now, updatedAt: now });
    if (!next) problem = "full";
    return next ?? rows;
  });
  if (problem) return { ok: false, reason: problem };
  await audit(viewer.user.id, id ? "section_changed" : "section_created", "agenda_week");
  if (outcome && hasStarted(values, houseNow())) await store.update("results", (rows) => {
    const before = rows.find((r) => r.slotId === slotId);
    const { guestPax, externalPax, revenue, evidenceUrl } = outcome.data as unknown as SlotResult;
    return [...rows.filter((r) => r.slotId !== slotId), { slotId, guestPax, externalPax, ...((revenue ?? before?.revenue) !== undefined && { revenue: revenue ?? before?.revenue }), ...(evidenceUrl && { evidenceUrl }) }];
  });
  refreshWeb();
  return { ok: true };
}

export type RepeatResult = { ok: true; created: number; existing: number; /** Fichas agregadas a la semana. */ placed: number; /** Noches que ya tenían el máximo de eventos. */ full: string[] } | { ok: false; errors: string[] };
/** Crea el mismo evento en varias fechas, uno por noche, y si se pide lo agrega a cada semana. Repetirlo no lo duplica. */
export async function repeatEvent(input: unknown, repeat: unknown): Promise<RepeatResult> {
  const viewer = await authorize("agenda_events", "create");
  const raw = (typeof repeat === "object" && repeat !== null ? repeat : {}) as Record<string, unknown>;
  const inWeek = raw.inWeek === true;
  if (inWeek && !inScope("night", access(viewer, "agenda_week", "create"))) throw new Error("Sin permiso para la semana");
  const { data, errors } = readForm(forms.event.filter((d) => d.key !== "date"), input, await allowedOptions());
  const dates = repeatDates(Array.isArray(raw.days) ? raw.days.map(Number) : [], String(raw.from), String(raw.to));
  if (!dates.length || dates.length > MAX_REPEAT) errors.push("repeat");
  if (errors.length) return { ok: false, errors };
  const values = data as unknown as Omit<NightEvent, "id" | "date">, ids = new Map(dates.map((date) => [date, randomUUID() as Id]));
  const same = (e: NightEvent) => e.name.toLowerCase() === values.name.toLowerCase();
  let created = 0;
  const events = await store.update("events", (rows) => {
    const taken = new Set(rows.filter(same).map((e) => e.date)), fresh = dates.filter((d) => !taken.has(d));
    created = fresh.length;
    return fresh.length ? [...rows, ...fresh.map((date) => ({ ...values, date, id: ids.get(date)! }))] : rows;
  });
  let placed = 0, full: string[] = [];
  if (inWeek) {
    const now = new Date().toISOString(), named = new Set(events.filter(same).map((e) => e.id));
    await ensureWeeks(dates.map(weekStart));
    await store.update("slots", (rows) => {
      placed = 0; full = [];
      return dates.reduce((all, date) => {
        // Esa noche ya lo tiene, aunque venga del evento sin fecha.
        if (all.some((s) => s.kind === "night" && s.date === date && named.has(s.catalogId))) return all;
        const event = events.find((e) => same(e) && e.date === date)!;
        const next = placeSlot(all, { id: randomUUID(), weekId: weekId(weekStart(date)), date, order: 0, kind: "night", catalogId: event.id, startTime: event.startTime, endTime: event.endTime, guestPrice: event.guestPrice, externalPrice: event.externalPrice, status: "scheduled", talent: { mode: "inherit" }, createdAt: now, updatedAt: now });
        if (next) placed++; else full.push(date);
        return next ?? all;
      }, rows);
    });
  }
  if (created) await audit(viewer.user.id, "record_created", `${values.name} (${created})`);
  if (placed) await audit(viewer.user.id, "section_created", "agenda_week");
  refreshWeb();
  return { ok: true, created, existing: dates.length - created, placed, full };
}

/** De estas fichas, las que esta persona puede cambiar o borrar. */
const slotsFor = async (ids: Id[], action: Action) => {
  const viewer = await authorize("agenda_week", action), scope = access(viewer, "agenda_week", action);
  return { userId: viewer.user.id, mine: new Set((await store.read("slots")).filter((s) => ids.includes(s.id) && inScope(s.kind, scope)).map((s) => s.id)) };
};

/** Borra una o varias fichas, con sus resultados. Regresa cuántas. */
export async function deleteSlots(ids: Id[]): Promise<number> {
  const { userId, mine } = await slotsFor(ids, "delete");
  if (!mine.size) return 0;
  await store.update("slots", (rows) => rows.filter((s) => !mine.has(s.id)));
  await store.update("results", (rows) => rows.filter((r) => !mine.has(r.slotId)));
  await audit(userId, "section_deleted", "agenda_week");
  refreshWeb();
  return mine.size;
}
export const deleteSlot = async (id: Id): Promise<SaveResult> => ((await deleteSlots([id])) ? { ok: true } : { ok: false, reason: "gone" });

/** Cambia el estatus de varias fichas. */
export async function setSlotsStatus(ids: Id[], value: string): Promise<number> {
  const status = SLOT_STATUSES.find((s) => s === value);
  if (!status) throw new Error("Estatus desconocido");
  const { userId, mine } = await slotsFor(ids, "edit"), updatedAt = new Date().toISOString();
  if (!mine.size) return 0;
  await store.update("slots", (rows) => rows.map((s) => (mine.has(s.id) ? { ...s, status, updatedAt } : s)));
  await audit(userId, "section_changed", "agenda_week");
  refreshWeb();
  return mine.size;
}

/** Acciones de toda la semana: hace falta poder editar todo, no solo la noche. */
async function manage(): Promise<Id> {
  const viewer = await authorize("agenda_week", "edit");
  if (access(viewer, "agenda_week", "edit") !== "all" || access(viewer, "agenda_week", "create") !== "all") throw new Error("Sin permiso para la semana completa");
  return viewer.user.id;
}

export async function publishWeek(startsOn: string): Promise<void> {
  const userId = await manage();
  if (!isMonday(startsOn)) throw new Error("La semana empieza en lunes");
  await store.update("weeks", (rows) => [...rows.filter((w) => w.startsOn !== startsOn).map((w) => ({ ...w, active: false })), { id: weekId(startsOn), startsOn, active: true }]);
  await audit(userId, "week_published", startsOn);
  refreshWeb();
}

export async function duplicateWeek(from: string, to: string, replace: boolean): Promise<{ ok: true } | { ok: false; count: number }> {
  const userId = await manage();
  if (!isMonday(from) || !isMonday(to) || from === to) throw new Error("Semana no válida");
  let removed: Id[] = [], count = 0;
  await store.update("slots", (rows) => {
    const target = rows.filter((s) => s.weekId === weekId(to));
    count = target.length;
    if (count && !replace) return rows;
    removed = target.map((s) => s.id);
    return [...rows.filter((s) => s.weekId !== weekId(to)), ...copyWeek(rows, from, to, randomUUID, new Date().toISOString())];
  });
  if (count && !replace) return { ok: false, count };
  if (removed.length) await audit(userId, "week_replaced", to);
  if (removed.length) await store.update("results", (rows) => rows.filter((r) => !removed.includes(r.slotId)));
  await ensureWeek(to);
  refreshWeb();
  return { ok: true };
}

export async function savePublicSettings(change: Partial<Omit<AgendaSettings, "id" | "flyers">>): Promise<void> {
  if ("showPromos" in change) {
    await authorize("agenda_promos", "edit");
    await store.update("agendaSettings", ([s]) => [{ ...s, showPromos: change.showPromos === true }]);
  }
  if ("showRibbon" in change || "ribbonTone" in change) {
    await authorize("operations", "edit");
    await store.update("agendaSettings", ([s]) => [{ ...s, ...("showRibbon" in change && { showRibbon: change.showRibbon === true }), ...(isRibbonTone(change.ribbonTone) && { ribbonTone: change.ribbonTone }) }]);
  }
  if ("showPrices" in change || "showStatus" in change) {
    await manage();
    await store.update("agendaSettings", ([s]) => [{ ...s, showPrices: change.showPrices ?? s.showPrices, showStatus: change.showStatus ?? s.showStatus }]);
  }
  await audit((await requireViewer()).user.id, "section_changed", "showRibbon" in change || "ribbonTone" in change ? "operations" : "agenda_week");
  refreshWeb();
}

/** Enciende o apaga un dato de las fichas del Hub ("card") o de la agenda de la web ("web"). Es igual para todo el equipo. */
export async function saveShownField(place: unknown, field: unknown, on: boolean): Promise<void> {
  const userId = await manage();
  await store.update("agendaSettings", ([s]) => {
    const next = withField(s, place, field, on);
    if (!next) throw new Error("Dato desconocido");
    return [next];
  });
  await audit(userId, "section_changed", "agenda_week");
  if (place === "web") refreshWeb();
}

/** Lo que sigue, para Home. Las canceladas no cuentan. */
export async function upcomingSlots(limit = 5) {
  const viewer = await requireViewer();
  const scope = access(viewer, "agenda_week", "view"), now = houseNow();
  const rows = (await store.read("slots")).filter((s) => inScope(s.kind, scope) && s.status !== "cancelled" && s.date >= now.date && (s.date > now.date || s.endTime > now.time || s.endTime <= s.startTime));
  const next = rows.sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)).slice(0, limit);
  return (await describe(next)).map(({ id, name, date, startTime, kind }) => ({ id, name, date, startTime, kind }));
}

// Resultados

export async function getResults(range: Range) {
  const viewer = await authorize("agenda_results", "view");
  const revenue = seesRevenue(viewer);
  const [slots, results, goals, volunteers, activities, events, catalog] = await Promise.all([systemStore.read("slots"), store.read("results"), store.read("goals"), store.read("volunteers"), systemStore.read("activities"), systemStore.read("events"), systemStore.read("catalog")]);
  const typeOf = new Map(events.map((e) => [e.id, e.typeId]));
  const types = catalog.filter((c) => c.kind === "event_type").map((c) => ({ id: c.id, name: { es: c.name, en: c.name } }));
  const byId = new Map(results.map((r) => [r.slotId, r]));
  const live = slots.filter((s) => s.status !== "cancelled");
  const toSessions = async (from: string, to: string): Promise<Session[]> => {
    const rows = await describe(live.filter((s) => s.date >= from && s.date <= to && byId.has(s.id)));
    return rows.map((s) => {
      const r = byId.get(s.id)!;
      const type = s.kind === "night" ? types.find((x) => x.id === typeOf.get(s.catalogId)) : undefined;
      return { ...(type && { groupId: type.id, groupName: type.name }), slotId: s.id, date: s.date, startTime: s.startTime, kind: s.kind, catalogId: s.catalogId, name: s.name, color: s.color, talentId: s.talentId, talent: s.talentName, guestPax: r.guestPax, externalPax: r.externalPax, ...(revenue && { revenue: r.revenue ?? 0 }), evidenceUrl: r.evidenceUrl, notes: s.internalNotes };
    }).sort((a, b) => `${b.date} ${b.startTime}`.localeCompare(`${a.date} ${a.startTime}`));
  };
  const hide = <T extends { revenue?: number }>(g: T): T => { if (revenue) return g; const { revenue: _, ...rest } = g; return rest as T; };
  // Un objetivo guardado para un evento cuenta para su tipo.
  const byType = (goals: WeekGoal["byCatalogId"]) => {
    const out: WeekGoal["byCatalogId"] = {};
    for (const [id, goal] of Object.entries(goals)) {
      const mine = (out[typeOf.get(id) ?? id] ??= {});
      for (const k of ["revenue", "pax", "guestPax", "externalPax"] as const) if (goal[k] !== undefined && (revenue || k !== "revenue")) mine[k] = (mine[k] ?? 0) + goal[k];
    }
    return out;
  };
  const safe = (g: WeekGoal): WeekGoal => ({ ...hide(g), byCatalogId: byType(g.byCatalogId) });
  const safeGoals = goals.map(safe);
  const lastWeek = weekStart(range.to);
  const planned = await describe(live.filter((s) => s.date >= range.from && s.date <= range.to));
  const weekOf = await describe(live.filter((s) => weekDates(weekStart(range.from)).includes(s.date)));
  return {
    /** Fichas del periodo que no se cancelaron, tengan o no resultado. */
    planned: planned.length,
    assigned: planned.flatMap((s) => (s.talentId ? [{ slotId: s.id, date: s.date, startTime: s.startTime, name: s.name, talentId: s.talentId, talent: s.talentName ?? "" }] : [])).sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)),
    /** Qué se programó cada semana, para proponer sus objetivos. */
    plannedIn: Object.fromEntries([...Map.groupBy(live, (s) => s.weekId)].map(([week, list]) => [week, [...new Set(list.map((s) => typeOf.get(s.catalogId) ?? s.catalogId))]])),
    showRevenue: revenue, canEdit: can(viewer, "agenda_results", "edit"),
    sessions: await toSessions(range.from, range.to), trend: await toSessions(addDays(lastWeek, -35), addDays(lastWeek, 6)),
    goal: goalProgress(safeGoals, range), goals: safeGoals,
    volunteers: volunteers.map((v) => ({ startsOn: v.weekId.slice(2), actual: v.actual, minimum: goals.find((g) => g.weekId === v.weekId)?.minVolunteers })).sort((a, b) => b.startsOn.localeCompare(a.startsOn)),
    catalog: [...activities.map((a) => ({ id: a.id, name: both(a.name) })), ...types],
    calendar: weekDates(weekStart(range.from)).map((date) => ({ date, slots: (["activity", "night"] as const).flatMap((k) => daySlots(weekOf, date, k)).map((s) => { const out = byId.get(s.id); return { id: s.id, name: s.name, color: s.color, ...(out && { pax: out.guestPax + out.externalPax }) }; }) })),
  };
}

const goalNumber = (v: unknown, max: number) => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max ? v : undefined);

export async function saveGoals(startsOn: string, input: unknown, alsoWeeks = 0): Promise<void> {
  const viewer = await authorize("agenda_results", "edit");
  if (!isMonday(startsOn) || !Number.isInteger(alsoWeeks) || alsoWeeks < 0 || alsoWeeks > 26) throw new Error("Semana no válida");
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const known = new Set([...(await systemStore.read("activities")), ...(await systemStore.read("catalog")).filter((c) => c.kind === "event_type")].map((x) => x.id));
  const showsRevenue = seesRevenue(viewer);
  const rowsIn = Object.entries((raw.byCatalogId ?? {}) as Record<string, Record<string, unknown> | null>).filter(([id]) => known.has(id));
  await store.update("goals", (rows) => {
    let next = rows;
    for (let i = 0; i <= alsoWeeks; i++) {
      const id = weekId(addDays(startsOn, 7 * i)), old = rows.find((g) => g.weekId === id);
      const money = (v: unknown, before?: number) => (showsRevenue ? goalNumber(v, 10_000_000) : before);
      const goal: WeekGoal = {
        weekId: id, revenue: money(raw.revenue, old?.revenue), pax: goalNumber(raw.pax, 100_000), guestPax: goalNumber(raw.guestPax, 100_000), externalPax: goalNumber(raw.externalPax, 100_000), minVolunteers: goalNumber(raw.minVolunteers, 1000),
        byCatalogId: Object.fromEntries(rowsIn.map(([k, v]) => [k, { pax: goalNumber(v?.pax, 100_000), guestPax: goalNumber(v?.guestPax, 100_000), externalPax: goalNumber(v?.externalPax, 100_000), revenue: money(v?.revenue, old?.byCatalogId[k]?.revenue) }] as const).filter(([, v]) => Object.values(v).some((n) => n !== undefined))),
      };
      next = [...next.filter((g) => g.weekId !== id), goal];
    }
    return next;
  });
  await audit(viewer.user.id, "section_changed", "agenda_results");
}

export async function deleteGoals(startsOn: string): Promise<void> {
  const { user } = await authorize("agenda_results", "delete");
  await store.update("goals", (rows) => rows.filter((g) => g.weekId !== weekId(startsOn)));
  await audit(user.id, "section_deleted", "agenda_results");
}

/** Sin `actual`, borra el registro. No se aceptan semanas que aún no empiezan. */
export async function setVolunteers(startsOn: string, actual?: number): Promise<void> {
  const { user } = await authorize("agenda_results", actual === undefined ? "delete" : "edit");
  if (!isMonday(startsOn)) throw new Error("Semana no válida");
  if (actual !== undefined && (goalNumber(actual, 1000) === undefined || !Number.isInteger(actual) || startsOn > houseNow().date)) throw new Error("Dato no válido");
  await store.update("volunteers", (rows) => [...rows.filter((v) => v.weekId !== weekId(startsOn)), ...(actual === undefined ? [] : [{ weekId: weekId(startsOn), actual }])]);
  await audit(user.id, actual === undefined ? "section_deleted" : "section_changed", "agenda_results");
}
