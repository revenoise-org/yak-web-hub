import "server-only";
import { client } from "@/client";
import { houseToday } from "@/lib/web/booking";
import type { TaxRule } from "@/lib/web/taxes";
import { ConnectionError, freshness, lane, remember } from "./remember";
import { readStay, stayReportOf, type RoomUnits, type Stay } from "./stays";
import type { DateRange, StayReport } from "./types";

/** Cloudbeds de verdad, solo lectura. Lo usan Configuración de la web, la reserva en la web y Métricas de operación. */
export class CloudbedsError extends Error { name = "CloudbedsError"; constructor(message: string, /** Lo que respondió. 403 también si no aceptó la consulta. */ readonly code?: number) { super(message); } }
const API = "https://api.cloudbeds.com/api/v1.3";

type Raw = Record<string, unknown>;
const text = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : "");
const list = (v: unknown): Raw[] => (Array.isArray(v) ? v.filter((x): x is Raw => !!x && typeof x === "object") : []);
/** Sin etiquetas ni espacios de más: Cloudbeds guarda las descripciones con formato. */
export const plainText = (v: unknown) => text(v).replace(/<(br|\/p|\/li)[^>]*>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/[ \t]+/g, " ").replace(/ *\n\s*/g, "\n").trim();

/** `null`: falta poner la llave en Configuración, Llaves. */
async function settings() {
  // Se carga aquí porque lib/data/keys usa la lista de conexiones.
  const { readKey } = await import("@/lib/data/keys");
  const [key, property] = await Promise.all([readKey("YAK_CLOUDBEDS_API_KEY"), readKey("YAK_CLOUDBEDS_PROPERTY_ID")]);
  return key ? { key, property } : null;
}
export const isConnected = async () => !!(await settings());

async function ask(method: string, params: Record<string, string>, fresh: number): Promise<unknown> {
  const config = await settings();
  if (!config) throw new CloudbedsError("Falta la llave");
  const { property } = config, query = new URLSearchParams({ ...params, ...(property && { [["getHotelDetails", "getReservationsWithRateDetails"].includes(method) ? "propertyID" : "propertyIDs"]: property }) });
  // La llave va en el encabezado, nunca en la dirección, para que no quede en registros.
  const res = await fetch(`${API}/${method}?${query}`, { headers: { "x-api-key": config.key }, signal: AbortSignal.timeout(method === "getReservationsWithRateDetails" ? 30_000 : 12_000), ...(fresh ? { next: { revalidate: fresh } } : { cache: "no-store" as const }) });
  if (!res.ok) throw new CloudbedsError(`Cloudbeds respondió ${res.status}`, res.status);
  const body = (await res.json()) as Raw;
  if (!body.success) throw new CloudbedsError("Cloudbeds no aceptó la consulta", 403);
  return body.data;
}

export interface CloudRoom { id: string; code: string; name: string; text: string; shared: boolean; people: number; features: string[]; photos: string[] }
export async function roomTypes(fresh = 0): Promise<CloudRoom[]> {
  const rows = list(await ask("getRoomTypes", { pageSize: "100" }, fresh));
  return rows.map((r) => ({
    id: text(r.roomTypeID), code: text(r.roomTypeNameShort), name: plainText(r.roomTypeName), text: plainText(r.roomTypeDescription), shared: r.isPrivate === false, people: Number(r.maxGuests) || 0,
    features: (Array.isArray(r.roomTypeFeatures) ? r.roomTypeFeatures : []).map(text).filter(Boolean),
    photos: (Array.isArray(r.roomTypePhotos) ? r.roomTypePhotos : []).map((p) => (typeof p === "string" ? p : text((p as Raw | null)?.image))).filter((u) => u.startsWith("https://")),
  })).filter((r) => r.id && r.name);
}

