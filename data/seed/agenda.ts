import type {
  Activity, AgendaSettings, BankDetails, BarPromo, CatalogItem, Contact, ContactCategory, Localized, NightEvent, Slot, SlotResult, TalentProfile, VolunteerCount, Week, WeekGoal,
} from "@/lib/data/types";
import { addDays } from "@/lib/web/booking";
import { seedPages, seedText } from "@/client/content/pages";

/** Todo es inventado: personas, teléfonos, cuentas, horarios y cifras. */
const at = { createdAt: "2026-12-01T15:00:00.000Z", updatedAt: "2026-12-01T15:00:00.000Z" };
const webItem = (id: string) => seedPages.find((p) => p.slug === "activities")!.blocks.flatMap((b) => b.items ?? []).find((i) => i.id === id)!;
const both = (es: string, en: string): Localized => ({ values: { es, en }, pending: ["fr", "de", "nl", "pt", "it"] });

export const categories: ContactCategory[] = [
  { id: "talent", name: { es: "Talento", en: "Talent" }, kind: "talent" },
  { id: "team", name: { es: "Equipo", en: "Team" }, kind: "team" },
  { id: "suppliers", name: { es: "Proveedores", en: "Suppliers" }, kind: "supplier" },
];
export const contacts: Contact[] = [
  { id: "t-marea", categoryId: "talent", statusId: "cs-active", firstName: "Lucía", lastName: "Inventada", phone: "+52 000 000 0011", email: "marea@example.com", ...at },
  { id: "t-norte", categoryId: "talent", statusId: "cs-pending", firstName: "Teo", lastName: "Ficticio", phone: "+52 000 000 0012", email: "norte@example.com", ...at },
  { id: "t-sol", categoryId: "talent", statusId: "cs-active", firstName: "Marisol", lastName: "Supuesta", phone: "+52 000 000 0013", email: "sol@example.com", notes: "Trae sus propios tapetes.", ...at },
  { id: "c-camila", categoryId: "team", statusId: "cs-active", firstName: "Camila", lastName: "Ejemplo", phone: "+52 000 000 0021", email: "staff@example.com", ...at },
  { id: "c-hielo", categoryId: "suppliers", statusId: "cs-active", firstName: "Hielo", lastName: "de Muestra", phone: "+52 000 000 0031", email: "hielo@example.com", notes: "Entrega antes de las 10:00.", ...at },
];
export const talents: TalentProfile[] = [
  { contactId: "t-marea", stageName: "DJ Marea", country: "México" },
  { contactId: "t-norte", stageName: "Norte Norte", country: "Argentina" },
  { contactId: "t-sol", stageName: "Sol", country: "México" },
];
export const bank: BankDetails[] = [
  { contactId: "t-marea", bank: "Banco Ejemplo", account: "0000000011", clabe: "000000000000000011" },
  { contactId: "c-hielo", bank: "Banco Ejemplo", account: "0000000031", clabe: "000000000000000031" },
];

export const catalog: CatalogItem[] = [
  { id: "g-house", kind: "genre", name: "House" }, { id: "g-latin", kind: "genre", name: "Latin" },
  { id: "ty-party", kind: "event_type", name: "Party Night" }, { id: "ty-talent", kind: "event_type", name: "Talent Night" }, { id: "ty-sunset", kind: "event_type", name: "Sunset Session" },
  { id: "th-neon", kind: "theme", name: "Neon", internalNotes: "Usar las luces moradas de la bodega." }, { id: "dc-bw", kind: "dresscode", name: "Black & White" },
];

const activity = (id: string, startTime: string, endTime: string, over: Partial<Activity> = {}): Activity =>
  ({ id, name: webItem(id).texts.name, description: webItem(id).texts.text, startTime, endTime, guestPrice: 0, externalPrice: 100, color: "laguna", webItemId: id, ...over });
