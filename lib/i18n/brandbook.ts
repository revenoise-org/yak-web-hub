import { client } from "@/client";
import type { HubLang } from "@/lib/data/types";

const es = { title: "Brandbook", site: `Brandbook · ${client.name}`, description: `Logos, colores, tipografías y reglas de la marca ${client.name}, listos para usar.`, sections: "Secciones del brandbook", other: "English", previous: "Anterior", next: "Siguiente", skip: "Ir al contenido", home: `Ir a la web de ${client.short}` };
const en: typeof es = { title: "Brandbook", site: `Brandbook · ${client.name}`, description: `Logos, colors, typefaces and brand rules for ${client.name}, ready to use.`, sections: "Brandbook sections", other: "Español", previous: "Previous", next: "Next", skip: "Skip to content", home: `Go to ${client.short}'s website` };
/** Marco de la página pública. El contenido sale de `client/brandbook.ts`. */
export const brandbookStrings: Record<HubLang, typeof es> = { es, en };
