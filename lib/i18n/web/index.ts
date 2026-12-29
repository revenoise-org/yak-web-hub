import type { WebLang } from "@/lib/data/types";
import de from "./de";
import en, { type WebStrings } from "./en";
import es from "./es";
import fr from "./fr";
import it from "./it";
import nl from "./nl";
import pt from "./pt";

export type { WebStrings };
/** Textos fijos de la web. Al cambiar uno, cambia los 7 archivos. */
export const webStrings: Record<WebLang, WebStrings> = { en, es, fr, de, nl, pt, it };
