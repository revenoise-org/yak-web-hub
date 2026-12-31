import "server-only";

/** Carpeta oficial de la marca en Google Drive. La llave solo lee lo que ya es público con enlace. */
export interface DriveFile { id: string; name: string; mimeType: string; modifiedTime: string }
export type BrandFolder = keyof typeof FOLDERS;
export class DriveError extends Error { name = "DriveError"; }

const API = "https://www.googleapis.com/drive/v3/files", FOLDER = "application/vnd.google-apps.folder";
/** Los cambios de Drive se ven en unos minutos, sin consultar a Google en cada visita. */
const FRESH = 300;
/** Carpetas que se leen dentro de la versión vigente, y lo que se acepta en cada una. */
const FOLDERS = { SVG: [".svg"], PNG: [".png"], PDF_imprenta: [".pdf"], Submarcas: [".svg", ".png"], Tipografia: [".ttf", ".otf"] } as const;

/** Acepta el enlace completo de la carpeta o solo su clave. */
export const folderId = (value: string) => /^(?:https:\/\/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/)?([\w-]{10,})(?:[/?#].*)?$/.exec(value)?.[1];

/** `null`: todavía no se conecta. */
async function settings() {
  // Se carga aquí porque lib/data/keys usa la lista de conexiones.
  const { readKey } = await import("@/lib/data/keys");
  const [key, folder] = await Promise.all([readKey("YAK_DRIVE_API_KEY"), readKey("YAK_DRIVE_FOLDER_ID")]);
  if (!key || !folder) return null;
  const root = folderId(folder);
  if (!root) throw new DriveError("Carpeta inválida");
  return { key, root };
}
async function ask(url: string, key: string, cached = true) {
  // La llave va en el encabezado, nunca en la dirección, para que no quede en registros.
  const res = await fetch(url, { headers: { "X-Goog-Api-Key": key }, signal: AbortSignal.timeout(15_000), ...(cached ? { next: { revalidate: FRESH } } : { cache: "no-store" as const }) });
  if (!res.ok) throw new DriveError(`Drive respondió ${res.status}`);
  return res;
}
async function children(id: string, key: string): Promise<DriveFile[]> {
  const q = new URLSearchParams({ q: `'${id}' in parents and trashed = false`, fields: "files(id,name,mimeType,modifiedTime)", pageSize: "200", orderBy: "modifiedTime desc" });
  return ((await (await ask(`${API}?${q}`, key)).json()) as { files?: DriveFile[] }).files ?? [];
}

/** Archivos de la versión vigente: la carpeta `NN_Marca…` con el número más alto. `null`: no está conectada. */
export async function brandFiles(): Promise<(DriveFile & { folder: BrandFolder })[] | null> {
  const config = await settings();
  if (!config) return null;
  const version = (x: DriveFile) => Number(/^(\d+)_marca/i.exec(x.name)?.[1] ?? -1);
  const current = (await children(config.root, config.key)).filter((x) => x.mimeType === FOLDER && version(x) >= 0).sort((a, b) => version(b) - version(a))[0];
  if (!current) throw new DriveError("No hay una carpeta de marca");
  const folders = (await children(current.id, config.key)).filter((x) => x.mimeType === FOLDER);
  const found = await Promise.all((Object.keys(FOLDERS) as BrandFolder[]).map(async (name) => {
    const folder = folders.find((x) => x.name === name);
    return folder ? (await children(folder.id, config.key)).filter((x) => FOLDERS[name].some((end) => x.name.toLowerCase().endsWith(end))).map((x) => ({ ...x, folder: name })) : [];
  }));
  // Drive permite nombres repetidos: se queda el más reciente.
  const files = [...new Map(found.flat().reverse().map((x) => [x.name, x])).values()];
  if (!files.length) throw new DriveError("La carpeta de marca está vacía");
  return files;
}
/** Contenido de uno de los archivos de `brandFiles`. Va directo a la persona, sin guardarse. */
export async function openBrandFile(id: string): Promise<ReadableStream<Uint8Array> | null> {
  const config = await settings();
  return config && (await ask(`${API}/${encodeURIComponent(id)}?alt=media`, config.key, false)).body;
}
