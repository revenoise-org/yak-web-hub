"use server";

import { refresh } from "next/cache";
import { cancelInvitation, checkConnection, invite, listLevels, resetLevel, restoreSamples, saveLevel, saveUser } from "@/lib/data/settings";

/** Solo Super admin: el permiso se revisa en lib/data/settings.ts, dentro de cada función. */
async function then<T>(work: Promise<T>): Promise<T> {
  const result = await work;
  refresh();
  return result;
}
export const saveUserAction = async (id: string, change: unknown) => then(saveUser(String(id), change));
export const inviteAction = async (email: string, level: string) => then(invite(String(email), String(level)));
export const cancelInvitationAction = async (id: string) => then(cancelInvitation(String(id)));
export const saveLevelAction = async (id: string, value: unknown) => then(saveLevel(String(id), value));
export async function resetLevelAction(id: string) {
  await then(resetLevel(String(id)));
  const { sections, fields } = (await listLevels()).levels.find((l) => l.id === id)!;
  return { sections, fields };
}
export const checkConnectionAction = async (id: string) => then(checkConnection(String(id)));
export const restoreSamplesAction = async () => then(restoreSamples());
