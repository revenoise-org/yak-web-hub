/** Servicios con los que empieza la casa; también son los que se reconocen en Cloudbeds. Los demás se agregan en Configuración de la web. */
export const AMENITIES = ["bar", "dock", "activities", "tours", "rental", "ac", "wifi", "reception", "cleaning"] as const;
export type Amenity = (typeof AMENITIES)[number];
/** Dibujos para elegir en un servicio. Están en `components/web/icons.tsx`. */
export const SERVICE_ICONS = [...AMENITIES, "breakfast", "coffee", "kitchen", "garden", "music", "laptop", "bikes", "parking", "transport", "lockers", "laundry", "pets", "star"] as const;
export type ServiceIcon = (typeof SERVICE_ICONS)[number];
export const serviceIcon = (v: unknown): ServiceIcon => SERVICE_ICONS.find((i) => i === v) ?? "star";
/** Lo que hay en cada habitación. */
export const ROOM_FEATURES = ["lagoon", "private_bath", "shared_bath", "women", "ac", "cleaning"] as const;
export type RoomFeature = (typeof ROOM_FEATURES)[number];
export const isRoomFeature = (v: unknown): v is RoomFeature => (ROOM_FEATURES as readonly unknown[]).includes(v);
