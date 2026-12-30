import type { BlockType, HubLang } from "@/lib/data/types";
import type { PageSlug } from "@/lib/web/content";

const es = {
  notifications: { title: "Avisos", open: "Abrir avisos", unread: "sin leer", empty: "No tienes avisos.", readAll: "Marcar todos como leídos" },
  requests: {
    status: { new: "Nuevo", in_review: "En revisión", in_progress: "En progreso", done: "Listo", rejected: "Rechazado" },
    all: "Todas", thisMonth: "este mes", total: "en total", noLimit: "sin límite", empty: "No hay solicitudes en este estado.", newOne: "Pedir un cambio",
    intro: "Cuéntanos qué quieres cambiar en la web. Te avisamos cuando avance.",
    title: "Qué hay que cambiar", description: "Detalles", descriptionHint: "En qué página está y cómo debe quedar.", files: "Adjuntos", filesHint: "Hasta 5 imágenes o PDF de 8 MB cada uno.", send: "Enviar solicitud", sending: "Enviando…",
    needTitle: "Escribe qué hay que cambiar.", badFiles: "Algún archivo no es imagen o PDF, o pesa más de 8 MB. Vuelve a elegirlos.",
    back: "Todas las solicitudes", sentBy: "Enviada por", changeStatus: "Estado", comments: "Comentarios", noComments: "Aún no hay comentarios.", comment: "Escribe un comentario", addComment: "Comentar",
  },
  tables: {
    status: { pending: "Pendiente", confirmed: "Confirmada", cancelled: "Cancelada" },
    upcoming: "Próximas", past: "Anteriores", empty: "No hay reservaciones próximas.", people: "personas", confirm: "Confirmar", cancel: "Cancelar", reopen: "Volver a pendiente",
    hidden: "Tu nivel no muestra teléfonos ni correos.", note: "Al confirmar o cancelar aquí no se le escribe al cliente. Avísale tú por teléfono o correo.",
  },
  editor: {
    intro: "Elige una página. Tus cambios no se ven en la web hasta que publiques.",
    draft: "Con borrador", pending: "por traducir", toConfirm: "por confirmar", published: "Publicada", never: "Contenido inicial",
    back: "Todas las páginas", language: "Idioma que editas", save: "Guardar borrador", saving: "Guardando…", saved: "Borrador guardado", unsaved: "Cambios sin guardar", noChanges: "Sin cambios",
    preview: "Vista previa", previewFirst: "Guarda el borrador para verlo", publish: "Publicar", discard: "Descartar borrador", publishedOk: "Publicado. Ya se ve en la web.", viewWeb: "Ver en la web", discarded: "Borrador descartado", restored: "La versión quedó como borrador. Revísala y publica.",
    publishTitle: "¿Publicar esta página?", publishText: "Se verá en la web de inmediato. La versión actual se guarda por si quieres volver.",
    publishPending: "Faltan textos por traducir. En esos idiomas se sigue viendo el texto anterior:", publishConfirm: "datos siguen marcados “por confirmar”.",
    discardTitle: "¿Descartar el borrador?", discardText: "Se pierden los cambios que no has publicado. La web no cambia.", leaveTitle: "Tienes cambios sin guardar", leaveText: "Si sales ahora, se pierden.", leave: "Salir sin guardar", stay: "Seguir editando", cancel: "Cancelar",
    conflict: "Alguien más guardó esta página mientras la editabas. Copia lo que necesites y recarga para ver la versión nueva.", invalid: "Hay campos por corregir.", failed: "No se pudo guardar. Inténtalo de nuevo.", reload: "Recargar",
    invalidField: "Revisa este dato", visible: "Visible", hidden: "Oculto", show: "Mostrar", hide: "Ocultar", up: "Subir", down: "Bajar", confirmData: "Dato correcto", needsConfirm: "Por confirmar",
    needsTranslation: "Falta traducir", translationOk: "Dejar como está", original: "En español", addItem: "Agregar", removeItem: "Quitar", untitled: "Sin nombre",
    versions: "Versiones anteriores", restore: "Volver a esta", initial: "Contenido inicial", by: "por", seo: "Cómo aparece en buscadores", exampleReview: "Reseña de ejemplo: no se publica. Escribe una real, con autor y fuente.",
    choosePhoto: "Elegir foto", chooseVideo: "Elegir video", changeMedia: "Cambiar", removeMedia: "Quitar", library: "Fotos y videos", upload: "Subir archivo", uploading: "Subiendo…", emptyLibrary: "Aún no hay archivos.", drawing: "Se muestra un dibujo provisional",
    mediaErrors: { type: "Ese archivo no se puede usar. Sube JPG, PNG, WebP, GIF, MP4 o WebM.", size: "La foto pesa demasiado: máximo 15 MB.", video_size: "El video pesa demasiado: máximo 12 MB. Recórtalo o expórtalo en 1080p.", small: "La foto es muy chica y se vería borrosa: el lado mayor debe medir al menos 600 píxeles.", long: "El video dura demasiado: máximo 30 segundos.", large: "El video es más grande de lo necesario. Expórtalo en 1080p." },
    about: "Qué se ve", aboutHint: "Por ejemplo: yoga en el muelle. Con esto se nombra el archivo para Google.",
    mediaRules: { image: "JPG, PNG, WebP o GIF de hasta 15 MB. La foto se aligera sola a unos 200 KB para que la web cargue rápido.", video: "MP4 o WebM de hasta 12 MB, 30 segundos y 1080p. Se reproduce sin sonido." },
    otherPhotos: "Más fotos para la galería", addPhoto: "Agregar foto", roomKind: "Tipo", roomKinds: { private: "Privada", shared: "Compartida" }, features: "Qué incluye", linkHint: "Si lo dejas vacío, abre WhatsApp.",
    fromCloudbeds: "La lista viene de Cloudbeds. Por ahora es de ejemplo; se conecta en la fase 7. Aquí cambias el título y el texto.",
    everyDay: "Sin día fijo", free: "Escribe 0 si es gratis",
    fields: {
      title: "Título", text: "Texto", button: "Botón", name: "Nombre", question: "Pregunta", answer: "Respuesta", caption: "Pie de foto", priceNote: "Nota del precio", seoTitle: "Título", seoDescription: "Descripción",
      quote: "Reseña", author: "Autor", source: "Fuente", url: "Enlace a la reseña", price: "Precio en MXN", days: "Días", time: "Hora", image: "Foto", video: "Video",
      link: "Enlace del botón", menu: "Enlace del menú", whatsapp: "WhatsApp de recepción", instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", map: "Google Maps", booking: "Reservas de Cloudbeds",
    } as Record<string, string>,
    pages: {
      home: "Inicio", activities: "Actividades", rooms: "Habitaciones", experiences: "Experiencias", gallery: "Galería", restaurant: "Restaurante", groups: "Grupos", contact: "Contacto", book: "Reservar", privacy: "Aviso de privacidad", cookies: "Cookies", site: "Enlaces generales",
    } as Record<PageSlug | "site", string>,
    blocks: {
      hero: "Portada", page_title: "Encabezado", direct: "Reserva directa", activities_preview: "Actividades", tours_preview: "Experiencias", rooms_preview: "Habitaciones", amenities: "Qué hay en la casa", lagoon: "La laguna", location: "Ubicación", reviews: "Reseñas", faq: "Preguntas frecuentes",
      activities_list: "Lista de actividades", rooms_list: "Lista de habitaciones", tours_list: "Lista de experiencias", gallery: "Fotos", promos: "Promos", menu: "Menú", table_form: "Formulario de mesa", groups: "Grupos", contact: "Escríbenos", engine: "Motor de reservas", legal: "Texto", site: "Enlaces", agenda: "Agenda de la semana",
    } as Record<BlockType, string>,
    fromPage: "Las fichas se editan en su propia página.", fromAgenda: "El contenido sale de Agenda, en el menú. Aquí solo cambias estos textos.", scheduleNote: "Si esta actividad está ligada a la agenda, la web usa los días y la hora de la semana activa.",
    previewBar: "Vista previa del borrador. El público aún no la ve.", backToEditor: "Volver al editor",
  },
};
type Strings = typeof es;

