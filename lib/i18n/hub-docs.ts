import type { HubLang } from "@/lib/data/types";

const es = {
  wall: {
    title: "Wall", open: "Abrir Wall", write: "Escribe algo para los dos equipos", publish: "Publicar", sending: "Enviando…", comment: "Comentar", comments: "Comentarios", yourComment: "Tu comentario", remove: "Borrar", sure: "¿Borrar?", cancel: "Cancelar",
    empty: "Aún no hay publicaciones.", readOnly: "Tu nivel puede leer, no publicar.", failed: "No se pudo guardar. Inténtalo de nuevo.",
  },
  branding: {
    intro: "Resumen del brandbook oficial con el formato del Hub.", open: "Ver el original", yes: "Así sí", no: "Así no", share: "Cuánto se usa", print: "Imprenta (CMYK)", use: "Uso", official: "Logos oficiales", formats: "SVG para web y diseño, PNG si necesitas una imagen y PDF para imprenta (CMYK).", source: { drive: "Vienen de la carpeta oficial de Drive; un cambio ahí se ve aquí en unos minutos.", hub: "Son los que trae el Hub.", failed: "No pudimos leer la carpeta de Drive: estos son los que trae el Hub." }, italic: "Descargar cursiva", googleFonts: "Ver en Google Fonts", areaFormats: "SVG para web y diseño, PNG si necesitas una imagen.", variants: { logo_noche: "Con nombre", logo_blanco: "Con nombre, blanco", icono: "Ícono", linea_noche: "Solo línea", linea_blanco: "Solo línea, blanca" }, uploaded: "Otros archivos", headingUse: "Títulos en 800. Subtítulos y botones en 700.", bodyUse: "Textos, menús, etiquetas y señalética. 400, 500 y 700.",
    tabs: { story: "Historia", hospitality: "Hospitalidad", logo: "Logo", areas: "Sub-marcas", color: "Color", type: "Tipografía", photo: "Fotografía", borders: "Bordes", digital: "Digital", social: "Redes", print: "Impresión", apps: "Aplicaciones", checklist: "Checklist" }, colors: "Colores", copy: "Copiar", copied: "Copiado", type: "Tipografías", headings: "Títulos", body: "Textos", sample: "Vive la laguna",
    names: { espuma: "Espuma", laguna: "Laguna", noche: "Noche", agua: "Agua", arena: "Arena", atardecer: "Atardecer" },
    logos: "Logos", noLogos: "Aquí aparecen los archivos que suba el equipo.", download: "Descargar", addLogo: "Subir un logo", logoName: "Nombre del logo", file: "Archivo", fileHint: "PNG, JPG, WebP o PDF, hasta 8 MB.", upload: "Subir", uploading: "Subiendo…", bad: "Escribe un nombre y elige un PNG, JPG, WebP o PDF de hasta 8 MB.", remove: "Borrar", sure: "¿Borrar para siempre?", cancel: "Cancelar",
  },
  minutes: { new: "Nueva minuta", upcoming: "Próximas", past: "Anteriores", private: "Solo las ven sus asistentes. Quien la guarda siempre queda en la lista.", calendar: "Las reuniones del calendario son de ejemplo hasta conectar Google Calendar (fase 8).", meetings: "Reuniones de tu calendario sin minuta", openMinute: "Abrir minuta", linked: "Enlazada", back: "Todas las minutas", history: "Registro", topics: "temas", agreements: "acuerdos" },
};
export type DocsStrings = typeof es;

const en: DocsStrings = {
  wall: {
    title: "Wall", open: "Open Wall", write: "Write something for both teams", publish: "Post", sending: "Sending…", comment: "Comment", comments: "Comments", yourComment: "Your comment", remove: "Delete", sure: "Delete it?", cancel: "Cancel",
    empty: "No posts yet.", readOnly: "Your level can read, not post.", failed: "We couldn't save. Try again.",
  },
  branding: {
    intro: "A summary of the official brandbook in the Hub's format.", open: "View the original", yes: "Do", no: "Don't", share: "How much we use it", print: "Print (CMYK)", use: "Use", official: "Official logos", formats: "SVG for web and design, PNG if you need an image, and PDF for print (CMYK).", source: { drive: "They come from the official Drive folder; a change there shows here within minutes.", hub: "These are the ones built into the Hub.", failed: "We couldn't read the Drive folder: these are the ones built into the Hub." }, italic: "Download italic", googleFonts: "View on Google Fonts", areaFormats: "SVG for web and design, PNG if you need an image.", variants: { logo_noche: "With name", logo_blanco: "With name, white", icono: "Icon", linea_noche: "Line only", linea_blanco: "Line only, white" }, uploaded: "Other files", headingUse: "Headings in 800. Subheadings and buttons in 700.", bodyUse: "Text, menus, labels and signs. 400, 500 and 700.",
    tabs: { story: "Story", hospitality: "Hospitality", logo: "Logo", areas: "Sub-brands", color: "Color", type: "Typography", photo: "Photography", borders: "Borders", digital: "Digital", social: "Social media", print: "Print", apps: "Applications", checklist: "Checklist" }, colors: "Colors", copy: "Copy", copied: "Copied", type: "Typefaces", headings: "Headings", body: "Text", sample: "Live the lagoon",
    names: { espuma: "Foam", laguna: "Lagoon", noche: "Night", agua: "Water", arena: "Sand", atardecer: "Sunset" },
    logos: "Logos", noLogos: "Files the team uploads will show up here.", download: "Download", addLogo: "Upload a logo", logoName: "Logo name", file: "File", fileHint: "PNG, JPG, WebP or PDF, up to 8 MB.", upload: "Upload", uploading: "Uploading…", bad: "Write a name and choose a PNG, JPG, WebP or PDF up to 8 MB.", remove: "Delete", sure: "Delete forever?", cancel: "Cancel",
  },
  minutes: { new: "New minutes", upcoming: "Upcoming", past: "Previous", private: "Only attendees can see them. Whoever saves them always stays on the list.", calendar: "Calendar meetings are samples until Google Calendar is connected (phase 8).", meetings: "Meetings in your calendar without minutes", openMinute: "Open minutes", linked: "Linked", back: "All minutes", history: "Log", topics: "topics", agreements: "agreements" },
};

/** Textos de Wall, Branding y Minutas. Se unen a `hubStrings`. */
export const hubDocsStrings: Record<HubLang, DocsStrings> = { es, en };
