"use server";

import { isRibbonTone } from "@/lib/hub/ribbon";
import { refresh } from "next/cache";
import { deleteGoals, deleteSlot, duplicateWeek, publishWeek, reorderSlot, saveGoals, savePublicSettings, saveSlot, setVolunteers } from "@/lib/data/agenda";
import { addLogo, deleteLogo } from "@/lib/data/docs";
import { filesFrom } from "@/lib/data/uploads";
import { addOption, deleteRecord, getBank, saveField, saveRecord } from "@/lib/data/records";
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
export const addOptionAction = async (list: string, name: string) => then(addOption(String(list), String(name)));
export const loadBankAction = async (id: string) => getBank(String(id));

export const saveSlotAction = async (id: string | null, slot: unknown, result?: unknown) => then(saveSlot(idOrNull(id), slot, result));
export const deleteSlotAction = async (id: string) => then(deleteSlot(String(id)));
export const reorderSlotAction = async (id: string, to: number) => then(reorderSlot(String(id), to));
export const publishWeekAction = async (startsOn: string) => then(publishWeek(startsOn));
export const duplicateWeekAction = async (from: string, to: string, replace: boolean) => then(duplicateWeek(from, to, replace === true));
export async function publicSettingAction(key: "showPrices" | "showStatus" | "showPromos" | "showRibbon", value: boolean) {
  if (!["showPrices", "showStatus", "showPromos", "showRibbon"].includes(key)) return;
  await then(savePublicSettings({ [key]: value === true }));
}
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
