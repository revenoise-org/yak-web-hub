import { client } from "@/client";
import type { WebItem } from "@/lib/data/types";
import type { CloudOffer, CloudRoom } from "@/lib/integrations/cloudbeds";
import { addDays, bookingRange, type BookingRange } from "./booking";
import type { Amenity, RoomFeature } from "./house";
import { taxOn, type TaxRule } from "./taxes";

export const MAX_NIGHTS = 60, MAX_ADULTS = 12, /** Cero en una casa solo para adultos: no se pregunta por niños. */ MAX_CHILDREN = client.business.adultsOnly ? 0 : 6;
export interface StaySearch extends BookingRange { adults: number; children: number }
/** `perBed`: el total ya multiplica el precio de una cama por las personas. */
export interface RoomRate { /** Vacío: precio normal. */ name: string; /** Nombre interno en Cloudbeds, para abrirla ya elegida. */ plan?: string; regular: boolean; /** Sin impuestos. */ total: number; /** Impuestos y cargos. Sin él, no se saben y se dice. */ tax?: number }
export interface RoomOffer { /** Tarifas con lugar para todos, de la más baja a la más alta. */ rates: RoomRate[]; /** Precio normal, para tacharlo junto a una oferta. Con impuestos, si se saben. */ was?: number; item: string; /** Número de la habitación en Cloudbeds. */ type: string; name?: string; code: string; left: number; fits: boolean; /** Sin impuestos. */ total?: number; tax?: number; each?: number; currency: string; beds: number; shared: boolean }
export type OffersResult = { status: "ok"; rooms: RoomOffer[]; /** Términos de Cloudbeds, tal como están allá. */ terms?: string } | { status: "off" | "failed" | "busy" };

export const nightsOf = ({ checkIn, checkOut }: BookingRange) => Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86_400_000);
const count = (v: unknown, min: number, max: number, or: number) => { const n = v === null || v === undefined || v === "" ? NaN : Number(v); return Number.isInteger(n) ? Math.min(max, Math.max(min, n)) : or; };
/** Lo que se busca, ya limpio. `null`: faltan fechas o no sirven. */
export function staySearch(raw: { checkIn?: unknown; checkOut?: unknown; adults?: unknown; children?: unknown }, today: string): StaySearch | null {
  const range = bookingRange(typeof raw.checkIn === "string" ? raw.checkIn : null, typeof raw.checkOut === "string" ? raw.checkOut : null, today);
  if (!range || nightsOf(range) > MAX_NIGHTS || range.checkOut > addDays(today, 730)) return null;
  return { ...range, adults: count(raw.adults, 1, MAX_ADULTS, 2), children: count(raw.children, 0, MAX_CHILDREN, 0) };
}

const key = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/** La ficha de la web que corresponde a un cuarto de Cloudbeds: por su enlace, o por el mismo nombre en cualquier idioma. */
export const matchRoom = (room: Pick<CloudRoom, "id" | "name">, items: WebItem[]) =>
  items.find((i) => i.plain.cloudbedsId === room.id) ?? items.find((i) => !i.plain.cloudbedsId && Object.values(i.texts.name?.values ?? {}).some((n) => key(n) === key(room.name)));

/** Lo que de verdad se paga: con impuestos, si se saben. */
export const payable = ({ total, tax }: { total: number; tax?: number }) => total + (tax ?? 0);

/** Une lo que hay en Cloudbeds con las fichas de la web. `forGroup`: cupo para todos juntos; `forOne`: para una cama. */
export function joinOffers({ adults, children, ...dates }: StaySearch, types: CloudRoom[], forGroup: CloudOffer[], forOne: CloudOffer[], items: WebItem[], rules: TaxRule[] | null = null): RoomOffer[] {
  const people = adults + children, nights = nightsOf(dates);
  return types.flatMap((room) => {
    const item = matchRoom(room, items);
    // Escondida en la web: tampoco sale al reservar.
    if (item && !item.visible) return [];
    const offer = (room.shared ? forOne : forGroup).find((o) => o.id === room.id), beds = room.shared ? people : 1;
    const tax = ({ total, perNight }: { total: number; perNight?: number[] }) => (rules ? { tax: taxOn(rules, { room: room.id, total, perNight, nights, ...(room.shared ? { adults: 1, children: 0 } : { adults, children }) }) * beds } : {});
    const all = offer?.rates.filter((r) => r.left >= beds) ?? [], named = all.filter((r) => !r.regular), was = all.find((r) => r.regular);
    // El motor de Cloudbeds no vende el precio normal cuando hay ofertas: aquí tampoco se puede elegir.
    const rates = named.length ? named : all, left = rates[0]?.left ?? offer?.left ?? 0, best = rates[0] ?? offer, each = best?.total;
    return [{
      item: item?.id ?? `cb-${room.id}`, type: room.id, ...(was !== undefined && { was: payable({ total: was.total * beds, ...tax(was) }) }), ...(!item && { name: room.name }), code: offer?.code || room.code, left, shared: room.shared, beds,
      fits: left >= beds && (room.shared || !room.people || room.people >= people), currency: offer?.currency ?? "", ...(each !== undefined && { each, total: each * beds, ...tax({ total: each, perNight: best?.perNight }) }), rates: rates.map(({ name, plan, regular, total, perNight }) => ({ name, ...(plan && { plan }), regular, total: total * beds, ...tax({ total, perNight }) })),
    }];
  });
}

const has = <T extends string>(rules: Record<T, RegExp | null>, words: string[]) => (Object.keys(rules) as T[]).filter((k) => rules[k] && words.some((w) => rules[k]!.test(key(w))));
/** Lo que Cloudbeds escribe libre, traducido a las opciones de la web. Lo que no se reconoce se queda fuera. */
export const roomFeaturesFrom = (words: string[]) => has<RoomFeature>({ lagoon: /lag(o|u)on|laguna|lake view|vista al lago/, private_bath: /(private|ensuite|en suite) bath|bano privado/, shared_bath: /shared bath|bano compartido/, women: /female|women|mujeres|femenin/, ac: /air cond|aire acond|^a c$/, cleaning: /housekeeping|daily clean|limpieza/ }, words);
export const amenitiesFrom = (words: string[]) => has<Amenity>({ bar: /\bbar\b|restaurant/, dock: /dock|muelle|pier/, activities: null, tours: /\btours?\b/, rental: /kayak|canoe|canoa/, ac: /air cond|aire acond/, wifi: /wi ?fi|internet/, reception: /24 h.*(reception|desk|recepcion)|(reception|desk|recepcion).*24/, cleaning: /housekeeping|daily clean|limpieza diaria/ }, words);