/** Datos públicos de la casa. El teléfono y el correo que manda Cloudbeds no se toman. */
export async function hotel() {
  const d = (await ask("getHotelDetails", {}, 0)) as Raw, address = (d.propertyAddress ?? {}) as Raw, policy = (d.propertyPolicy ?? {}) as Raw;
  const time = (v: unknown) => /^([01]\d|2[0-3]):[0-5]\d/.exec(text(v))?.[0] ?? "";
  return {
    facts: {
      checkIn: time(policy.propertyCheckInTime), checkOut: time(policy.propertyCheckOutTime), street: [address.propertyAddress1, address.propertyAddress2].map(plainText).filter(Boolean).join(", "),
      postalCode: text(address.propertyZip), city: text(address.propertyCity), region: text(address.propertyState),
    } as Record<string, string>,
    amenities: (Array.isArray(d.propertyAmenities) ? d.propertyAmenities : []).map(text).filter(Boolean),
  };
}

/** Términos y condiciones que la casa escribió en Cloudbeds, en el idioma en que están allá. Guardados una hora. */
export async function terms(): Promise<string> {
  const policy = (((await ask("getHotelDetails", {}, 3600)) as Raw).propertyPolicy ?? {}) as Raw;
  return plainText(policy.propertyTermsAndConditions).slice(0, 20_000);
}

const KINDS: Record<string, TaxRule["kind"]> = { percentage: "percentage", fixed: "night", fixed_per_person: "person", fixed_per_accomodation: "stay", fixed_per_accommodation: "stay" };
/** Impuestos que se suman a la habitación en una reserva directa. La lista de Cloudbeds trae también los de otros canales sin decir cuáles son: se toman solo los de `names`, cada uno una vez. `null`: falta alguno o hay una regla que no sabemos calcular igual que Cloudbeds, y no se adivina. */
export async function taxes(names: string[]): Promise<TaxRule[] | null> {
  const full = (v: unknown) => Array.isArray(v) ? v.length > 0 : !!v && typeof v === "object", rows = list(await ask("getTaxesAndFees", { availableFor: "rate" }, 600)).filter((r) => r.isDeleted !== true && names.includes(text(r.name)));
  if (!names.length || names.some((n) => rows.filter((r) => text(r.name) === n).length !== 1)) return null;
  const added = rows.filter((r) => text(r.inclusiveOrExclusive) !== "inclusive"), fees = added.some((r) => text(r.type) === "fee"), rules: TaxRule[] = [];
  for (const r of added) {
    const kind = KINDS[text(r.amountType)], number = (v: unknown) => (text(v) === "" ? NaN : Number(v)), amount = number(kind === "person" ? r.amountAdult : r.amount), child = kind === "person" ? number(r.amountChild) : 0;
    const odd = full(r.dateRanges) || full(r.lengthOfStaySettings) || full(r.taxesCharged) || (fees && full(r.feesCharged)) || (text(r.exclusiveBase) === "net" && added.length < rows.length);
    if (!kind || odd || !(amount >= 0) || !(child >= 0)) return null;
    const rooms = list(r.roomTypes).map((x) => text(x.roomTypeID)).filter(Boolean);
    rules.push({ kind, amount, child, ...(rooms.length && { rooms }) });
  }
  return rules;
}

/** `total`: la estancia completa de una habitación o de una cama, sin impuestos. Sin el detalle por noche no se adivina. */
export interface CloudRate { /** Vacío: el precio normal, sin oferta. */ name: string; /** Nombre interno de la tarifa: con él se abre ya elegida en el último paso. */ plan: string; regular: boolean; total: number; perNight?: number[]; left: number }
export interface CloudOffer { id: string; code: string; total?: number; perNight?: number[]; currency: string; left: number; /** De la más baja a la más alta. */ rates: CloudRate[] }
export async function offers({ checkIn, checkOut, adults, children, nights }: { checkIn: string; checkOut: string; adults: number; children: number; nights: number }): Promise<CloudOffer[]> {
  // Un minuto de memoria: varias visitas con las mismas fechas cuentan como una consulta.
  const data = list(await ask("getAvailableRoomTypes", { startDate: checkIn, endDate: checkOut, rooms: "1", adults: String(adults), children: String(children), detailedRates: "true", pageSize: "100" }, 60));
  const best = new Map<string, CloudOffer>();
  for (const property of data) {
    const currency = text(list(property.propertyCurrency)[0]?.currencyCode) || text((property.propertyCurrency as Raw | undefined)?.currencyCode);
    for (const r of list(property.propertyRooms)) {
      const perNight = list(r.roomRateDetailed).map((x) => Number(x.rate)), id = text(r.roomTypeID);
      const total = perNight.length === nights && perNight.every((n) => Number.isFinite(n) && n >= 0) ? perNight.reduce((a, b) => a + b, 0) : undefined;
      const regular = r.rateBasis ? text(r.rateBasis) === "base_rate" : !text(r.ratePlanNamePublic), left = Number(r.roomsAvailable) || 0, name = regular ? "" : plainText(r.ratePlanNamePublic);
      const now = best.get(id), rates = now?.rates ?? [], same = rates.find((x) => x.name === name);
      // Una oferta sin nombre no se puede enseñar ni buscar después en Cloudbeds.
      if (total !== undefined && currency && (regular || name) && (!same || total < same.total)) { if (same) rates.splice(rates.indexOf(same), 1); rates.push({ name, plan: text(r.ratePlanNamePrivate), regular, total, perNight, left }); rates.sort((a, b) => a.total - b.total); }
      const offer = { id, code: text(r.roomTypeNameShort), currency, left, rates, ...(total !== undefined && currency && { total, perNight }) };
      // La misma habitación sale una vez por tarifa: se queda la más baja.
      if (id && (!now || (offer.total ?? Infinity) < (now.total ?? Infinity))) best.set(id, offer);
    }
  }
  return [...best.values()];
}

