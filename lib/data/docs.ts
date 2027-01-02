import "server-only";
import { randomUUID } from "node:crypto";
import { can } from "@/lib/permissions/check";
import { readAttachmentFile, saveAttachments } from "./attachments";
import { removeStored } from "./files";
import { getAttachment } from "./hub-web";
import { calendar, isSample } from "@/lib/integrations";
import { brandFiles, openBrandFile, type BrandFolder } from "@/lib/integrations/drive";
import { builtInLogos, builtInSubBrands, groupLogos, groupSubBrands, type OfficialLogo, type SubBrand } from "@/lib/hub/brand-files";
import { audit } from "./audit";
import { authorize, requireViewer } from "./index";
import { addableLists, getChoices } from "./records";
import { peopleFor } from "./people";
import { store } from "./store";
import type { Attachment, HubLang, Id } from "./types";

/** Branding, links y minutas. Links y minutas se guardan con lib/data/records.ts. */
export async function getBranding() {
  const viewer = await authorize("branding", "view");
  const [logos, official] = await Promise.all([store.read("brandFiles"), officialFiles()]);
  return { logos, official, can: { create: can(viewer, "branding", "create"), delete: can(viewer, "branding", "delete") } };
}

/** De Drive si está conectado; si no, o si falla, los que vienen con el Hub. */
async function officialFiles(base = "/files/brand"): Promise<{ from: "drive" | "hub" | "failed"; logos: OfficialLogo[]; areas: SubBrand[]; /** `hub`: en Drive todavía no hay sub-marcas. */ areasFrom: "drive" | "hub" | "failed"; /** Solo desde Drive. */ fonts: { name: string; href: string }[] }> {
  const builtIn = () => ({ logos: builtInLogos(), areas: builtInSubBrands(), fonts: [] });
  try {
    const files = await brandFiles();
    if (!files) return { from: "hub", areasFrom: "hub", ...builtIn() };
    const href = (name: string) => `${base}/${encodeURIComponent(name)}`, inside = (...folders: BrandFolder[]) => files.filter((f) => folders.includes(f.folder)).map((f) => f.name);
    const logos = groupLogos(inside("SVG", "PNG", "PDF_imprenta"), href), areas = groupSubBrands(inside("Submarcas"), href);
    if (!logos.length) return { from: "failed", areasFrom: "failed", ...builtIn() };
    return { from: "drive", logos, areas: areas.length ? areas : builtInSubBrands(), areasFrom: areas.length ? "drive" : "hub", fonts: inside("Tipografia").sort((a, b) => Number(/italic/i.test(a)) - Number(/italic/i.test(b)) || a.localeCompare(b)).map((name) => ({ name, href: href(name) })) };
  } catch (e) {
    console.error("No se pudo leer la carpeta de marca", e instanceof Error ? e.name : "");
    return { from: "failed", areasFrom: "failed", ...builtIn() };
  }
}
/** Se busca por nombre dentro de la carpeta oficial: nunca abre otro archivo de Drive. */
export async function getOfficialFile(name: string) {
  const viewer = await requireViewer();
  if (!can(viewer, "branding", "view")) return null;
  return openOfficial(name);
}
async function openOfficial(name: string) {
  const file = (await brandFiles())?.find((f) => f.name === name);
  return file ? openBrandFile(file.id) : null;
}
/** Brandbook para externos: sin sesión, solo los archivos de marca que ya son públicos. Nada de lo que sube el equipo. */
export async function getPublicBrand(lang: HubLang) {
  const { logos, areas, fonts } = await officialFiles(`/${lang}/brandbook/files`);
  return { logos, areas, fonts };
}
export const getPublicBrandFile = openOfficial;

/** `false`: no es PNG, JPG, WebP o PDF, o pesa más de 8 MB. */
export async function addLogo(name: string, file: File): Promise<boolean> {
  const { user } = await authorize("branding", "create");
  if (!name.trim() || !file.size) return false;
  const saved = await saveAttachments([file]);
  if (!saved) return false;
  await store.update("brandFiles", (rows) => [...rows, { id: randomUUID(), name: name.trim().slice(0, 100), file: saved[0], createdAt: new Date().toISOString() }]);
  await audit(user.id, "section_created", "branding");
  return true;
}
export async function deleteLogo(id: Id): Promise<void> {
  const { user } = await authorize("branding", "delete");
  let gone: Id | undefined;
  await store.update("brandFiles", (rows) => rows.filter((r) => (r.id === id ? ((gone = r.file.id), false) : true)));
  if (gone) await removeStored("attachments", gone);
  if (gone) await audit(user.id, "section_deleted", "branding");
}

/** Un logo o un adjunto de solicitud, según lo que la persona puede ver. */
export async function getFile(id: Id): Promise<{ info: Attachment; data: Buffer } | null> {
  const viewer = await requireViewer();
  const logo = can(viewer, "branding", "view") ? (await store.read("brandFiles")).find((b) => b.id === id)?.file : undefined;
  if (logo) return { info: logo, data: await readAttachmentFile(logo.id) };
  return can(viewer, "requests", "view") ? getAttachment(id) : null;
}

export async function listLinks() {
  const viewer = await authorize("links", "view");
  const [links, lists] = await Promise.all([store.read("links"), store.read("lists")]);
  return { choices: await getChoices(viewer.preference.lang), addable: await addableLists(), links: links.sort((a, b) => a.title.localeCompare(b.title)), categories: lists.filter((x) => x.list === "link_category"), can: { create: can(viewer, "links", "create"), edit: can(viewer, "links", "edit"), delete: can(viewer, "links", "delete") } };
}

/** Plantillas de mensajes: las ve y las cambia quien puede con Links. */
export async function listMessages() {
  const viewer = await authorize("links", "view");
  return { messages: (await store.read("messages")).toSorted((a, b) => a.title.localeCompare(b.title)), can: { create: can(viewer, "links", "create"), edit: can(viewer, "links", "edit"), delete: can(viewer, "links", "delete") } };
}

/** Solo las reuniones donde está la persona, sin importar su nivel. */
export async function listMinutes() {
  const viewer = await authorize("minutes", "view");
  const [rows, people, events] = await Promise.all([store.read("meetings"), peopleFor("minutes"), calendar.events(viewer.user.id)]);
  return {
    events, calendarSample: await isSample("google_calendar"),
    minutes: rows.filter((m) => m.attendeeIds.includes(viewer.user.id)).sort((a, b) => `${b.date} ${b.startTime}`.localeCompare(`${a.date} ${a.startTime}`)),
    people, me: viewer.user.id, can: { create: can(viewer, "minutes", "create"), edit: can(viewer, "minutes", "edit"), delete: can(viewer, "minutes", "delete") },
  };
}

/** Una minuta con lo necesario para editarla. `null`: no existe o la persona no estuvo ahí. */
export async function getMinute(id: Id) {
  const { minutes, ...rest } = await listMinutes();
  const minute = minutes.find((m) => m.id === id);
  return minute ? { minute, ...rest } : null;
}
