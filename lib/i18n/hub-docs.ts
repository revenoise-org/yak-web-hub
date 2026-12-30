import type { HubLang } from "@/lib/data/types";

const es = {
  wall: {
    title: "Wall", open: "Abrir Wall", write: "Escribe algo para los dos equipos", publish: "Publicar", sending: "Enviando…", comment: "Comentar", comments: "Comentarios", yourComment: "Tu comentario", remove: "Borrar", sure: "¿Borrar?", cancel: "Cancelar",
    empty: "Aún no hay publicaciones.", readOnly: "Tu nivel puede leer, no publicar.", failed: "No se pudo guardar. Inténtalo de nuevo.",
  },
  branding: {
    intro: "El brandbook oficial manda. Aquí está lo que más se usa.", open: "Abrir brandbook", colors: "Colores", copy: "Copiar", copied: "Copiado", type: "Tipografías", headings: "Títulos", body: "Textos", sample: "Vive la laguna",
    names: { espuma: "Espuma", laguna: "Laguna", noche: "Noche", agua: "Agua", arena: "Arena", atardecer: "Atardecer" },
    logos: "Logos", noLogos: "Todavía no hay logos para descargar. Los oficiales están en el brandbook.", download: "Descargar", addLogo: "Subir un logo", logoName: "Nombre del logo", file: "Archivo", fileHint: "PNG, JPG, WebP o PDF, hasta 8 MB.", upload: "Subir", uploading: "Subiendo…", bad: "Escribe un nombre y elige un PNG, JPG, WebP o PDF de hasta 8 MB.", remove: "Borrar", sure: "¿Borrar para siempre?", cancel: "Cancelar",
  },
  minutes: { new: "Nueva minuta", upcoming: "Próximas", past: "Anteriores", private: "Solo las ven sus asistentes. Quien la guarda siempre queda en la lista.", calendar: "La conexión con Google Calendar llega en la fase 8.", topics: "temas", agreements: "acuerdos" },
};
export type DocsStrings = typeof es;

const en: DocsStrings = {
  wall: {
    title: "Wall", open: "Open Wall", write: "Write something for both teams", publish: "Post", sending: "Sending…", comment: "Comment", comments: "Comments", yourComment: "Your comment", remove: "Delete", sure: "Delete it?", cancel: "Cancel",
    empty: "No posts yet.", readOnly: "Your level can read, not post.", failed: "We couldn't save. Try again.",
  },
  branding: {
    intro: "The official brandbook comes first. Here's what you use most.", open: "Open brandbook", colors: "Colors", copy: "Copy", copied: "Copied", type: "Typefaces", headings: "Headings", body: "Text", sample: "Live the lagoon",
    names: { espuma: "Foam", laguna: "Lagoon", noche: "Night", agua: "Water", arena: "Sand", atardecer: "Sunset" },
    logos: "Logos", noLogos: "No logos to download yet. The official ones are in the brandbook.", download: "Download", addLogo: "Upload a logo", logoName: "Logo name", file: "File", fileHint: "PNG, JPG, WebP or PDF, up to 8 MB.", upload: "Upload", uploading: "Uploading…", bad: "Write a name and choose a PNG, JPG, WebP or PDF up to 8 MB.", remove: "Delete", sure: "Delete forever?", cancel: "Cancel",
  },
  minutes: { new: "New minutes", upcoming: "Upcoming", past: "Previous", private: "Only attendees can see them. Whoever saves them always stays on the list.", calendar: "The Google Calendar connection arrives in phase 8.", topics: "topics", agreements: "agreements" },
};

/** Textos de Wall, Branding y Minutas. Se unen a `hubStrings`. */
export const hubDocsStrings: Record<HubLang, DocsStrings> = { es, en };
