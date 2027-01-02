import "server-only";
import { ConnectionError } from "./remember";

/**
 * Carpeta de los flyers en el Drive de una persona. Ella entra con Google y elige la carpeta en la ventana de Google.
 * El permiso (`drive.file`) solo alcanza esa carpeta y lo que el Hub sube: lo demás de su Drive no se ve.
 */
const API = "https://www.googleapis.com/drive/v3/files", UPLOAD = "https://www.googleapis.com/upload/drive/v3/files", TOKEN = "https://oauth2.googleapis.com/token", FOLDER = "application/vnd.google-apps.folder";
const SCOPE = "https://www.googleapis.com/auth/drive.file";
/** Lo que queda guardado, cifrado, al conectar. */
export const LINK = "google:flyers";
/** `unset`: faltan los datos de Google. `connect`: falta entrar y elegir. `closed`: ya no existe o se quitó el permiso. `read`: no deja guardar ahí. */
export type FolderProblem = "unset" | "connect" | "pick" | "closed" | "read";
export class FolderError extends Error { name = "FolderError"; constructor(readonly problem: FolderProblem) { super(problem); } }
/** `print`: con qué datos se hizo. Vive en el archivo, así el estado siempre es el de Drive. */
export interface SavedFlyer { id: string; name: string; print?: string; /** Cuál flyer es, aunque cambie de nombre. */ key?: string }
interface App { id: string; secret: string }
interface Link { refresh: string; folder: string }

async function app(): Promise<App> {
  const { readKey } = await import("@/lib/data/keys");
  const [id, secret] = await Promise.all([readKey("YAK_GOOGLE_CLIENT_ID"), readKey("YAK_GOOGLE_CLIENT_SECRET")]);
  if (!id || !secret) throw new FolderError("unset");
  return { id, secret };
}
const savedLink = async () => { const raw = await (await import("@/lib/data/keys")).readKey(LINK); return raw ? (JSON.parse(raw) as Link) : undefined; };

/** La ventana de Google para entrar y elegir la carpeta. */
export async function askUrl(redirect: string, state: string): Promise<string> {
  const { id } = await app();
  return `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({ client_id: id, redirect_uri: redirect, response_type: "code", scope: SCOPE, access_type: "offline", prompt: "consent", trigger_onepick: "true", allow_folder_selection: "true", mimetypes: FOLDER, state })}`;
}
async function pass(body: Record<string, string>): Promise<{ access_token: string; refresh_token?: string; expires_in: number }> {
  const { id, secret } = await app();
  const res = await fetch(TOKEN, { method: "POST", body: new URLSearchParams({ client_id: id, client_secret: secret, ...body }), signal: AbortSignal.timeout(12_000), cache: "no-store" }).catch(() => { throw new ConnectionError("google_flyers", "down"); });
  if (!res.ok) throw new ConnectionError("google_flyers", res.status < 500 ? "access" : "down", String(res.status));
  return res.json();
}
let held: { refresh: string; token: string; until: number } | undefined;
async function tokenOf(refresh: string): Promise<string> {
  if (held?.refresh === refresh && held.until > Date.now()) return held.token;
  const made = await pass({ grant_type: "refresh_token", refresh_token: refresh });
  held = { refresh, token: made.access_token, until: Date.now() + (made.expires_in - 120) * 1000 };
  return made.access_token;
}
async function ask(token: string, url: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(url, { ...init, headers: { ...init.headers, authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20_000), cache: "no-store" }).catch(() => { throw new ConnectionError("google_flyers", "down"); });
  if (!res.ok) throw new ConnectionError("google_flyers", res.status < 500 && res.status !== 429 ? "access" : "down", String(res.status));
  return res;
}
const json = { "content-type": "application/json; charset=UTF-8" };

