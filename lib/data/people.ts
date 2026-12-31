import "server-only";
import { can } from "@/lib/permissions/check";
import type { Section } from "@/lib/permissions/types";
import { systemStore } from "./store";
import type { Id } from "./types";

/** Nombre de cada persona, también de quien ya no tiene acceso. */
export async function names(): Promise<Map<Id, string>> {
  return new Map((await systemStore.read("users")).map((u) => [u.id, `${u.firstName} ${u.lastName}`]));
}
/** Personas activas que pueden entrar a una sección, para elegirlas en una lista. */
export async function peopleFor(section: Section) {
  const [users, levels] = await Promise.all([systemStore.read("users"), systemStore.read("levels")]);
  return users.filter((u) => { const level = levels.find((l) => l.id === u.levelId); return u.active && level && can({ level, overrides: u.overrides }, section, "view"); })
    .map((u) => ({ value: u.id, label: `${u.firstName} ${u.lastName}` }));
}
