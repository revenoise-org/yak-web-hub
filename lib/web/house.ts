/** Lo que hay en la casa y en cada habitación. Los nombres están en `webStrings` y los íconos en `components/web/icons.tsx`. */
export const AMENITIES = ["bar", "dock", "activities", "tours", "rental", "ac", "wifi", "reception", "cleaning"] as const;
export type Amenity = (typeof AMENITIES)[number];
export const ROOM_FEATURES = ["lagoon", "private_bath", "shared_bath", "women", "ac", "cleaning"] as const;
export type RoomFeature = (typeof ROOM_FEATURES)[number];
export const isRoomFeature = (v: unknown): v is RoomFeature => (ROOM_FEATURES as readonly unknown[]).includes(v);
