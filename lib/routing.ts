/** La dirección decide qué se muestra: la web pública o el Hub. */
export type Surface = "web" | "hub";

const hostname = (host: string | null | undefined) => (host ?? "").toLowerCase().replace(/:\d+$/, "");

export function surfaceForHost(host: string | null | undefined): Surface {
  return hostname(host).startsWith("hub.") ? "hub" : "web";
}

/** Cada superficie vive en su carpeta de `app/`. Así una no se puede abrir desde el dominio de la otra. */
export function internalPath(host: string | null | undefined, pathname: string): string {
  return `/${surfaceForHost(host)}${pathname === "/" ? "" : pathname}`;
}

/** Al preparar la página en el servidor, la ruta trae el prefijo interno; aquí se quita. */
export function publicPath(pathname: string): string {
  return pathname.replace(/^\/hub(?=\/|$)/, "") || "/";
}

export function isLocalHost(host: string | null | undefined): boolean {
  return /^([a-z0-9-]+\.)*localhost$/.test(hostname(host));
}