export const activities: Activity[] = [
  activity("yoga", "08:00", "09:00", { talentId: "t-sol", internalNotes: "Montar los tapetes a las 7:45." }),
  activity("pilates", "09:30", "10:30", { talentId: "t-sol", color: "agua" }),
  activity("dance", "18:00", "19:00", { color: "atardecer" }),
  activity("mixology", "17:00", "18:00", { guestPrice: 150, externalPrice: 200, color: "arena" }),
  activity("dinner", "20:00", "21:30", { guestPrice: 180, externalPrice: 220, color: "arena" }),
  activity("karaoke", "21:00", "23:00", { color: "noche" }),
];
export const events: NightEvent[] = [
  { id: "party", typeId: "ty-party", name: "Party Night", genreId: "g-house", talentId: "t-marea", warmUpId: "t-norte", themeId: "th-neon", startTime: "20:00", endTime: "01:00", guestPrice: 0, externalPrice: 0, description: webItem("party").texts.text, webItemId: "party", internalNotes: "Prueba de sonido a las 18:00." },
  { id: "talent", typeId: "ty-talent", name: "Talent Night", startTime: "20:30", endTime: "23:00", guestPrice: 0, externalPrice: 0, description: webItem("talent").texts.text, webItemId: "talent" },
  { id: "nye", date: "2026-12-31", typeId: "ty-party", name: "New Year's Eve at the Lagoon", genreId: "g-latin", talentId: "t-norte", dresscodeId: "dc-bw", startTime: "21:00", endTime: "03:00", guestPrice: 250, externalPrice: 400, description: both("Recibe el año junto al agua.", "Welcome the new year by the water.") },
];
export const promos: BarPromo[] = [
  { id: "happy", name: seedText("promo.happy.n"), description: seedText("promo.happy.t"), price: 180, startTime: "12:00", endTime: "14:00", moreTimes: [{ startTime: "17:00", endTime: "20:00" }], days: [1, 2, 3, 4, 5, 6, 7], internalTerms: "Por confirmar con el bar: aplica en cerveza nacional.", active: true },
];

/** [día de la semana, tipo, catálogo, estado] */
const plan: [number, Slot["kind"], string, Slot["status"]][] = [
  [1, "activity", "yoga", "approved"], [1, "night", "talent", "approved"], [2, "activity", "yoga", "approved"], [2, "activity", "mixology", "approved"],
  [3, "activity", "pilates", "approved"], [3, "activity", "dance", "scheduled"], [3, "night", "party", "approved"], [4, "activity", "yoga", "approved"],
  [5, "activity", "pilates", "cancelled"], [5, "activity", "karaoke", "scheduled"], [6, "activity", "dinner", "pending"], [7, "activity", "yoga", "approved"],
];
const starts = ["2026-12-14", "2026-12-21", "2026-12-28", "2027-01-04"];
export const weeks: Week[] = starts.map((startsOn) => ({ id: `w-${startsOn}`, startsOn, active: startsOn === "2026-12-28" }));
const make = (startsOn: string, [day, kind, catalogId, status]: (typeof plan)[number], order: number): Slot => {
  const { startTime, endTime, guestPrice, externalPrice } = (kind === "activity" ? activities : events).find((x) => x.id === catalogId)!;
  return { id: `${startsOn}-${day}-${catalogId}`, weekId: `w-${startsOn}`, date: addDays(startsOn, day - 1), order, kind, catalogId, startTime, endTime, guestPrice, externalPrice, status, talent: { mode: "inherit" }, ...at };
};
export const slots: Slot[] = [
  ...starts.flatMap((w) => plan.map((p, i) => make(w, p, plan.slice(0, i).filter((q) => q[0] === p[0] && q[1] === p[1]).length))),
  { ...make("2026-12-28", [4, "night", "nye", "approved"], 0), internalNotes: "Contratar seguridad extra." },
];

export const results: SlotResult[] = slots.filter((s) => s.date <= "2026-12-28" && s.status !== "cancelled").map((s, i) => {
  const night = s.kind === "night", guestPax = (night ? 28 : 7) + ((i * 5) % 9), externalPax = (night ? 14 : 2) + ((i * 3) % 6);
  return { slotId: s.id, guestPax, externalPax, revenue: night ? 4200 + i * 170 : guestPax * s.guestPrice + externalPax * s.externalPrice, ...(i % 3 !== 0 && { evidenceUrl: "https://example.com/foto" }) };
});
export const goals: WeekGoal[] = starts.map((w) => ({ weekId: `w-${w}`, revenue: 15000, pax: 200, guestPax: 130, externalPax: 70, minVolunteers: 6, byCatalogId: { yoga: { pax: 30 }, party: { pax: 60, revenue: 6000 } } }));
export const volunteers: VolunteerCount[] = [{ weekId: "w-2026-12-14", actual: 7 }, { weekId: "w-2026-12-21", actual: 5 }];
export const agendaSettings: AgendaSettings[] = [{ id: "public", showPrices: true, showStatus: false, showPromos: true }];
