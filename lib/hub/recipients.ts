import type { Id, User } from "@/lib/data/types";
import { can } from "@/lib/permissions/check";
import type { Action, Level, Section } from "@/lib/permissions/types";

/** Personas activas que pueden hacer algo en una sección: a ellas les llega el aviso. */
export function usersWho(users: User[], levels: Level[], section: Section, action: Action): Id[] {
  return users.filter((u) => {
    const level = levels.find((l) => l.id === u.levelId);
    return u.active && level && can({ level, overrides: u.overrides }, section, action);
  }).map((u) => u.id);
}