const en: Strings = {
  notifications: { title: "Notifications", open: "Open notifications", unread: "unread", empty: "You have no notifications.", readAll: "Mark all as read" },
  requests: {
    status: { new: "New", in_review: "In review", in_progress: "In progress", done: "Done", rejected: "Rejected" },
    all: "All", thisMonth: "this month", total: "in total", noLimit: "no limit", empty: "No requests with this status.", newOne: "Request a change",
    intro: "Tell us what you want to change on the website. We'll let you know as it moves forward.",
    title: "What needs to change", description: "Details", descriptionHint: "Which page it's on and how it should look.", files: "Attachments", filesHint: "Up to 5 images or PDFs, 8 MB each.", send: "Send request", sending: "Sending…",
    needTitle: "Write what needs to change.", badFiles: "A file isn't an image or PDF, or is over 8 MB. Choose them again.",
    back: "All requests", sentBy: "Sent by", changeStatus: "Status", comments: "Comments", noComments: "No comments yet.", comment: "Write a comment", addComment: "Comment",
  },
  tables: {
    status: { pending: "Pending", confirmed: "Confirmed", cancelled: "Cancelled" },
    upcoming: "Upcoming", past: "Past", empty: "No upcoming reservations.", people: "people", confirm: "Confirm", cancel: "Cancel", reopen: "Back to pending",
    hidden: "Your level doesn't show phones or emails.", note: "Confirming or cancelling here doesn't message the customer. Let them know by phone or email.",
  },
  editor: {
    intro: "Choose a page. Your changes don't show on the website until you publish.",
    draft: "Has a draft", pending: "to translate", toConfirm: "to confirm", published: "Published", never: "Initial content",
    back: "All pages", language: "Language you're editing", save: "Save draft", saving: "Saving…", saved: "Draft saved", unsaved: "Unsaved changes", noChanges: "No changes",
    preview: "Preview", previewFirst: "Save the draft to see it", publish: "Publish", discard: "Discard draft", publishedOk: "Published. It's live on the website.", viewWeb: "View on the website", discarded: "Draft discarded", restored: "That version is now your draft. Check it and publish.",
    publishTitle: "Publish this page?", publishText: "It goes live right away. The current version is kept in case you want it back.",
    publishPending: "Some texts still need translating. Those languages keep showing the previous text:", publishConfirm: "items are still marked “to confirm”.",
    discardTitle: "Discard the draft?", discardText: "You'll lose the changes you haven't published. The website stays the same.", leaveTitle: "You have unsaved changes", leaveText: "If you leave now, you'll lose them.", leave: "Leave without saving", stay: "Keep editing", cancel: "Cancel",
    conflict: "Someone else saved this page while you were editing. Copy what you need and reload to see the new version.", invalid: "Some fields need fixing.", failed: "We couldn't save. Try again.", reload: "Reload",
    invalidField: "Check this value", visible: "Visible", hidden: "Hidden", show: "Show", hide: "Hide", up: "Move up", down: "Move down", confirmData: "It's correct", needsConfirm: "To confirm",
    needsTranslation: "Needs translating", translationOk: "Keep as is", original: "In Spanish", addItem: "Add", removeItem: "Remove", untitled: "Untitled",
    versions: "Previous versions", restore: "Go back to this one", initial: "Initial content", by: "by", seo: "How it looks in search engines", exampleReview: "Sample review: it isn't published. Write a real one, with author and source.",
    choosePhoto: "Choose photo", chooseVideo: "Choose video", changeMedia: "Change", removeMedia: "Remove", library: "Photos and videos", upload: "Upload file", uploading: "Uploading…", emptyLibrary: "No files yet.", drawing: "A placeholder drawing is showing",
    mediaErrors: { type: "That file can't be used. Upload JPG, PNG, WebP, GIF, MP4 or WebM.", size: "The photo is too heavy: 15 MB max.", video_size: "The video is too heavy: 12 MB max. Trim it or export it in 1080p.", small: "The photo is too small and would look blurry: its longest side must be at least 600 pixels.", long: "The video is too long: 30 seconds max.", large: "The video is larger than needed. Export it in 1080p." },
    about: "What it shows", aboutHint: "For example: yoga on the dock. This names the file for Google.",
    mediaRules: { image: "JPG, PNG, WebP or GIF up to 15 MB. The photo is reduced to about 200 KB so the website loads fast.", video: "MP4 or WebM up to 12 MB, 30 seconds and 1080p. It plays without sound." },
    otherPhotos: "More photos for the gallery", addPhoto: "Add photo", roomKind: "Type", roomKinds: { private: "Private", shared: "Shared" }, features: "What it includes", linkHint: "If you leave it empty, it opens WhatsApp.",
    fromCloudbeds: "The list comes from Cloudbeds. For now it is sample data; it connects in phase 7. Here you change the title and the text.",
    everyDay: "No fixed day", free: "Write 0 if it's free",
    fields: {
      title: "Title", text: "Text", button: "Button", name: "Name", question: "Question", answer: "Answer", caption: "Caption", priceNote: "Price note", seoTitle: "Title", seoDescription: "Description",
      quote: "Review", author: "Author", source: "Source", url: "Link to the review", price: "Price in MXN", days: "Days", time: "Time", image: "Photo", video: "Video",
      link: "Button link", menu: "Menu link", whatsapp: "Reception WhatsApp", instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", map: "Google Maps", booking: "Cloudbeds booking",
    },
    pages: {
      home: "Home", activities: "Activities", rooms: "Rooms", experiences: "Experiences", gallery: "Gallery", restaurant: "Restaurant", groups: "Groups", contact: "Contact", book: "Book", privacy: "Privacy notice", cookies: "Cookies", site: "General links",
    },
    blocks: {
      hero: "Cover", page_title: "Heading", direct: "Direct booking", activities_preview: "Activities", tours_preview: "Experiences", rooms_preview: "Rooms", amenities: "What's in the house", lagoon: "The lagoon", location: "Location", reviews: "Reviews", faq: "FAQ",
      activities_list: "Activity list", rooms_list: "Room list", tours_list: "Experience list", gallery: "Photos", promos: "Deals", menu: "Menu", table_form: "Table form", groups: "Groups", contact: "Write to us", engine: "Booking engine", legal: "Text", site: "Links", agenda: "This week's agenda",
    },
    fromPage: "The items are edited on their own page.", fromAgenda: "The content comes from Agenda, in the menu. Here you only change these texts.", scheduleNote: "If this activity is linked to the agenda, the website uses the days and time from the active week.",
    previewBar: "Draft preview. The public can't see it yet.", backToEditor: "Back to the editor",
  },
};

/** Textos de solicitudes, reservaciones, avisos y editor. Se unen a `hubStrings`. */
export const hubWebStrings: Record<HubLang, Strings> = { es, en };
