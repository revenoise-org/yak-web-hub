import "server-only";
import { folderId } from "./drive";
import { cleanKey, robotToken, type Robot } from "./google-robot";
import { ConnectionError } from "./remember";

/** Carpeta de los flyers, en una unidad compartida. Aquí sí se guarda, con una cuenta de servicio que solo entra a donde la invitan. */
const API = "https://www.googleapis.com/drive/v3/files", UPLOAD = "https://www.googleapis.com/upload/drive/v3/files", FOLDER = "application/vnd.google-apps.folder";
/** `link`: el enlace no es de una carpeta. `closed`: la cuenta no la ve. `mine`: no está en una unidad compartida. `read`: la ve, pero no puede guardar. */
export type FolderProblem = "link" | "closed" | "mine" | "read";
export class FolderError extends Error { name = "FolderError"; constructor(readonly problem: FolderProblem) { super(problem); } }
/** `print`: con qué datos se hizo. Vive en el archivo, así el estado siempre es el de Drive. */
export interface SavedFlyer { id: string; name: string; print?: string }

/** `null`: faltan datos. */
async function settings(): Promise<(Robot & { root: string }) | null> {
  const { readKey } = await import("@/lib/data/keys");
  const [folder, email, key] = await Promise.all([readKey("YAK_FLYERS_FOLDER_ID"), readKey("YAK_FLYERS_CLIENT_EMAIL"), readKey("YAK_FLYERS_PRIVATE_KEY")]);
  if (!folder || !email || !key) return null;
  const root = folderId(folder);
  if (!root) throw new FolderError("link");
  return { root, email, key: cleanKey(key) };
}
async function ask(robot: Robot, url: string, init: RequestInit = {}): Promise<Response> {
  const token = await robotToken("google_flyers", robot, "https://www.googleapis.com/auth/drive");
  const res = await fetch(url, { ...init, headers: { ...init.headers, authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20_000), cache: "no-store" }).catch(() => { throw new ConnectionError("google_flyers", "down"); });
  if (!res.ok) throw new ConnectionError("google_flyers", res.status < 500 && res.status !== 429 ? "access" : "down", String(res.status));
  return res;
}
const json = { "content-type": "application/json; charset=UTF-8" };

async function open() {
  const config = await settings();
  if (!config) return null;
  const about = (await (await ask(config, `${API}/${config.root}?${new URLSearchParams({ supportsAllDrives: "true", fields: "mimeType,driveId,trashed,capabilities(canAddChildren)" })}`).catch((e) => {
    throw e instanceof ConnectionError && e.detail === "404" ? new FolderError("closed") : e;
  })).json()) as { mimeType?: string; driveId?: string; trashed?: boolean; capabilities?: { canAddChildren?: boolean } };
  if (about.mimeType !== FOLDER || about.trashed) throw new FolderError("link");
  // En "Mi unidad" una cuenta de servicio no tiene espacio: fallaría al final de la subida.
  if (!about.driveId) throw new FolderError("mine");
  if (!about.capabilities?.canAddChildren) throw new FolderError("read");
  return { ...config, drive: about.driveId };
}
type Place = NonNullable<Awaited<ReturnType<typeof open>>>;
const quote = (s: string) => `'${s.replace(/[\\']/g, "\\$&")}'`;
async function list(at: Place, q: string) {
  const query = new URLSearchParams({ q: `${q} and trashed = false`, fields: "files(id,name,appProperties)", pageSize: "1000", orderBy: "createdTime", corpora: "drive", driveId: at.drive, supportsAllDrives: "true", includeItemsFromAllDrives: "true" });
  return ((await (await ask(at, `${API}?${query}`)).json()) as { files?: { id: string; name: string; appProperties?: { print?: string } }[] }).files ?? [];
}
const findWeek = async (at: Place, week: string) => (await list(at, `${quote(at.root)} in parents and mimeType = '${FOLDER}' and name = ${quote(week)}`))[0]?.id;
const inside = async (at: Place, folder: string): Promise<SavedFlyer[]> => (await list(at, `${quote(folder)} in parents and mimeType = 'video/mp4'`)).map((f) => ({ id: f.id, name: f.name, ...(f.appProperties?.print && { print: f.appProperties.print }) }));

/** Para Monitoreo. `null`: faltan datos. */
export const checkFolder = async () => (await open()) && true;
/** Lo que ya está en la carpeta de esa semana. `null`: faltan datos. */
export async function savedFlyers(week: string): Promise<{ folder: string; files: SavedFlyer[] } | null> {
  const at = await open();
  if (!at) return null;
  const folder = await findWeek(at, week);
  return { folder: folder ?? at.root, files: folder ? await inside(at, folder) : [] };
}
/**
 * Abre la subida de un archivo y da la dirección a la que el navegador lo manda directo a Google.
 * Esa dirección solo sirve para ese archivo; la llave nunca sale del servidor. Si ya existe uno con ese nombre, se reemplaza.
 */
export async function startUpload({ week, name, print, size, origin }: { week: string; name: string; print: string; size: number; origin: string }): Promise<{ to: string; folder: string } | null> {
  const at = await open();
  if (!at) return null;
  const folder = (await findWeek(at, week)) ?? ((await (await ask(at, `${API}?supportsAllDrives=true&fields=id`, { method: "POST", headers: json, body: JSON.stringify({ name: week, mimeType: FOLDER, parents: [at.root] }) })).json()) as { id: string }).id;
  const old = (await inside(at, folder)).find((f) => f.name === name);
  const res = await ask(at, `${UPLOAD}${old ? `/${encodeURIComponent(old.id)}` : ""}?uploadType=resumable&supportsAllDrives=true&fields=id`, {
    method: old ? "PATCH" : "POST", headers: { ...json, "x-upload-content-type": "video/mp4", "x-upload-content-length": String(size), /** Con esto Google acepta que el navegador termine la subida. */ origin },
    body: JSON.stringify({ name, mimeType: "video/mp4", appProperties: { print }, ...(!old && { parents: [folder] }) }),
  });
  const to = res.headers.get("location") ?? "";
  if (!to.startsWith(`${UPLOAD}`)) throw new ConnectionError("google_flyers", "down", "sin dirección");
  return { to, folder };
}
