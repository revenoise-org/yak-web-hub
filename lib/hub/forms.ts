import type { Hours, Localized } from "@/lib/data/types";
import { cleanPhone, isPhone } from "@/lib/phone";
import { cleanTime, isTime } from "@/lib/time";
import { isDate } from "@/lib/web/booking";
import { cleanText, safeUrl } from "@/lib/web/edit";
import { asOneText, oneText } from "@/lib/web/localized";

/** Un solo lugar define cada formulario del Hub: de aquí salen la pantalla y la revisión en el servidor. */
export type FieldType = "text" | "long" | "localized" | "localized_long" | "time" | "times" | "date" | "money" | "url" | "tel" | "email" | "select" | "days" | "check" | "clabe" | "account" | "people" | "lines" | "tags" | "percent" | "count";
export interface FieldDef { key: string; type: FieldType; required?: true; /** Lista de opciones. */ from?: OptionKey; /** Solo se pide si la categoría es talento. */ talentOnly?: true; /** Cuántas letras caben. */ max?: number }
export type OptionKey = "talents" | "webItems" | "colors" | "types" | "genres" | "themes" | "dresscodes" | "categories" | "kinds" | "people" | "linkCategories" | "contactStatuses" | "tones" | "tags" | "calendar";
export type Options = Partial<Record<OptionKey, string[]>>;

const f = (key: string, type: FieldType, extra: Partial<FieldDef> = {}): FieldDef => ({ key, type, ...extra });
const must = { required: true } as const;
const times = [f("startTime", "time", must), f("endTime", "time", must)];
const prices = [f("guestPrice", "money"), f("externalPrice", "money")];
const web = f("webItemId", "select", { from: "webItems" });
const notes = f("internalNotes", "long");
const catalog = [f("name", "text", must), f("description", "localized_long"), notes];
const listItem = [f("nameEs", "text", must), f("nameEn", "text", must), f("tone", "select", { from: "tones" })];
const talent = { talentOnly: true } as const;

export const forms = {
  activity: [f("name", "localized", must), f("description", "localized_long"), ...times, ...prices, f("talentId", "select", { from: "talents" }), f("color", "select", { from: "colors" }), web, notes],
  event: [
    f("typeId", "select", { from: "types", ...must }), f("name", "text", must), f("date", "date"), f("genreId", "select", { from: "genres" }), f("talentId", "select", { from: "talents" }), f("warmUpId", "select", { from: "talents" }),
    ...times, ...prices, f("themeId", "select", { from: "themes" }), f("dresscodeId", "select", { from: "dresscodes" }), f("mediaUrl", "url"), web, f("description", "localized_long"), notes,
  ],
  genre: catalog, event_type: catalog, theme: catalog, dresscode: catalog,
  promo: [f("name", "localized", must), f("description", "localized_long"), ...times, f("moreTimes", "times"), f("deal", "text", { max: 12 }), f("price", "money"), f("days", "days"), f("validFrom", "date"), f("validTo", "date"), f("internalTerms", "long"), f("active", "check")],
  contact: [
    f("categoryId", "select", { from: "categories", ...must }), f("statusId", "select", { from: "contactStatuses" }), f("firstName", "text", must), f("lastName", "text"), f("phone", "tel"), f("email", "email"),
    f("stageName", "text", talent), f("country", "text", talent), f("instagram", "url", talent), f("mixesUrl", "url", talent),
    f("bank", "text"), f("account", "account"), f("clabe", "clabe"), f("notes", "long"),
  ],
  category: [f("nameEs", "text", must), f("nameEn", "text", must), f("kind", "select", { from: "kinds", ...must })],
  slot: [f("date", "date", must), ...times, ...prices, notes],
  result: [f("guestPax", "money"), f("externalPax", "money"), f("revenue", "money"), f("evidenceUrl", "url")],
  link_category: listItem, contact_status: listItem,
  minute: [f("calendarEventId", "select", { from: "calendar" }), f("title", "text", must), f("date", "date", must), f("startTime", "time", must), f("attendeeIds", "people", { from: "people" }), f("topics", "lines"), f("notes", "long"), f("agreements", "lines")],
  link: [f("title", "text", must), f("url", "url", must), f("categoryId", "select", { from: "linkCategories", ...must }), f("tags", "tags", { from: "tags" })],
  message: [f("title", "text", must), f("message", "long", must)],
  promotion: [f("name", "text", must), f("discount", "percent"), f("minNights", "count"), f("validFrom", "date", must), f("validTo", "date", must), f("code", "text"), f("active", "check"), f("ribbon", "check"), f("webText", "localized"), f("webLink", "url"), f("showUntil", "check"), notes],
} satisfies Record<string, FieldDef[]>;
export type FormId = keyof typeof forms;
/** Lo que se puede cambiar en varios registros a la vez. */
export const BULK_FIELDS: Partial<Record<FormId, readonly string[]>> = {
  activity: ["talentId", "color"], event: ["typeId", "genreId", "talentId", "themeId", "dresscodeId"], promo: ["active"], promotion: ["active", "ribbon"], link: ["categoryId"], contact: ["statusId"],
};
export const MAX_BULK = 500;
/** Horarios extra de una promo: con el principal son 4, lo que se lee bien en un flyer. */
export const MAX_MORE_TIMES = 3;
export const isFormId = (v: unknown): v is FormId => typeof v === "string" && Object.hasOwn(forms, v);

