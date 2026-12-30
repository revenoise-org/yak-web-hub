import type { Section } from "@/lib/permissions/types";
import type { FormId, OptionKey } from "./forms";

/** Listas desplegables que el equipo arma a su gusto: se agrega desde el mismo menú y se administran en Settings → Listas. */
export interface ListDef { key: OptionKey; form: FormId; /** Quien puede crear aquí también puede agregar opciones. */ section: Section }
export const LISTS = [
  { key: "linkCategories", form: "link_category", section: "links" },
  { key: "categories", form: "category", section: "contacts" },
  { key: "contactStatuses", form: "contact_status", section: "contacts" },
  { key: "types", form: "event_type", section: "agenda_events" },
  { key: "genres", form: "genre", section: "agenda_events" },
  { key: "themes", form: "theme", section: "agenda_events" },
  { key: "dresscodes", form: "dresscode", section: "agenda_events" },
] as const satisfies readonly ListDef[];
export type ListForm = (typeof LISTS)[number]["form"];
export const listOf = (form: unknown) => LISTS.find((l) => l.form === form);
/** Listas simples: viven juntas en la colección "lists". */
export const SIMPLE_LISTS = ["link_category", "contact_status"] as const;
export type SimpleList = (typeof SIMPLE_LISTS)[number];
export const TONES = ["neutral", "strong", "laguna", "arena", "outline"] as const;
export type ListTone = (typeof TONES)[number];
