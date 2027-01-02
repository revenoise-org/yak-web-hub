import { oneText } from "@/lib/web/localized";
import type { AgendaSettings } from "@/lib/data/types";
import { cardShows, webShows, withField } from "@/lib/agenda/show";
import { describe, expect, test } from "vitest";
import * as agendaSeed from "@/data/seed/agenda";
import { openingDay, publicAgenda, publicPromos, upcoming } from "@/lib/agenda/public";
import { byCatalog, byTalent, byWeek, byWeekday, goalProgress, light, periodRange, summarize, type Session } from "@/lib/agenda/results";
import { copyWeek, dayPart, daySlots, hasStarted, inScope, isMonday, placeSlot, talentOf, weekDates, weekStart } from "@/lib/agenda/week";
import type { Slot, WeekGoal } from "@/lib/data/types";

const slot = (id: string, over: Partial<Slot> = {}): Slot => ({
  id, weekId: "w-2027-01-04", date: "2027-01-04", order: 0, kind: "activity", catalogId: "yoga", startTime: "08:00", endTime: "09:00",
  guestPrice: 0, externalPrice: 100, status: "approved", talent: { mode: "inherit" }, createdAt: "", updatedAt: "", ...over,
});

describe("semana", () => {
  test("empieza en lunes, también si el día es domingo o cambia el año", () => {
    expect(weekStart("2026-12-29")).toBe("2026-12-28");
    expect(weekStart("2027-01-03")).toBe("2026-12-28");
    expect(weekStart("2026-12-28")).toBe("2026-12-28");
    expect(weekDates("2026-12-28")).toHaveLength(7);
    expect(weekDates("2026-12-28")[6]).toBe("2027-01-03");
  });
  test("reconoce un lunes válido", () => {
    expect(isMonday("2026-12-28")).toBe(true);
    for (const bad of ["2026-12-29", "2026-02-30", "x", ""]) expect(isMonday(bad), bad).toBe(false);
  });
  test("máximo 5 actividades y 3 eventos nocturnos por día", () => {
    const fill = (n: number, kind: Slot["kind"]) => Array.from({ length: n }, (_, i) => slot(`${kind}${i}`, { kind, order: i }));
    expect(placeSlot(fill(4, "activity"), slot("n"))).toHaveLength(5);
    expect(placeSlot(fill(5, "activity"), slot("n"))).toBeNull();
    expect(placeSlot(fill(5, "activity"), slot("n", { kind: "night" }))).toHaveLength(6);
    expect(placeSlot(fill(3, "night"), slot("n", { kind: "night" }))).toBeNull();
    expect(placeSlot(fill(5, "activity"), slot("n", { date: "2027-01-05" }))).toHaveLength(6);
  });
  test("editar una ficha de un día lleno sí se puede, y pasarla a otro día lleno no", () => {
    const full = Array.from({ length: 5 }, (_, i) => slot(`a${i}`, { order: i }));
    expect(placeSlot(full, slot("a2", { guestPrice: 9 }))!.find((s) => s.id === "a2")!.guestPrice).toBe(9);
    const other = slot("b", { date: "2027-01-05" });
    expect(placeSlot([...full, other], { ...other, date: "2027-01-04" })).toBeNull();
  });
  test("una ficha nueva entra según su hora; editar no cambia el orden", () => {
    const rows = [slot("a", { startTime: "08:00", order: 0 }), slot("b", { startTime: "18:00", order: 1 })];
    const ids = (r: Slot[] | null) => r!.toSorted((x, y) => x.order - y.order).map((s) => s.id);
    expect(ids(placeSlot(rows, slot("n", { startTime: "12:00" })))).toEqual(["a", "n", "b"]);
    expect(ids(placeSlot(rows, slot("a", { startTime: "20:00", order: 0 })))).toEqual(["a", "b"]);
  });
  test("el día sale por hora, y lo nocturno siempre va en la noche", () => {
    const rows = [slot("tarde", { startTime: "17:00", order: 0 }), slot("temprano", { startTime: "08:00", order: 1 }), slot("z", { date: "2027-01-05" })];
    expect(daySlots(rows, "2027-01-04", "activity").map((s) => s.id)).toEqual(["temprano", "tarde"]);
    expect(["05:00", "11:59", "12:00", "19:59", "20:00", "00:30"].map((startTime) => dayPart({ startTime }))).toEqual(["morning", "morning", "afternoon", "afternoon", "night", "night"]);
  });
  test("duplicar copia el plan con ids nuevos y mueve las fechas", () => {
    let n = 0;
    const from = slot("a", { date: "2027-01-06", talent: { mode: "none" }, internalNotes: "tapetes" });
    const [copy] = copyWeek([from, slot("otra", { weekId: "w-x" })], "2027-01-04", "2027-02-01", () => `n${n++}`, "ahora");
    expect(copy).toEqual({ ...from, id: "n0", weekId: "w-2027-02-01", date: "2027-02-03", createdAt: "ahora", updatedAt: "ahora" });
    expect(n).toBe(1);
  });
  test("el talento se hereda, se cambia o se queda quitado", () => {
    expect(talentOf({ mode: "inherit" }, "t1")).toBe("t1");
    expect(talentOf({ mode: "none" }, "t1")).toBeUndefined();
    expect(talentOf({ mode: "set", contactId: "t2" }, "t1")).toBe("t2");
  });
  test("los resultados solo entran cuando ya empezó", () => {
    const now = { date: "2027-01-04", time: "08:30" };
    expect(hasStarted(slot("a"), now)).toBe(true);
    expect(hasStarted(slot("a", { startTime: "09:00" }), now)).toBe(false);
    expect(hasStarted(slot("a", { date: "2027-01-05" }), now)).toBe(false);
    expect(hasStarted(slot("a", { date: "2027-01-03", startTime: "23:00" }), now)).toBe(true);
  });
  test("el alcance de eventos nocturnos deja fuera las actividades", () => {
    expect([inScope("night", "night"), inScope("activity", "night"), inScope("activity", "all"), inScope("night", "none")]).toEqual([true, false, true, false]);
  });
});

