/** Permisos: sección + acción, más campos sensibles. En la fase 8 estas mismas reglas pasan a la base (RLS). */
export const ACTIONS = ["view", "create", "edit", "delete"] as const;
export type Action = (typeof ACTIONS)[number];

export const SECTIONS = [
  "home", "branding", "links", "contacts", "minutes", "metrics",
  "agenda_week", "agenda_activities", "agenda_events", "agenda_promos", "agenda_results",
  "operations", "requests", "table_reservations", "web_editor", "reports", "lists", "keys", "monitoring", "settings", "wall",
] as const;
export type Section = (typeof SECTIONS)[number];

export const SENSITIVE_FIELDS = ["income", "phone", "account", "clabe"] as const;
export type SensitiveField = (typeof SENSITIVE_FIELDS)[number];

/** Parte de una sección: solo lo propio, solo talento, solo eventos nocturnos, solo la agenda. */
export type Scope = "own" | "talent" | "night" | "agenda";
/** Alcance de un permiso. Si no es "all" ni "none", hay que filtrar los registros. */
export type Access = "none" | "all" | Scope;

export interface Grant {
  actions: readonly Action[];
  scope?: Scope;
}

export type LevelId =
  | "super_admin" | "admin_yak" | "staff" | "activities_manager" | "dj_manager" | "volunteer" | "read_only";

export interface Level {
  id: LevelId;
  sections: Partial<Record<Section, Grant>>;
  fields: Partial<Record<SensitiveField, Access>>;
}

/** Excepciones de una persona. Lo que aparece aquí reemplaza lo que dice su nivel. */
export interface Overrides {
  sections?: Partial<Record<Section, Grant>>;
  fields?: Partial<Record<SensitiveField, Access>>;
}

export interface PermissionHolder {
  level: Level;
  overrides?: Overrides;
  /** Módulos apagados en todo el Hub. Quitan pantallas, no permisos. */
  off?: string[];
}
