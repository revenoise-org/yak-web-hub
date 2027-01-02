"use server";

import { isRibbonTone } from "@/lib/hub/ribbon";
import { refresh } from "next/cache";
import { cookies, headers } from "next/headers";
import { randomUUID } from "node:crypto";
import { deleteGoals, deleteSlot, deleteSlots, duplicateWeek, publishWeek, repeatEvent, saveGoals, savePublicSettings, saveShownField, saveSlot, setSlotsStatus, setVolunteers } from "@/lib/data/agenda";
import { addLogo, deleteLogo } from "@/lib/data/docs";
import { flyersInDrive, openFlyerUpload, removeDriveLink, startDriveLink } from "@/lib/data/flyer-drive";
import { saveFlyerQr, saveFlyerSettings } from "@/lib/data/flyers";
import { addSong, deleteSong, saveSong } from "@/lib/data/songs";
import { saveInnovationCosts } from "@/lib/data/innovation";
import { filesFrom } from "@/lib/data/uploads";
import { hubOrigin } from "@/lib/routing";
import { DRIVE_STATE, driveReturn } from "@/lib/hub/drive-link";
import { MAX_BULK } from "@/lib/hub/forms";
import { addOption, changeRecords, deleteRecord, deleteRecords, getBank, saveField, saveRecord } from "@/lib/data/records";
import { commentPost, publish, removeFromWall } from "@/lib/data/wall";

/** Los permisos y los datos se revisan en lib/data, dentro de cada función. */
async function then<T>(work: Promise<T>): Promise<T> {
  const result = await work;
  refresh();
  return result;
}
const idOrNull = (id: string | null) => (id === null ? null : String(id));

export const saveRecordAction = async (form: string, id: string | null, values: unknown) => then(saveRecord(form, idOrNull(id), values));
export const saveFieldAction = async (form: string, id: string, key: string, value: unknown) => then(saveField(String(form), String(id), String(key), value));
export const deleteRecordAction = async (form: string, id: string) => then(deleteRecord(form, String(id)));
/** Varios a la vez. Lo que llega del navegador se limpia aquí; cada permiso se revisa en lib/data. */
const idList = (ids: unknown) => (Array.isArray(ids) ? ids.slice(0, MAX_BULK).map(String) : []);
export const deleteRecordsAction = async (form: string, ids: string[]) => then(deleteRecords(String(form), idList(ids)));
export const changeRecordsAction = async (form: string, ids: string[], key: string, value: unknown) => then(changeRecords(String(form), idList(ids), String(key), value));
export const addOptionAction = async (list: string, name: string) => then(addOption(String(list), String(name)));
export const loadBankAction = async (id: string) => getBank(String(id));

export const saveSlotAction = async (id: string | null, slot: unknown, result?: unknown) => then(saveSlot(idOrNull(id), slot, result));
export const repeatEventAction = async (event: unknown, repeat: unknown) => then(repeatEvent(event, repeat));
export const deleteSlotAction = async (id: string) => then(deleteSlot(String(id)));
export const deleteSlotsAction = async (ids: string[]) => then(deleteSlots(idList(ids)));
export const slotsStatusAction = async (ids: string[], status: string) => then(setSlotsStatus(idList(ids), String(status)));
export const publishWeekAction = async (startsOn: string) => then(publishWeek(startsOn));
export const duplicateWeekAction = async (from: string, to: string, replace: boolean) => then(duplicateWeek(from, to, replace === true));
export async function publicSettingAction(key: "showPrices" | "showStatus" | "showPromos" | "showRibbon", value: boolean) {
  if (!["showPrices", "showStatus", "showPromos", "showRibbon"].includes(key)) return;
  await then(savePublicSettings({ [key]: value === true }));
}
export const shownFieldAction = async (place: "card" | "web", field: string, on: boolean) => then(saveShownField(place, field, on === true));
export const ribbonToneAction = async (tone: string) => { if (isRibbonTone(tone)) await then(savePublicSettings({ ribbonTone: tone })); };

export const saveGoalsAction = async (startsOn: string, goals: unknown, alsoWeeks?: number) => then(saveGoals(startsOn, goals, alsoWeeks));
export const deleteGoalsAction = async (startsOn: string) => then(deleteGoals(startsOn));
export const volunteersAction = async (startsOn: string, actual?: number) => then(setVolunteers(startsOn, actual));

export const publishAction = async (text: string) => then(publish(String(text)));
export const commentAction = async (postId: string, text: string) => then(commentPost(String(postId), String(text)));
export const removeWallAction = async (kind: "post" | "comment", id: string) => then(removeFromWall(kind === "post" ? "post" : "comment", String(id)));

export async function addLogoAction(_: unknown, form: FormData): Promise<{ ok: boolean; name: string }> {
  const name = String(form.get("name") ?? ""), [file] = await filesFrom(form, "file");
  const ok = !!file && (await addLogo(name, file));
  if (ok) refresh();
  return { ok, name: ok ? "" : name };
}
export const deleteLogoAction = async (id: string) => then(deleteLogo(String(id)));

export const saveFlyersAction = async (settings: unknown) => then(saveFlyerSettings(settings));
export async function uploadFlyerQrAction(form: FormData) {
  const [file] = await filesFrom(form, "file");
  return file ? saveFlyerQr(file) : { error: "type" as const };
}

export const flyersInDriveAction = async (startsOn: string, flat: boolean) => flyersInDrive(String(startsOn), flat === true);
export async function openFlyerUploadAction(startsOn: string, key: string, file: string, print: string, size: number, flat: boolean) {
  const h = await headers();
  // Google solo acepta que termine la subida la misma dirección que la empezó.
  return openFlyerUpload(String(startsOn), String(key), String(file), String(print), Number(size), h.get("origin") ?? hubOrigin(h.get("host")), flat === true);
}
/** Da la ventana de Google y deja una marca de 10 minutos para reconocer el regreso. */
export async function connectDriveAction() {
  const origin = hubOrigin((await headers()).get("host")), state = randomUUID(), made = await startDriveLink(driveReturn(origin), state);
  if ("url" in made) (await cookies()).set(DRIVE_STATE, state, { httpOnly: true, sameSite: "lax", secure: origin.startsWith("https"), path: "/google/drive", maxAge: 600 });
  return made;
}
export const disconnectDriveAction = async () => removeDriveLink();

export async function addSongAction(form: FormData, fields: unknown, seconds: number) {
  const [song] = await filesFrom(form, "song");
  return then(addSong(fields, seconds, song));
}
export const saveSongAction = async (id: string, fields: unknown) => then(saveSong(String(id), fields));
export const deleteSongAction = async (id: string) => then(deleteSong(String(id)));

export async function saveInnovationAction(costs: unknown): Promise<boolean> {
  const saved = await saveInnovationCosts(costs);
  if (saved) refresh();
  return saved;
}
