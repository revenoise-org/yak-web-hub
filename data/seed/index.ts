import type { ChangeRequest, MediaFile, Notification, Preference, RequestComment, TableReservation, User, WebRecord } from "@/lib/data/types";
import type { Level } from "@/lib/permissions/types";
import { levels } from "./levels";
import { comments, notifications, requests, tables } from "./requests";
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
  requests: ChangeRequest[];
  comments: RequestComment[];
  notifications: Notification[];
}

export const seed: Collections = {
  users, levels, preferences: [],
  web: seedPages.map((page) => ({ slug: page.slug, rev: 0, published: page, versions: [] })),
  media: [], tables, requests, comments, notifications,
};
