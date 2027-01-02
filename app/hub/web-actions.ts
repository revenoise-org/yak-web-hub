"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { discardPage, publishPage, restorePage, saveBlockData, saveMedia, savePage, saveSeo, type EditorResult, type SeoResult } from "@/lib/data/editor";
import { saveRequestLimit } from "@/lib/data/appearance";
import { addComment, createRequest, markRead, REQUEST_STATUSES, setRequestStatus, setTableStatus, TABLE_STATUSES } from "@/lib/data/hub-web";
import { pullFromCloudbeds, pullRoomPhotos } from "@/lib/data/house";
import { translateWeb, type TranslateResult } from "@/lib/data/translate";
import { filesFrom, startUploads, type UploadFor } from "@/lib/data/uploads";
import type { MediaFile } from "@/lib/data/types";
import type { MediaError } from "@/lib/web/media-rules";

/** Los permisos se revisan en lib/data, dentro de cada función. */
const text = (form: FormData, key: string, max: number) => String(form.get(key) ?? "").trim().slice(0, max);

export type RequestState = { error?: "title" | "files"; title?: string; description?: string };

export async function sendRequest(_: RequestState, form: FormData): Promise<RequestState> {
  const title = text(form, "title", 150), description = text(form, "description", 5000);
  if (!title) return { error: "title", title, description };
  const files = await filesFrom(form, "files");
  const result = await createRequest({ title, description, files });
  if ("error" in result) return { error: "files", title, description };
  redirect(`/web/requests/${result.id}`);
}

export async function sendComment(requestId: string, form: FormData) {
  const comment = text(form, "comment", 3000);
  if (!comment) return;
  await addComment(String(requestId), comment);
  refresh();
}

export async function changeRequestStatus(id: string, value: string): Promise<"limit" | void> {
  const status = REQUEST_STATUSES.find((s) => s === value);
  if (!status) return;
  const result = await setRequestStatus(String(id), status);
  refresh();
  return result;
}

export async function saveRequestLimitAction(value: string): Promise<boolean> {
  const saved = await saveRequestLimit(value);
  if (saved) refresh();
  return saved;
}

export async function changeTableStatus(id: string, value: string) {
  const status = TABLE_STATUSES.find((s) => s === value);
  if (!status) return;
  await setTableStatus(String(id), status);
  refresh();
}

export async function readNotifications(id?: string) {
  await markRead(id === undefined ? undefined : String(id));
  refresh();
}

export const saveDraftAction = async (slug: string, rev: number, page: unknown): Promise<EditorResult> => savePage(slug, rev, page);
export const publishAction = async (slug: string, rev: number): Promise<EditorResult> => publishPage(slug, rev);
export const discardAction = async (slug: string, rev: number): Promise<EditorResult> => discardPage(slug, rev);
export const restoreAction = async (slug: string, rev: number, version: string): Promise<EditorResult> => restorePage(slug, rev, version);

export const startUploadsAction = async (purpose: UploadFor, sizes: number[]) => startUploads(purpose, Array.isArray(sizes) ? sizes.map(Number) : []);

export async function uploadMedia(form: FormData): Promise<MediaFile | { error: MediaError }> {
  const [file] = await filesFrom(form, "file");
  return file ? saveMedia(file, String(form.get("about") ?? "").slice(0, 120)) : { error: "type" };
}

export const saveHouseAction = async (slug: string, rev: number, block: unknown): Promise<EditorResult> => saveBlockData(String(slug), rev, block);
export const saveSeoAction = async (slug: string, rev: number, page: unknown): Promise<SeoResult> => saveSeo(String(slug), rev, page);
export const pullAction = async (tab: string) => pullFromCloudbeds(tab === "rooms" ? "rooms" : "house");
export const pullPhotosAction = async (roomId: string) => pullRoomPhotos(String(roomId));
export const translateAction = async (texts: unknown): Promise<TranslateResult> => translateWeb(texts);