export type FormValue = string | number | boolean | number[] | string[] | Hours[] | Localized | undefined;
export type FormValues = Record<string, FormValue>;

/** Un número de tarjeta tiene 13 a 19 dígitos que cumplen la suma de Luhn. */
export function hasCardNumber(text: string): boolean {
  return (text.match(/\d(?:[ -]?\d){12,18}/g) ?? []).some((run) => {
    const d = run.replace(/\D/g, "");
    if (/^0+$/.test(d)) return false;
    return [...d].reverse().reduce((n, c, i) => { const v = Number(c) * (i % 2 ? 2 : 1); return n + (v > 9 ? v - 9 : v); }, 0) % 10 === 0;
  });
}

const checks: Partial<Record<FieldType, (v: string) => boolean>> = {
  time: isTime, date: isDate, url: (v) => /^https?:\/\//i.test(v) && safeUrl(v), email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  tel: isPhone, clabe: (v) => /^\d{18}$/.test(v), account: (v) => /^[\d\s-]{4,30}$/.test(v) && !hasCardNumber(v), long: (v) => !hasCardNumber(v),
};

/** Entrega solo los campos definidos. `errors` trae los que hay que corregir, en el orden del formulario. */
export function readForm(defs: readonly FieldDef[], input: unknown, options: Options): { data: FormValues; errors: string[] } {
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const data: FormValues = {}, errors: string[] = [];
  for (const { key, type, required, from, max = 500 } of defs) {
    const value = raw[key];
    let out: FormValue, bad = false;
    if (type === "check") out = value === true;
    else if (type === "days") out = [1, 2, 3, 4, 5, 6, 7].filter((d) => Array.isArray(value) && value.includes(d));
    else if (type === "lines") {
      out = String(value ?? "").slice(0, 5000).split("\n").map((x) => x.trim()).filter(Boolean);
      bad = hasCardNumber(out.join("\n"));
    } else if (type === "times") {
      // Un renglón vacío no cuenta; uno a medias o mal escrito se marca.
      const rows = (Array.isArray(value) ? value : []).map((x) => ({ startTime: cleanTime(String(x?.startTime ?? "")), endTime: cleanTime(String(x?.endTime ?? "")) })).filter((x) => x.startTime || x.endTime);
      bad = rows.length > MAX_MORE_TIMES || rows.some((x) => !isTime(x.startTime) || !isTime(x.endTime));
      out = rows.length ? rows : undefined;
    } else if (type === "tags") {
      const seen = new Set<string>();
      out = (Array.isArray(value) ? value : []).map((x) => String(x).trim().replace(/\s+/g, " ").slice(0, 30)).filter((x) => x && !seen.has(x.toLowerCase()) && seen.add(x.toLowerCase())).slice(0, 12);
    } else if (type === "people") {
      out = Array.isArray(value) ? [...new Set(value.map(String))] : [];
      bad = (out as string[]).some((id) => !options[from!]?.includes(id));
    } else if (type === "localized" || type === "localized_long") {
      out = asOneText(oneText(cleanText(value)));
      if (required && !Object.keys(out.values).length) bad = true;
    } else if (type === "money") {
      out = value === undefined || value === null || value === "" ? 0 : Number(value);
      bad = !Number.isFinite(out) || (out as number) < 0 || (out as number) > 1_000_000;
    } else if (type === "percent" || type === "count") {
      out = value === undefined || value === null || value === "" ? 0 : Number(value);
      bad = !Number.isInteger(out) || (out as number) < 0 || (out as number) > (type === "percent" ? 100 : 365) || (!!required && !out);
    } else {
      const typed = typeof value === "string" ? value.trim().slice(0, type === "long" ? 5000 : 500) : "", text = type === "tel" ? cleanPhone(typed) : type === "time" ? cleanTime(typed) : typed;
      out = text || undefined;
      bad = text ? text.length > max && type !== "long" || (type === "select" ? !options[from!]?.includes(text) : checks[type]?.(text) === false) : !!required;
    }
    if (bad) errors.push(key); else data[key] = out;
  }
  return { data, errors };
}
