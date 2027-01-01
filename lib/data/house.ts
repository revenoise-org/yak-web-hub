import "server-only";
import { amenitiesFrom, joinOffers, nightsOf, roomFeaturesFrom, type OffersResult, type StaySearch } from "@/lib/web/stay";
import type { Amenity, RoomFeature } from "@/lib/web/house";
import { client } from "@/client";
import { hotel, isConnected, offers, roomTypes, taxes, terms } from "@/lib/integrations/cloudbeds";
import { saveMedia } from "./editor";
import { authorize } from "./index";
import { readRecords } from "./web";
import type { MediaFile } from "./types";

export interface PulledRoom { id: string; code: string; name: string; text: string; shared: boolean; people: number; features: RoomFeature[]; photos: number }
export type Pulled = { ok: true; rooms: PulledRoom[]; facts: Record<string, string>; amenities: Amenity[] } | { ok: false; reason: "no_key" | "failed" };

/** Lo que Cloudbeds tiene hoy, para llenar los campos. No guarda nada. */
export async function pullFromCloudbeds(tab: "house" | "rooms"): Promise<Pulled> {
  await authorize("web_editor", "edit");
  if (!(await isConnected())) return { ok: false, reason: "no_key" };
  try {
    if (tab === "house") { const h = await hotel(); return { ok: true, rooms: [], facts: h.facts, amenities: amenitiesFrom(h.amenities) }; }
    return { ok: true, facts: {}, amenities: [], rooms: (await roomTypes()).map(({ features, photos, ...r }) => ({ ...r, features: roomFeaturesFrom(features), photos: photos.length })) };
  } catch (error) {
    console.error("Cloudbeds no entregó los datos", error);
    return { ok: false, reason: "failed" };
  }
}

const MAX_PHOTOS = 9;
/** Copia las fotos de un cuarto a la galería de la web. La lista sale de Cloudbeds, nunca del navegador. */
export async function pullRoomPhotos(roomId: string): Promise<{ media: MediaFile[]; failed: number }> {
  await authorize("web_editor", "edit");
  const room = (await roomTypes()).find((r) => r.id === roomId), media: MediaFile[] = [];
  let failed = 0;
  for (const url of room?.photos.slice(0, MAX_PHOTOS) ?? []) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15_000), cache: "no-store" });
      if (!res.ok) throw new Error(`La foto respondió ${res.status}`);
      const saved = await saveMedia(new File([await res.arrayBuffer()], "foto", { type: res.headers.get("content-type") ?? "" }), room!.name);
      if ("error" in saved) failed++; else media.push(saved);
    } catch (error) {
      console.error("No se pudo traer una foto de Cloudbeds", error);
      failed++;
    }
  }
  return { media, failed };
}

/** Público: lugares y precios de verdad. Sin llave no se inventa nada: la web muestra las habitaciones sin precio. */
export async function readOffers(search: StaySearch): Promise<OffersResult> {
  try {
    if (!(await isConnected())) return { status: "off" };
    const nights = nightsOf(search), types = await roomTypes(600), alone = search.adults === 1 && !search.children;
    const [group, one, records, rules, conditions] = await Promise.all([offers({ ...search, nights }), !alone && types.some((r) => r.shared) ? offers({ ...search, adults: 1, children: 0, nights }) : null, readRecords(), taxes(client.directTaxes).catch((error) => { console.error("Cloudbeds no entregó los impuestos: la llave necesita permiso de leerlos", error); return null; }), terms().catch((error) => { console.error("Cloudbeds no entregó sus términos", error); return ""; })]);
    const items = records.find((r) => r.slug === "rooms")?.published.blocks.find((b) => b.type === "rooms_list")?.items ?? [];
    return { status: "ok", rooms: joinOffers(search, types, group, one ?? group, items, rules), ...(conditions && { terms: conditions }) };
  } catch (error) {
    console.error("Cloudbeds no entregó los lugares", error);
    return { status: "failed" };
  }
}
