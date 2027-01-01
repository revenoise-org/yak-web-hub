import { client } from "@/client";

/** Datos del lugar y del sitio que no cambian desde el editor. */
export const SITE_URL = (process.env.YAK_SITE_URL ?? client.site).replace(/\/$/, "");
/** Bloqueado en local y pruebas. Solo se enciende al publicar. */
export const INDEXABLE = process.env.YAK_INDEXABLE === "true";
/** Título con la marca al final, si no la trae ya. */
export const brandTitle = (title: string) => (!title || title.includes(client.titleWord) ? title || client.name : `${title} | ${client.name}`);
export const ADDRESS = client.address;
/** La dirección que se escribió en el Hub, en un renglón. */
export const addressLine = ({ street, postalCode, city, region }: Record<string, string>) => [street, [postalCode, city].filter(Boolean).join(" "), region].filter(Boolean).join(", ");
