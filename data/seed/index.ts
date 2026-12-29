import type { MediaFile, Preference, TableReservation, User, WebRecord } from "@/lib/data/types";
import type { Level } from "@/lib/permissions/types";
import { levels } from "./levels";
import { users } from "./users";
import { seedPages } from "./web/pages";

/** Colecciones que se pueden guardar. Cada fase agrega las suyas. */
export interface Collections extends Record<string, unknown[]> {
  users: User[];
  levels: Level[];
  preferences: Preference[];
  web: WebRecord[];
  media: MediaFile[];
  tables: TableReservation[];
}

export const seed: Collections = {
  users, levels, preferences: [],
  web: seedPages.map((page) => ({ slug: page.slug, rev: 0, published: page, versions: [] })),
  media: [], tables: [],
};
