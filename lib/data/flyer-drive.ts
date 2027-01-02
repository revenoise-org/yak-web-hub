import "server-only";
import { weekStart } from "@/lib/agenda/week";
import { FolderError, savedFlyers, startUpload, type FolderProblem } from "@/lib/integrations/flyer-drive";
import { ConnectionError } from "@/lib/integrations/remember";
import { access } from "@/lib/permissions/check";
import { isDate } from "@/lib/web/booking";
import { authorize } from "./index";
import type { Viewer } from "./index";

/** Flyers en la carpeta de Drive. Sube quien edita toda la semana: con solo una parte, los flyers saldrían incompletos. */
export const canUpload = (viewer: Viewer) => access(viewer, "agenda_week", "edit") === "all";
export type DriveProblem = FolderProblem | "unset" | "access" | "down";
const MAX = 200 * 1024 * 1024;
const urlOf = (folder: string) => `https://drive.google.com/drive/folders/${encodeURIComponent(folder)}`;
const folderOf = (startsOn: string) => `Semana ${startsOn}`;

async function guard(startsOn: string) {
  if (!canUpload(await authorize("agenda_week", "edit"))) throw new Error("Sin permiso");
  if (!isDate(startsOn) || weekStart(startsOn) !== startsOn) throw new Error("Semana inválida");
}
async function tell<T>(work: () => Promise<T | null>): Promise<T | { problem: DriveProblem }> {
  try { return (await work()) ?? { problem: "unset" }; } catch (e) {
    if (e instanceof FolderError) return { problem: e.problem };
    if (e instanceof ConnectionError) { console.error(e.message); return { problem: e.kind }; }
    throw e;
  }
}
/** Nombre de cada flyer guardado y con qué datos se hizo. */
export async function flyersInDrive(startsOn: string): Promise<{ url: string; files: Record<string, string> } | { problem: DriveProblem }> {
  await guard(startsOn);
  return tell(async () => {
    const saved = await savedFlyers(folderOf(startsOn));
    return saved && { url: urlOf(saved.folder), files: Object.fromEntries(saved.files.map((f) => [f.name.replace(/\.mp4$/, ""), f.print ?? ""])) };
  });
}
export async function openFlyerUpload(startsOn: string, file: string, print: string, size: number, origin: string): Promise<{ to: string; /** La carpeta de la semana. */ url: string } | { problem: DriveProblem }> {
  await guard(startsOn);
  if (!/^[a-z0-9-]{1,140}$/.test(file) || !/^[0-9a-f]{32}$/.test(print) || !Number.isSafeInteger(size) || size < 1 || size > MAX) throw new Error("Flyer inválido");
  return tell(async () => { const made = await startUpload({ week: folderOf(startsOn), name: `${file}.mp4`, print, size, origin }); return made && { to: made.to, url: urlOf(made.folder) }; });
}
