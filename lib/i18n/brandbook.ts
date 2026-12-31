import type { HubLang } from "@/lib/data/types";

const es = { title: "Brandbook", site: "Brandbook · The Yak Lake House", description: "Logos, colores, tipografías y reglas de la marca The Yak Lake House, listos para usar.", sections: "Secciones del brandbook", other: "English", previous: "Anterior", next: "Siguiente", skip: "Ir al contenido", home: "Ir a la web de The Yak" };
const en: typeof es = { title: "Brandbook", site: "Brandbook · The Yak Lake House", description: "Logos, colors, typefaces and brand rules for The Yak Lake House, ready to use.", sections: "Brandbook sections", other: "Español", previous: "Previous", next: "Next", skip: "Skip to content", home: "Go to The Yak's website" };
/** Marco de la página pública. El contenido sale de `lib/hub/brandbook.ts`. */
export const brandbookStrings: Record<HubLang, typeof es> = { es, en };
