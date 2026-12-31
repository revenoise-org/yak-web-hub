import type { WebLang } from "@/lib/data/types";
import { houseTexts } from "@/client/web-texts";
import de from "./de";
import en, { type WebStrings as General } from "./en";
import es from "./es";
import fr from "./fr";
import it from "./it";
import nl from "./nl";
import pt from "./pt";

/** Textos generales más las frases de la casa, que están en `client/web-texts.ts`. */
const complete = (t: General, lang: WebLang) => {
  const { freeDay, goodbye, about, reception, view, tours, mapAlt, mapLabel, places } = houseTexts[lang];
  return { ...t, mapAlt, agenda: { ...t.agenda, empty: freeDay }, footer: { ...t.footer, title: goodbye, text: about, note: reception }, map: { ...t.map, label: mapLabel, places },
    rooms: { ...t.rooms, features: { ...t.rooms.features, lagoon: view } }, amenities: { ...t.amenities, tours } };
};
export type WebStrings = ReturnType<typeof complete>;
/** Textos fijos de la web. Al cambiar uno, cambia los 7 archivos. */
export const webStrings: Record<WebLang, WebStrings> = { en: complete(en, "en"), es: complete(es, "es"), fr: complete(fr, "fr"), de: complete(de, "de"), nl: complete(nl, "nl"), pt: complete(pt, "pt"), it: complete(it, "it") };
