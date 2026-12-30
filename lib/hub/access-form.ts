import { access } from "@/lib/permissions/check";
import { ACTIONS, SECTIONS, type Access, type Grant, type Level, type Overrides, type PermissionHolder, type Scope, type Section, type SensitiveField } from "@/lib/permissions/types";
import type { User } from "@/lib/data/types";

/** Alcances que cada sección acepta. Las minutas siempre son solo las propias. */
export const sectionScopes: Partial<Record<Section, Scope>> = { contacts: "talent", agenda_week: "night", requests: "own" };
export const fieldChoices: Record<SensitiveField, Access[]> = { income: ["none", "agenda", "all"], phone: ["none", "talent", "all"], account: ["none", "all"], clabe: ["none", "all"] };
/** Settings es solo de Super admin: quien lo tuviera podría darse cualquier permiso. */
export const editableSections = SECTIONS.filter((s) => s !== "settings");

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

/** Deja solo secciones, acciones y alcances que existen. Cualquier acción incluye ver. */
export function cleanAccess(input: unknown): { sections: Partial<Record<Section, Grant>>; fields: Partial<Record<SensitiveField, Access>> } {
  const raw = isObject(input) ? input : {}, s = isObject(raw.sections) ? raw.sections : {}, f = isObject(raw.fields) ? raw.fields : {};
  const sections: Partial<Record<Section, Grant>> = {}, fields: Partial<Record<SensitiveField, Access>> = {};
  for (const section of editableSections) {
    const grant = s[section];
    if (!isObject(grant) || !Array.isArray(grant.actions)) continue;
    const wanted = grant.actions;
    const actions = ACTIONS.filter((a) => wanted.includes(a) || (a === "view" && ACTIONS.some((x) => wanted.includes(x))));
    const scope = section === "minutes" ? "own" : grant.scope === sectionScopes[section] ? sectionScopes[section] : undefined;
    sections[section] = { actions, ...(scope && { scope }) };
  }
  for (const [key, choices] of Object.entries(fieldChoices) as [SensitiveField, Access[]][]) if (choices.includes(f[key] as Access)) fields[key] = f[key] as Access;
  return { sections, fields };
}
/** Sin nada que cambiar, no hay excepción. */
export function cleanOverrides(input: unknown): Overrides | undefined {
  const { sections, fields } = cleanAccess(input);
  const out = { ...(Object.keys(sections).length && { sections }), ...(Object.keys(fields).length && { fields }) };
  return Object.keys(out).length ? out : undefined;
}

export const hasAdmin = (users: User[], levels: Level[]) => users.some((u) => {
  const level = levels.find((l) => l.id === u.levelId);
  const who: PermissionHolder | undefined = level && { level, overrides: u.overrides };
  return u.active && u.levelId === "super_admin" && !!who && access(who, "settings", "edit") === "all";
});