const queue = lane(3);
const monthEnd = (month: string) => { const [y, m] = month.split("-").map(Number); return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); };
const nextMonth = (month: string) => { const [y, m] = month.split("-").map(Number); return new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7); };
/** Una lectura para Métricas. Si Cloudbeds está ocupado se intenta una vez más. */
async function read(method: string, params: Record<string, string>): Promise<unknown> {
  for (let again = true; ; again = false) {
    try { return await queue(() => ask(method, params, 0)); } catch (e) {
      const code = e instanceof CloudbedsError ? e.code : undefined;
      if (again && (code === 429 || code === undefined)) { await new Promise((go) => setTimeout(go, 1500)); continue; }
      throw new ConnectionError("cloudbeds", code && code < 500 && code !== 429 ? "access" : "down", code ? String(code) : "");
    }
  }
}
/** Reservaciones que salen ese mes, ya sin nombres ni datos de nadie. La respuesta completa nunca se guarda. */
const leaving = (month: string, field: string, property: string, today: string) =>
  remember(["cloudbeds", "stays", property, month, field], freshness(monthEnd(month), today), async () => {
    const third = new Map(list(await read("getSources", {}).catch(() => [])).map((s) => [text(s.sourceID), s.isThirdParty === true]));
    const out: Stay[] = [];
    for (let page = 1; page <= 60; page++) {
      const rows = list(await read("getReservationsWithRateDetails", { reservationCheckOutFrom: `${month}-01`, reservationCheckOutTo: monthEnd(month), includeCustomFields: "true", pageSize: "100", pageNumber: String(page) }));
      out.push(...rows.flatMap((r) => readStay(r, field, third) ?? []));
      if (rows.length < 100) break;
    }
    return out;
  });
/** Los lugares que se venden. En un dormitorio cada cama es un lugar. */
const places = (property: string) => remember(["cloudbeds", "units", property], 3600, async (): Promise<RoomUnits[]> =>
  list(await read("getRoomTypes", { pageSize: "100" })).filter((r) => r.isVirtual !== true).map((r) => ({ id: text(r.roomTypeID), name: plainText(r.roomTypeName), units: (Number(r.roomTypeUnits) || 0) * (r.isPrivate === false ? Math.max(1, Number(r.roomTypeUnitDormBeds) || 1) : 1) })).filter((r) => r.id && r.units > 0));

/** `null`: falta la llave. Quien llega en el periodo puede salir hasta dos meses después. */
export async function stays({ from, to }: DateRange): Promise<StayReport | null> {
  const config = await settings();
  if (!config) return null;
  const property = config.property ?? "", months: string[] = [], last = nextMonth(nextMonth(to.slice(0, 7)));
  for (let m = from.slice(0, 7); m <= last; m = nextMonth(m)) months.push(m);
  const today = houseToday(), [rooms, ...parts] = await Promise.all([places(property), ...months.map((m) => leaving(m, client.business.heardField, property, today))]);
  return stayReportOf(parts.flat(), rooms, { from, to });
}