describe("versión pública", () => {
  const settings: AgendaSettings = { id: "public", showPrices: false, showStatus: false, showPromos: true };
  const base = { ...agendaSeed, settings };
  const today = "2026-12-29";
  test("solo la semana activa, sin canceladas", () => {
    const out = publicAgenda(base, today)!;
    expect(out.startsOn).toBe(agendaSeed.weeks.find((w) => w.active)!.startsOn);
    expect(out.days).toHaveLength(7);
    const ids = out.days.flatMap((d) => d.slots.map((s) => s.id));
    const active = agendaSeed.slots.filter((s) => s.weekId === `w-${out.startsOn}`);
    expect(active.some((s) => s.status === "cancelled")).toBe(true);
    expect(ids.sort()).toEqual(active.filter((s) => s.status !== "cancelled").map((s) => s.id).sort());
  });
  test("nunca lleva datos internos ni personales", () => {
    const text = JSON.stringify(publicAgenda({ ...base, settings: { ...settings, showPrices: true, showStatus: true } }, today));
    expect(text).not.toMatch(/internalNotes|revenue|Pax|evidence|contactId|catalogId|talentId/);
    for (const c of agendaSeed.contacts) for (const v of [c.phone, c.email, c.lastName]) if (v) expect(text.includes(v), v).toBe(false);
    for (const s of [...agendaSeed.slots, ...agendaSeed.activities, ...agendaSeed.events]) if (s.internalNotes) expect(text).not.toContain(s.internalNotes);
    expect(text).toContain(agendaSeed.talents[0].stageName);
  });
  test("precios y estatus solo si se activan", () => {
    const off = JSON.stringify(publicAgenda(base, today)), on = JSON.stringify(publicAgenda({ ...base, settings: { ...settings, showPrices: true, showStatus: true } }, today));
    expect(off).not.toMatch(/Price|"status"/);
    expect(on).toMatch(/guestPrice/);
    expect(on).toMatch(/"status"/);
  });
  test("sin elegir sale lo de siempre, y lo apagado no viaja a la web", () => {
    const all = JSON.stringify(publicAgenda(base, today)), none = publicAgenda({ ...base, settings: { ...settings, webFields: [] } }, today)!;
    expect(all).not.toContain("endHidden");
    expect(all).toContain(agendaSeed.talents[0].stageName);
    const slots = none.days.flatMap((d) => d.slots);
    expect(slots.length).toBeGreaterThan(0);
    for (const s of slots) expect([s.talent, s.details, oneText(s.description), s.endHidden], s.id).toEqual([undefined, [], "", true]);
  });
  test("cada dato se enciende por separado, y solo los que existen", () => {
    const on = withField(settings, "card", "price", true)!;
    expect(cardShows(on)).toEqual(["talent", "price", "attended", "status", "notes"]);
    expect(webShows(on)).toEqual(webShows(settings));
    expect(webShows(withField(on, "web", "talent", false)!)).toEqual(["details", "description", "endTime"]);
    for (const [place, field] of [["web", "notes"], ["web", "attended"], ["otra", "price"], ["card", "phone"]]) expect(withField(settings, place, field, true), `${place} ${field}`).toBeNull();
  });
  test("si la semana activa ya terminó, o no hay, no se publica nada viejo", () => {
    expect(publicAgenda(base, "2027-01-04")).toBeNull();
    expect(publicAgenda({ ...base, weeks: [] }, today)).toBeNull();
  });
  test("cada ficha de la web toma sus días de la agenda; sin fecha esta semana queda vacía", () => {
    const { schedule } = publicAgenda(base, today)!;
    expect(schedule.party).toEqual({ days: [3], time: "20:00" });
    const without = publicAgenda({ ...base, slots: [] }, today)!;
    expect(without.schedule.party).toEqual({ days: [] });
    expect(without.schedule["no-ligada"]).toBeUndefined();
  });
  test("promos: solo activas, vigentes y sin términos internos", () => {
    const p = agendaSeed.promos[0];
    const list = [p, { ...p, id: "x", active: false }, { ...p, id: "y", validTo: "2026-12-28" }, { ...p, id: "z", validFrom: "2027-01-01" }];
    expect(publicPromos(list, settings, today).map((x) => x.id)).toEqual([p.id]);
    expect(JSON.stringify(publicPromos(list, settings, today))).not.toContain("internalTerms");
    expect(publicPromos([{ ...p, deal: "2x1" }], settings, today)[0].deal).toBe("2x1");
    const more = [{ startTime: "21:00", endTime: "22:00" }];
    expect(publicPromos([{ ...p, moreTimes: more }], settings, today)[0].moreTimes).toEqual(more);
    expect(publicPromos(list, { ...settings, showPromos: false }, today)).toEqual([]);
  });
});