interface Place { token: string; root: string; name: string }
async function look(token: string, folder: string): Promise<Place> {
  const about = (await (await ask(token, `${API}/${encodeURIComponent(folder)}?${new URLSearchParams({ supportsAllDrives: "true", fields: "name,mimeType,trashed,capabilities(canAddChildren)" })}`).catch((e) => {
    throw e instanceof ConnectionError && e.detail === "404" ? new FolderError("closed") : e;
  })).json()) as { name?: string; mimeType?: string; trashed?: boolean; capabilities?: { canAddChildren?: boolean } };
  if (about.trashed) throw new FolderError("closed");
  if (about.mimeType !== FOLDER) throw new FolderError("pick");
  if (!about.capabilities?.canAddChildren) throw new FolderError("read");
  return { token, root: folder, name: about.name ?? "" };
}
async function open(): Promise<Place> {
  const [link] = await Promise.all([savedLink(), app()]);
  if (!link) throw new FolderError("connect");
  return look(await tokenOf(link.refresh), link.folder);
}
/** De regreso de Google: cambia el código por el permiso y revisa la carpeta antes de guardarla. */
export async function finishLink(code: string, picked: string, redirect: string): Promise<string> {
  const folder = picked.split(",")[0];
  if (!/^[\w-]{10,200}$/.test(folder)) throw new FolderError("pick");
  const made = await pass({ grant_type: "authorization_code", code, redirect_uri: redirect });
  if (!made.refresh_token) throw new ConnectionError("google_flyers", "access", "sin permiso duradero");
  await look(made.access_token, folder);
  return JSON.stringify({ refresh: made.refresh_token, folder } satisfies Link);
}
/** Le avisa a Google que el Hub ya no usa el permiso. */
export async function dropLink(): Promise<void> {
  const link = await savedLink();
  if (link) await fetch("https://oauth2.googleapis.com/revoke", { method: "POST", body: new URLSearchParams({ token: link.refresh }), signal: AbortSignal.timeout(12_000), cache: "no-store" }).catch(() => {});
}

const quote = (s: string) => `'${s.replace(/[\\']/g, "\\$&")}'`;
async function list(at: Place, q: string) {
  const query = new URLSearchParams({ q: `${q} and trashed = false`, fields: "files(id,name,appProperties)", pageSize: "1000", orderBy: "createdTime", supportsAllDrives: "true", includeItemsFromAllDrives: "true" });
  return ((await (await ask(at.token, `${API}?${query}`)).json()) as { files?: { id: string; name: string; appProperties?: { print?: string; flyer?: string } }[] }).files ?? [];
}
const findWeek = async (at: Place, week: string) => (await list(at, `${quote(at.root)} in parents and mimeType = '${FOLDER}' and name = ${quote(week)}`))[0]?.id;
const inside = async (at: Place, folder: string): Promise<SavedFlyer[]> => (await list(at, `${quote(folder)} in parents and mimeType = 'video/mp4'`)).map((f) => ({ id: f.id, name: f.name, ...(f.appProperties?.print && { print: f.appProperties.print }), ...(f.appProperties?.flyer && { key: f.appProperties.flyer }) }));

/** El archivo de un flyer: por su marca, o por su nombre si se subió sin ella. */
export const sameFlyer = <T extends { name: string; key?: string }>(files: readonly T[], key: string, name: string) => files.find((f) => f.key === key) ?? files.find((f) => !f.key && f.name === name);

/** Para Monitoreo. `null`: todavía no se conecta. */
export const checkFolder = () => open().then(() => true, (e) => { if (e instanceof FolderError && (e.problem === "unset" || e.problem === "connect")) return null; throw e; });
/** Lo que el Hub ya dejó en la carpeta de esa semana. */
export async function savedFlyers(week: string): Promise<{ name: string; folder: string; files: SavedFlyer[] }> {
  const at = await open(), folder = await findWeek(at, week);
  return { name: at.name, folder: folder ?? at.root, files: folder ? await inside(at, folder) : [] };
}
/**
 * Abre la subida de un archivo y da la dirección a la que el navegador lo manda directo a Google.
 * Esa dirección solo sirve para ese archivo; el permiso nunca sale del servidor. Si ese flyer ya está, se reemplaza, y toma el nombre nuevo.
 */
export async function startUpload({ week, key, name, print, size, origin }: { week: string; key: string; name: string; print: string; size: number; origin: string }): Promise<{ to: string; folder: string }> {
  const at = await open();
  const folder = (await findWeek(at, week)) ?? ((await (await ask(at.token, `${API}?supportsAllDrives=true&fields=id`, { method: "POST", headers: json, body: JSON.stringify({ name: week, mimeType: FOLDER, parents: [at.root] }) })).json()) as { id: string }).id;
  const old = sameFlyer(await inside(at, folder), key, name);
  const res = await ask(at.token, `${UPLOAD}${old ? `/${encodeURIComponent(old.id)}` : ""}?uploadType=resumable&supportsAllDrives=true&fields=id`, {
    method: old ? "PATCH" : "POST", headers: { ...json, "x-upload-content-type": "video/mp4", "x-upload-content-length": String(size), /** Con esto Google acepta que el navegador termine la subida. */ origin },
    body: JSON.stringify({ name, mimeType: "video/mp4", appProperties: { print, flyer: key }, ...(!old && { parents: [folder] }) }),
  });
  const to = res.headers.get("location") ?? "";
  if (!to.startsWith(UPLOAD)) throw new ConnectionError("google_flyers", "down", "sin dirección");
  return { to, folder };
}
