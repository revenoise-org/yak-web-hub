import "server-only";
import { weekStart } from "@/lib/agenda/week";
import { askUrl, dropLink, finishLink, FolderError, LINK, savedFlyers, startUpload, type FolderProblem } from "@/lib/integrations/flyer-drive";
import { ConnectionError } from "@/lib/integrations/remember";
import { access, can } from "@/lib/permissions/check";
import { isDate } from "@/lib/web/booking";
import { alertSecurity } from "./alerts";
import { audit } from "./audit";
import { authorize, type Viewer } from "./index";
import { dropKey, writeKey } from "./keys";

/** Flyers en la carpeta de Drive. Sube quien edita toda la semana: con solo una parte, los flyers saldrían incompletos. */
export const canUpload = (viewer: Viewer) => access(viewer, "agenda_week", "edit") === "all";
/** Conecta y cambia la carpeta quien maneja las llaves. */
export const canConnect = (viewer: Viewer) => can(viewer, "keys", "edit");
export type DriveProblem = FolderProblem | "access" | "down" | "cancelled";
export const DRIVE_PROBLEMS: readonly DriveProblem[] = ["unset", "connect", "pick", "closed", "read", "access", "down", "cancelled"];
const MAX = 200 * 1024 * 1024, NAME = "Google Drive (flyers)";
const urlOf = (folder: string) => `https://drive.google.com/drive/folders/${encodeURIComponent(folder)}`;
const placeOf = (startsOn: string, flat: boolean) => ({ week: startsOn, folder: `Semana ${startsOn}`, flat: flat === true });

async function guard(startsOn: string) {
  if (!canUpload(await authorize("agenda_week", "edit"))) throw new Error("Sin permiso");
  if (!isDate(startsOn) || weekStart(startsOn) !== startsOn) throw new Error("Semana inválida");
}
async function tell<T>(work: () => Promise<T>): Promise<T | { problem: DriveProblem }> {
  try { return await work(); } catch (e) {
    if (e instanceof FolderError) return { problem: e.problem };
    if (e instanceof ConnectionError) { console.error(e.message); return { problem: e.kind }; }
    throw e;
  }
}
export interface DriveFlyer { name: string; print: string; key?: string }
/** Los flyers guardados y con qué datos se hizo cada uno. */
export async function flyersInDrive(startsOn: string, flat = false): Promise<{ name: string; url: string; files: DriveFlyer[] } | { problem: DriveProblem }> {
  await guard(startsOn);
  return tell(async () => {
    const saved = await savedFlyers(placeOf(startsOn, flat));
    return { name: saved.name, url: urlOf(saved.folder), files: saved.files.map((f) => ({ name: f.name.replace(/\.mp4$/, ""), print: f.print ?? "", ...(f.key && { key: f.key }) })) };
  });
}
export async function openFlyerUpload(startsOn: string, key: string, file: string, print: string, size: number, origin: string, flat = false): Promise<{ to: string; /** La carpeta donde quedó. */ url: string } | { problem: DriveProblem }> {
  await guard(startsOn);
  if (!/^[\w~-]{1,80}$/.test(key) || !/^[^\\/:*?"<>|{}\p{C}]{1,160}$/u.test(file) || !/^[0-9a-f]{32}$/.test(print) || !Number.isSafeInteger(size) || size < 1 || size > MAX) throw new Error("Flyer inválido");
  return tell(async () => { const made = await startUpload({ place: placeOf(startsOn, flat), key, name: `${file}.mp4`, print, size, origin }); return { to: made.to, url: urlOf(made.folder) }; });
}

/** `state` lo revisa la ruta de regreso, para que nadie conecte otra cuenta a escondidas. */
export async function startDriveLink(redirect: string, state: string): Promise<{ url: string } | { problem: DriveProblem }> {
  await authorize("keys", "edit");
  return tell(async () => ({ url: await askUrl(redirect, state) }));
}
export async function saveDriveLink(code: string, picked: string, redirect: string): Promise<{ problem?: DriveProblem }> {
  const { user } = await authorize("keys", "edit");
  return tell(async () => {
    await writeKey(LINK, await finishLink(code, picked, redirect), user.id);
    await audit(user.id, "key_set", NAME);
    await alertSecurity({ es: `${user.firstName} conectó ${NAME}`, en: `${user.firstName} connected ${NAME}` }, user.id);
    return {};
  });
}
export async function removeDriveLink(): Promise<void> {
  const { user } = await authorize("keys", "edit");
  await dropLink();
  await dropKey(LINK);
  await audit(user.id, "key_removed", NAME);
  await alertSecurity({ es: `${user.firstName} desconectó ${NAME}`, en: `${user.firstName} disconnected ${NAME}` }, user.id);
}
