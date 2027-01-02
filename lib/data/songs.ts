import "server-only";
import { randomUUID } from "node:crypto";
import { detectAudio } from "@/lib/files";
import { cleanDuration, cleanSong, SONG_RULES, type FlyerSong, type SongChoice } from "@/lib/flyers/songs";
import { can } from "@/lib/permissions/check";
import { saveAttachments } from "./attachments";
import { audit } from "./audit";
import { getStored, putFile, removeStored, signedUrl } from "./files";
import { authorize, requireViewer } from "./index";
import { store, systemStore } from "./store";
import type { Attachment, Id } from "./types";

/** Para hacer flyers basta ver la semana: no lleva la licencia ni el comprobante. */
export async function listSongChoices(): Promise<SongChoice[]> {
  await authorize("agenda_week", "view");
  return (await systemStore.read("songs")).map(({ id, name, mood, startAt, duration }) => ({ id, name, mood, startAt, duration }));
}
export async function listSongs(): Promise<FlyerSong[]> {
  await authorize("settings", "edit");
  return (await store.read("songs")).toSorted((a, b) => a.name.localeCompare(b.name));
}

export type SongError = "type" | "size" | "length" | "proof" | "fields" | "full";
export async function addSong(input: unknown, seconds: unknown, file?: File, proof?: File): Promise<{ ok: true } | { error: SongError }> {
  const { user } = await authorize("settings", "edit"), duration = cleanDuration(seconds);
  if (!duration) return { error: "length" };
  const fields = cleanSong(input, duration);
  if (!fields) return { error: "fields" };
  if (!file || file.size > SONG_RULES.maxUpload) return { error: file ? "size" : "type" };
  const data = Buffer.from(await file.arrayBuffer()), type = detectAudio(data);
  if (!type) return { error: "type" };
  if ((await store.read("songs")).length >= SONG_RULES.max) return { error: "full" };
  const saved = proof && (await saveAttachments([proof]));
  if (!saved) return { error: "proof" };
  const info: Attachment = { id: randomUUID(), name: file.name.slice(0, 120), type, size: file.size };
  await putFile("attachments", info.id, data, type);
  await store.update("songs", (rows) => [...rows, { id: randomUUID(), ...fields, duration, file: info, proof: saved[0], createdAt: new Date().toISOString() }]);
  await audit(user.id, "section_created", "agenda_week");
  return { ok: true };
}
export async function saveSong(id: Id, input: unknown): Promise<boolean> {
  const { user } = await authorize("settings", "edit"), old = (await store.read("songs")).find((s) => s.id === id), fields = old && cleanSong(input, old.duration);
  if (!fields) return false;
  await store.update("songs", (rows) => rows.map((s) => (s.id === id ? { ...s, ...fields } : s)));
  await audit(user.id, "section_changed", "agenda_week");
  return true;
}
export async function deleteSong(id: Id): Promise<void> {
  const { user } = await authorize("settings", "edit");
  let gone: FlyerSong | undefined;
  await store.update("songs", (rows) => rows.filter((s) => (s.id === id ? ((gone = s), false) : true)));
  if (!gone) return;
  await Promise.all([gone.file.id, gone.proof.id].map((f) => removeStored("attachments", f)));
  await audit(user.id, "section_deleted", "agenda_week");
}

/** La canción, para quien ve la semana; el comprobante, solo para Super admin. En internet se entrega con una dirección que vence en un minuto. */
export async function openSong(id: Id, proof: boolean): Promise<{ info: Attachment; url: string | null; data: Buffer | null } | null> {
  const viewer = await requireViewer();
  if (!(proof ? can(viewer, "settings", "edit") : can(viewer, "agenda_week", "view"))) return null;
  const song = (await systemStore.read("songs")).find((s) => s.id === id), info = song && (proof ? song.proof : song.file);
  if (!info) return null;
  const url = await signedUrl("attachments", info.id, proof ? info.name : undefined);
  return { info, url, data: url ? null : await getStored("attachments", info.id) };
}
