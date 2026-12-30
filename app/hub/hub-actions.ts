"use server";

import { refresh } from "next/cache";
import { deleteGoals, deleteSlot, duplicateWeek, publishWeek, reorderSlot, saveGoals, savePublicSettings, saveSlot, setVolunteers } from "@/lib/data/agenda";
import { deleteRecord, getBank, saveRecord } from "@/lib/data/records";

/** Los permisos y los datos se revisan en lib/data, dentro de cada función. */
async function then<T>(work: Promise<T>): Promise<T> {
  const result = await work;
  refresh();
  return result;
}
const idOrNull = (id: string | null) => (id === null ? null : String(id));

export const saveRecordAction = async (form: string, id: string | null, values: unknown) => then(saveRecord(form, idOrNull(id), values));
export const deleteRecordAction = async (form: string, id: string) => then(deleteRecord(form, String(id)));
export const loadBankAction = async (id: string) => getBank(String(id));

export const saveSlotAction = async (id: string | null, slot: unknown, result?: unknown) => then(saveSlot(idOrNull(id), slot, result));
export const deleteSlotAction = async (id: string) => then(deleteSlot(String(id)));
export const reorderSlotAction = async (id: string, to: number) => then(reorderSlot(String(id), to));
export const publishWeekAction = async (startsOn: string) => then(publishWeek(startsOn));
export const duplicateWeekAction = async (from: string, to: string, replace: boolean) => then(duplicateWeek(from, to, replace === true));
export async function publicSettingAction(key: "showPrices" | "showStatus" | "showPromos", value: boolean) {
  if (!["showPrices", "showStatus", "showPromos"].includes(key)) return;
  await then(savePublicSettings({ [key]: value === true }));
}

export const saveGoalsAction = async (startsOn: string, goals: unknown, alsoWeeks?: number) => then(saveGoals(startsOn, goals, alsoWeeks));
export const deleteGoalsAction = async (startsOn: string) => then(deleteGoals(startsOn));
export const volunteersAction = async (startsOn: string, actual?: number) => then(setVolunteers(startsOn, actual));
