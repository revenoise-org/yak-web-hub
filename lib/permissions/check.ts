import type { Access, Action, Grant, PermissionHolder, Section, SensitiveField } from "./types";

export function grantFor(who: PermissionHolder, section: Section): Grant | undefined {
  return who.overrides?.sections?.[section] ?? who.level.sections[section];
}

/** Alcance con el que se puede hacer la acción. Úsalo al leer o guardar registros. */
export function access(who: PermissionHolder, section: Section, action: Action): Access {
  const grant = grantFor(who, section);
  if (!grant?.actions.includes("view") || !grant.actions.includes(action)) return "none";
  return grant.scope ?? "all";
}

/** Sí o no, para menús y pantallas. Para registros usa `access`, que dice si hay que filtrar. */
export function can(who: PermissionHolder, section: Section, action: Action): boolean {
  return access(who, section, action) !== "none";
}

export function fieldAccess(who: PermissionHolder, field: SensitiveField): Access {
  return who.overrides?.fields?.[field] ?? who.level.fields[field] ?? "none";
}

export function canSeeField(who: PermissionHolder, field: SensitiveField): boolean {
  return fieldAccess(who, field) !== "none";
}