describe("resultados", () => {
  const s = (over: Partial<Session>): Session => ({ slotId: "x", date: "2026-12-21", startTime: "08:00", kind: "activity", catalogId: "yoga", name: { es: "Yoga", en: "Yoga" }, guestPax: 4, externalPax: 2, revenue: 200, ...over });
  const rows = [s({}), s({ slotId: "b", catalogId: "party", name: { es: "Fiesta", en: "Party" }, date: "2026-12-23", guestPax: 30, externalPax: 20, revenue: 5000, evidenceUrl: "https://x.mx", talentId: "t1", talent: "DJ" }), s({ slotId: "c", date: "2026-12-28", guestPax: 1, externalPax: 0, revenue: 0 })];
  test("periodos", () => {
    expect(periodRange("this_week", "2026-12-29")).toEqual({ from: "2026-12-28", to: "2027-01-03" });
    expect(periodRange("last_week", "2026-12-29")).toEqual({ from: "2026-12-21", to: "2026-12-27" });
    expect(periodRange("this_month", "2026-12-29")).toEqual({ from: "2026-12-01", to: "2026-12-31" });
    expect(periodRange("this_month", "2027-02-10")).toEqual({ from: "2027-02-01", to: "2027-02-28" });
    expect(periodRange("custom", "2026-12-29", "2026-11-01", "2026-11-05")).toEqual({ from: "2026-11-01", to: "2026-11-05" });
    expect(periodRange("custom", "2026-12-29", "2026-11-09", "2026-11-05")).toEqual({ from: "2026-12-28", to: "2027-01-03" });
  });
  test("resumen", () => {
    expect(summarize(rows)).toEqual({ sessions: 3, guestPax: 35, externalPax: 22, pax: 57, revenue: 5200, photos: 33, top: { es: "Fiesta", en: "Party" } });
    expect(summarize([])).toEqual({ sessions: 0, guestPax: 0, externalPax: 0, pax: 0, revenue: 0, photos: 0, top: undefined });
  });
  test("sin permiso de ingresos no aparece ninguna cifra de ventas", () => {
    const hidden = rows.map(({ revenue: _, ...r }) => r);
    expect(summarize(hidden).revenue).toBeUndefined();
    expect(byCatalog(hidden)[0].revenue).toBeUndefined();
  });
  test("agrupa por actividad, día, semana y talento", () => {
    expect(byCatalog(rows).map((r) => [r.key, r.pax, r.revenue])).toEqual([["party", 50, 5000], ["yoga", 7, 200]]);
    expect(byWeekday(rows).map((r) => r.pax)).toEqual([7, 0, 50, 0, 0, 0, 0]);
    expect(byWeek(rows).map((r) => [r.key, r.pax])).toEqual([["2026-12-21", 56], ["2026-12-28", 1]]);
    expect(byTalent(rows).map((r) => [r.key, r.sessions, r.revenue])).toEqual([["t1", 1, 5000]]);
  });
  test("semáforo", () => expect([100, 120, 99, 70, 69, 0].map(light)).toEqual(["good", "good", "warn", "warn", "bad", "bad"]));
  test("los objetivos se reparten según los días del periodo", () => {
    const goals: WeekGoal[] = [{ weekId: "w-2026-12-21", revenue: 7000, pax: 70, byCatalogId: { yoga: { pax: 14 } } }, { weekId: "w-2026-12-28", revenue: 7000, byCatalogId: {} }];
    expect(goalProgress(goals, { from: "2026-12-21", to: "2026-12-27" })).toEqual({ revenue: 7000, pax: 70, byCatalogId: { yoga: { pax: 14 } } });
    expect(goalProgress(goals, { from: "2026-12-01", to: "2026-12-31" })).toEqual({ revenue: 11000, pax: 70, byCatalogId: { yoga: { pax: 14 } } });
    expect(goalProgress(goals, { from: "2026-11-01", to: "2026-11-07" })).toEqual({ byCatalogId: {} });
  });
});

