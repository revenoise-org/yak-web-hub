"use server";

import { refresh } from "next/cache";
import { headers } from "next/headers";
import { saveAppearance, saveBrandImage, saveModules } from "@/lib/data/appearance";
import { removeKey, removeOwnKey, saveKey, saveOwnKey, testOwnKey } from "@/lib/data/keys";
import { checkConnection, checkServices, saveAlerts } from "@/lib/data/monitoring";
import { measureSite } from "@/lib/data/quality";
import { confirmSecurity } from "@/lib/data/security";
import { createReport, deleteReport } from "@/lib/data/reports";
import { saveTracking, testTracking } from "@/lib/data/tracking";
import { filesFrom } from "@/lib/data/uploads";
import { BRAND_IMAGES } from "@/lib/hub/appearance";
import { cancelInvitation, invite, listLevels, resetLevel, restoreSamples, saveLevel, saveUser } from "@/lib/data/settings";

/** El permiso se revisa en lib/data, dentro de cada función. */
async function then<T>(work: Promise<T>): Promise<T> {
  const result = await work;
  refresh();
  return result;
}
export async function uploadBrandImageAction(form: FormData, kind: string) {
  const [file] = await filesFrom(form, "file"), use = BRAND_IMAGES.find((k) => k === kind);
  return file && use ? saveBrandImage(file, use) : { error: "type" as const };
}
export const saveModulesAction = async (off: unknown) => then(saveModules(off));
export const saveAppearanceAction = async (look: unknown) => then(saveAppearance(look));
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
export const checkServicesAction = async () => then(checkServices());
export const measureSiteAction = async () => then(measureSite((await headers()).get("host")));
export const confirmSecurityAction = async (id: string) => then(confirmSecurity(String(id)));
export const saveAlertsAction = async (rules: unknown) => then(saveAlerts(rules));
export const saveKeyAction = async (name: string, value: string) => then(saveKey(String(name), value));
export const removeKeyAction = async (name: string) => then(removeKey(String(name)));
export const saveOwnKeyAction = async (value: string) => then(saveOwnKey(value));
export const removeOwnKeyAction = async () => then(removeOwnKey());
export const testOwnKeyAction = async () => testOwnKey();
export const createReportAction = async (dashboard: string, query: Record<string, string>, question: string) => createReport(String(dashboard), query, String(question));
export const deleteReportAction = async (id: string) => then(deleteReport(String(id)));
export const saveTrackingAction = async (values: unknown) => then(saveTracking(values));
export const testTrackingAction = async (channel: string) => testTracking(channel === "tiktok" ? "tiktok" : "meta");
