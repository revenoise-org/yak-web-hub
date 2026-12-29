/** Datos del lugar y del sitio que no cambian desde el editor. */
export const SITE_URL = (process.env.YAK_SITE_URL ?? "https://yakbacalar.com").replace(/\/$/, "");
/** Bloqueado en local y pruebas. Solo se enciende al publicar. */
export const INDEXABLE = process.env.YAK_INDEXABLE === "true";
export const ADDRESS = {
  street: "Boulevard Costero de Bacalar, Manzana 2, entre Calle 24 y 26, Centro",
  postalCode: "77930", city: "Bacalar", region: "Q.R.",
};