describe("agenda de ejemplo", () => {
  test("todo lo que se menciona existe y respeta los límites", () => {
    const { activities, events, catalog, contacts, categories, slots, weeks, results, talents } = agendaSeed;
    const has = (rows: { id: string }[], id?: string) => id === undefined || rows.some((r) => r.id === id);
    expect(weeks.filter((w) => w.active)).toHaveLength(1);
    for (const w of weeks) expect(isMonday(w.startsOn)).toBe(true);
    for (const s of slots) {
      expect(has(s.kind === "activity" ? activities : events, s.catalogId), s.id).toBe(true);
      expect(weekDates(s.weekId.slice(2)), s.id).toContain(s.date);
    }
    for (const e of events) for (const id of [e.typeId, e.genreId, e.themeId, e.dresscodeId]) expect(has(catalog, id), e.id).toBe(true);
    for (const id of [...activities.map((a) => a.talentId), ...events.flatMap((e) => [e.talentId, e.warmUpId]), ...talents.map((t) => t.contactId)]) expect(has(contacts, id)).toBe(true);
    for (const c of contacts) expect(has(categories, c.categoryId)).toBe(true);
    for (const r of results) expect(has(slots, r.slotId)).toBe(true);
  });
});

describe("agenda resumida de la web", () => {
  const slot = (id: string, startTime: string, endTime: string) => ({ id, startTime, endTime });
  const days = [
    { date: "2026-12-30", slots: [slot("yoga", "08:00", "09:00")] },
    { date: "2026-12-31", slots: [slot("fiesta", "21:00", "03:00"), slot("pilates", "08:00", "09:00")] },
    { date: "2027-01-01", slots: [] },
    { date: "2027-01-02", slots: [slot("cena", "20:00", "21:30")] },
  ];
  const ids = (now: string, n = 3) => upcoming(days, now, n).map((s) => s.id);
  test("muestra lo que falta por terminar, en orden", () => {
    expect(ids("")).toEqual(["yoga", "pilates", "fiesta"]);
    expect(ids("2026-12-31 08:30")).toEqual(["pilates", "fiesta", "cena"]);
    expect(ids("2026-12-31 09:00")).toEqual(["fiesta", "cena"]);
    expect(ids("2027-01-02 21:30")).toEqual([]);
  });
  test("una fiesta que cruza la medianoche sigue hasta que acaba", () => {
    expect(ids("2027-01-01 02:00")).toEqual(["fiesta", "cena"]);
    expect(ids("2027-01-01 03:00")).toEqual(["cena"]);
  });
  test("abre en hoy; si ya no hay nada, en el siguiente día con actividades", () => {
    expect(openingDay(days, "2026-12-31 22:00")).toBe("2026-12-31");
    expect(openingDay(days, "2027-01-01 10:00")).toBe("2027-01-02");
    expect(openingDay(days, "2027-01-02 23:00")).toBe("2027-01-02");
    expect(openingDay([{ date: "2027-01-01", slots: [] }], "2027-01-01 10:00")).toBeUndefined();
  });
});
