import type { WebLang } from "@/lib/data/types";

type InAllLangs = Record<WebLang, string>;
/** Cómo se llama cada página en la dirección, por idioma. La llave es su nombre interno: con él también se llega, y de ahí se manda a la buena. Si cambias una ya publicada, agrega la anterior a `movedPaths`. */
export const webPaths: Record<string, InAllLangs> = {
  activities: { en: "activities", es: "actividades", fr: "activites", de: "aktivitaeten", nl: "activiteiten", pt: "atividades", it: "attivita" },
  rooms: { en: "rooms", es: "habitaciones", fr: "chambres", de: "zimmer", nl: "kamers", pt: "quartos", it: "camere" },
  experiences: { en: "bacalar-tours", es: "tours-en-bacalar", fr: "excursions-bacalar", de: "bacalar-touren", nl: "bacalar-tours", pt: "passeios-em-bacalar", it: "tour-bacalar" },
  gallery: { en: "gallery", es: "galeria", fr: "galerie", de: "galerie", nl: "galerij", pt: "galeria", it: "galleria" },
  restaurant: { en: "restaurant", es: "restaurante", fr: "restaurant", de: "restaurant", nl: "restaurant", pt: "restaurante", it: "ristorante" },
  groups: { en: "groups", es: "grupos", fr: "groupes", de: "gruppen", nl: "groepen", pt: "grupos", it: "gruppi" },
  contact: { en: "contact", es: "contacto", fr: "contact", de: "kontakt", nl: "contact", pt: "contato", it: "contatti" },
  faq: { en: "faq", es: "preguntas-frecuentes", fr: "questions-frequentes", de: "haeufige-fragen", nl: "veelgestelde-vragen", pt: "perguntas-frequentes", it: "domande-frequenti" },
  book: { en: "book", es: "reservar", fr: "reserver", de: "buchen", nl: "boeken", pt: "reservar", it: "prenota" },
  rules: { en: "house-rules", es: "reglamento", fr: "reglement", de: "hausordnung", nl: "huisregels", pt: "regulamento", it: "regolamento" },
  privacy: { en: "privacy", es: "privacidad", fr: "confidentialite", de: "datenschutz", nl: "privacy", pt: "privacidade", it: "privacy" },
};

/** Direcciones del sitio anterior que Google ya conoce, y a dónde mandan hoy. */
export const movedPaths: Record<string, { lang: WebLang; slug: string }> = {
  "/preguntas-frecuentes": { lang: "es", slug: "faq" },
  "/en/frequently-asked-questions": { lang: "en", slug: "faq" },
  "/reglamento": { lang: "es", slug: "rules" },
  "/en/yak-lake-house-english": { lang: "en", slug: "home" },
};
