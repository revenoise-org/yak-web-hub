import { client } from "@/client";

/** Datos del lugar y del sitio que no cambian desde el editor. */
export const SITE_URL = (process.env.YAK_SITE_URL ?? client.site).replace(/\/$/, "");
/** Bloqueado en local y pruebas. Solo se enciende al publicar. */
export const INDEXABLE = process.env.YAK_INDEXABLE === "true";
export const ADDRESS = client.address;
