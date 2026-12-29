import type { Preference, User } from "@/lib/data/types";
import type { Level } from "@/lib/permissions/types";
import { levels } from "./levels";
import { users } from "./users";

/** Colecciones que se pueden guardar. Cada fase agrega las suyas. */
export interface Collections extends Record<string, unknown[]> {
  users: User[];
  levels: Level[];
  preferences: Preference[];
}

export const seed: Collections = { users, levels, preferences: [] };
