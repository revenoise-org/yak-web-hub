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
  house: {
    intro: "Llena los campos y la web los toma sola. Al guardar, se ve en internet al momento.", tabs: { house: "Casa", contact: "Redes y contacto", rooms: "Habitaciones", experiences: "Experiencias", activities: "Actividades", restaurant: "Restaurante", frame: "Menú y footer", seo: "Buscadores" }, save: "Guardar y publicar", saved: "Guardado. Ya se ve en la web.",
    draft: "Esta página tiene un borrador sin publicar en el editor. Aquí ves los datos de ese borrador: al guardar, estos datos se publican y el resto sigue como borrador.",
    pull: "Traer de Cloudbeds", pulling: "Consultando Cloudbeds…", noKey: "Falta la llave de Cloudbeds. Se pega en Configuración, Llaves.", goKeys: "Ir a Llaves", pullFailed: "Cloudbeds no respondió. Revisa que la llave tenga permiso de leer cuartos y datos del hotel.",
    pullTitle: "Traer de Cloudbeds", pullText: "Elige qué llenar. Nada se publica hasta que guardes.", empty: "Cloudbeds no mandó datos.", into: "Poner en", newRoom: "Habitación nueva", skip: "No traer", apply: "Llenar campos", applied: "Campos llenos. Revisa y guarda.", photosFailed: "fotos no se pudieron traer.", now: "Ahora", blank: "Vacío",
    fill: { name: "Nombre", text: "Descripción", details: "Tipo, personas y qué incluye", photos: "Fotos", amenities: "Servicios" }, language: "Los textos entran en el idioma que estás editando:",
  },
  seo: {
    shareAll: "Imagen al compartir la web", shareAllHint: "Sale en WhatsApp y Facebook. Mejor horizontal. Sin foto, sale el título sobre un color.", icon: "Ícono de la pestaña del navegador", iconHint: "Cuadrado, de al menos 600 píxeles. Sin ícono, sale el logo.",
    pages: "Cómo sale cada página en Google", preview: "Así se vería en Google", share: "Imagen al compartir esta página", shareHint: "Sin foto, usa la de toda la web.", roomPhoto: "Al compartir la habitación sale su primera foto.",
    draft: "Hay páginas con un borrador sin publicar en el editor. Aquí ves los textos de ese borrador: al guardar se publican estos, y el resto sigue como borrador.", clash: "No se guardó:",
  },
  translate: {
    button: "Traducir con IA", title: "Traducir con IA", nothing: "No hay textos por traducir", text: "texto por traducir a", texts: "textos por traducir a",
    intro: "Claude traduce solo lo marcado “Falta traducir” y llena los campos. Nada se ve en la web hasta que guardes y publiques.", cost: "Usa tu propia llave y se cobra a tu cuenta de Claude. Solo Super admin ve este botón.",
    start: "Traducir", working: "Traduciendo. Puede tardar un par de minutos; no cierres esta ventana.", stop: "Detener al terminar este grupo", done: "Textos traducidos:", review: "Cambia de idioma para revisarlos y guarda.", left: "siguen por traducir. Puedes intentarlo otra vez.", again: "Intentar de nuevo", close: "Listo",
    errors: { refused: "Claude no quiso traducir estos textos. Revísalos.", long: "La traducción quedó incompleta. Inténtalo de nuevo.", failed: "No se pudo traducir. Inténtalo de nuevo." } as Record<string, string>,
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
    fromHouse: "Estos datos también se llenan en", goHouse: "Configuración de la web", seoAll: "Todas las páginas juntas, con imagen para compartir, en", goSeo: "Buscadores", roomSeo: "Si los dejas vacíos, usa el nombre y la descripción de la habitación.", letters: "letras", tooLong: "Google puede cortarlo",
    contactHint: "Se ven en la web. Pon solo los públicos del negocio, nunca los personales de alguien.",
    nav: { title: "Páginas", hint: "El orden es el mismo en el menú y en el footer. Quitar una página de aquí no la borra: su enlace sigue abriendo.", where: "Dónde sale", places: { menu: "Menú", footer: "Footer" } },
    badge: { label: "Submarca de la sección", none: "Ninguna", side: "Lado", sides: { left: "Izquierda", right: "Derecha" }, size: "Tamaño", sizes: { s: "Chico", m: "Mediano", l: "Grande" } },
    everyDay: "Sin día fijo", free: "Escribe 0 si es gratis",
    fields: {
      cardTitle: "Último paso: título", cardText: "Último paso: texto", checkIn: "Llegada desde", checkOut: "Salida hasta", street: "Calle y número", postalCode: "Código postal", city: "Ciudad", region: "Estado", openTime: "Abre", closeTime: "Cierra", people: "Personas máximo", cloudbedsId: "ID en Cloudbeds", code: "Código corto en Cloudbeds", 
      title: "Título", text: "Texto", button: "Botón", name: "Nombre", question: "Pregunta", answer: "Respuesta", caption: "Pie de foto", priceNote: "Nota del precio", seoTitle: "Título en buscadores (metatítulo)", seoDescription: "Descripción en buscadores (metadescripción)", footTitle: "Frase del footer", footText: "Texto del footer (solo en computadora)", phone: "Teléfono público", email: "Correo público", youtube: "YouTube", tripadvisor: "Tripadvisor", google: "Perfil de Google",
      quote: "Reseña", author: "Autor", source: "Fuente", url: "Enlace a la reseña", price: "Precio en MXN", days: "Días", time: "Hora", image: "Foto", video: "Video",
      link: "Enlace del botón", menu: "Enlace del menú", whatsapp: "WhatsApp de recepción", instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", map: "Google Maps", booking: "Reservas de Cloudbeds",
    } as Record<string, string>,
    pages: {
      home: "Inicio", activities: "Actividades", rooms: "Habitaciones", experiences: "Experiencias", gallery: "Galería", restaurant: "Restaurante", groups: "Grupos", contact: "Contacto", book: "Reservar", privacy: "Aviso de privacidad", cookies: "Cookies", site: "Enlaces generales",
    } as Record<PageSlug | "site", string>,
    blocks: {
      hero: "Portada", page_title: "Encabezado", direct: "Reserva directa", agenda_preview: "Lo que viene en la agenda", activities_preview: "Actividades", tours_preview: "Experiencias", rooms_preview: "Habitaciones", amenities: "Qué hay en la casa", lagoon: "La laguna", location: "Ubicación", reviews: "Reseñas", faq: "Preguntas frecuentes",
      activities_list: "Lista de actividades", rooms_list: "Lista de habitaciones", tours_list: "Lista de experiencias", gallery: "Fotos", promos: "Promos", menu: "Menú", table_form: "Formulario de mesa", groups: "Grupos", contact: "Escríbenos", engine: "Motor de reservas", legal: "Texto", site: "Enlaces", site_frame: "Menú y footer", agenda: "Agenda de la semana",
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
  house: {
    intro: "Fill in the fields and the website picks them up. When you save, it shows online right away.", tabs: { house: "House", contact: "Social and contact", rooms: "Rooms", experiences: "Experiences", activities: "Activities", restaurant: "Restaurant", frame: "Menu and footer", seo: "Search engines" }, save: "Save and publish", saved: "Saved. It's on the website now.",
    draft: "This page has an unpublished draft in the editor. You see that draft's data here: when you save, this data goes live and the rest stays a draft.",
    pull: "Bring from Cloudbeds", pulling: "Asking Cloudbeds…", noKey: "The Cloudbeds key is missing. Paste it in Settings, Keys.", goKeys: "Go to Keys", pullFailed: "Cloudbeds didn't answer. Check that the key can read rooms and hotel details.",
    pullTitle: "Bring from Cloudbeds", pullText: "Choose what to fill in. Nothing goes live until you save.", empty: "Cloudbeds sent no data.", into: "Put it in", newRoom: "New room", skip: "Don't bring", apply: "Fill in fields", applied: "Fields filled in. Review and save.", photosFailed: "photos couldn't be brought in.", now: "Now", blank: "Empty",
    fill: { name: "Name", text: "Description", details: "Type, people and what's included", photos: "Photos", amenities: "Amenities" }, language: "Texts go into the language you're editing:",
  },
  seo: {
    shareAll: "Image when sharing the website", shareAllHint: "Shows on WhatsApp and Facebook. Landscape works best. Without a photo, the title shows on a color.", icon: "Browser tab icon", iconHint: "Square, at least 600 pixels. Without an icon, the logo shows.",
    pages: "How each page looks on Google", preview: "How it would look on Google", share: "Image when sharing this page", shareHint: "Without a photo, it uses the one for the whole website.", roomPhoto: "Sharing a room shows its first photo.",
    draft: "Some pages have an unpublished draft in the editor. You see that draft's texts here: when you save, these go live and the rest stays a draft.", clash: "Not saved:",
  },
  translate: {
    button: "Translate with AI", title: "Translate with AI", nothing: "Nothing to translate", text: "text to translate into", texts: "texts to translate into",
    intro: "Claude translates only what is marked “Needs translating” and fills in the fields. Nothing shows on the website until you save and publish.", cost: "It uses your own key and is charged to your Claude account. Only Super admins see this button.",
    start: "Translate", working: "Translating. It can take a couple of minutes; keep this window open.", stop: "Stop after this group", done: "Texts translated:", review: "Switch languages to review them, then save.", left: "still need translating. You can try again.", again: "Try again", close: "Done",
    errors: { refused: "Claude declined to translate these texts. Review them.", long: "The translation was cut short. Try again.", failed: "We couldn't translate. Try again." } as Record<string, string>,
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
    fromHouse: "You can also fill this in on", goHouse: "Website settings", seoAll: "All pages together, with an image for sharing, in", goSeo: "Search engines", roomSeo: "If you leave them empty, it uses the room's name and description.", letters: "characters", tooLong: "Google may cut it off",
    contactHint: "These show on the website. Use only the business's public ones, never someone's personal details.",
    nav: { title: "Pages", hint: "The order is the same in the menu and the footer. Removing a page here doesn't delete it: its link still opens.", where: "Where it shows", places: { menu: "Menu", footer: "Footer" } },
    badge: { label: "Section sub-brand", none: "None", side: "Side", sides: { left: "Left", right: "Right" }, size: "Size", sizes: { s: "Small", m: "Medium", l: "Large" } },
    everyDay: "No fixed day", free: "Write 0 if it's free",
    fields: {
      cardTitle: "Last step: title", cardText: "Last step: text", checkIn: "Check-in from", checkOut: "Check-out until", street: "Street and number", postalCode: "Postal code", city: "City", region: "State", openTime: "Opens", closeTime: "Closes", people: "Sleeps up to", cloudbedsId: "ID in Cloudbeds", code: "Short code in Cloudbeds", 
      title: "Title", text: "Text", button: "Button", name: "Name", question: "Question", answer: "Answer", caption: "Caption", priceNote: "Price note", seoTitle: "Title in search engines (meta title)", seoDescription: "Description in search engines (meta description)", footTitle: "Footer phrase", footText: "Footer text (computers only)", phone: "Public phone", email: "Public email", youtube: "YouTube", tripadvisor: "Tripadvisor", google: "Google profile",
      quote: "Review", author: "Author", source: "Source", url: "Link to the review", price: "Price in MXN", days: "Days", time: "Time", image: "Photo", video: "Video",
      link: "Button link", menu: "Menu link", whatsapp: "Reception WhatsApp", instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", map: "Google Maps", booking: "Cloudbeds booking",
    },
    pages: {
      home: "Home", activities: "Activities", rooms: "Rooms", experiences: "Experiences", gallery: "Gallery", restaurant: "Restaurant", groups: "Groups", contact: "Contact", book: "Book", privacy: "Privacy notice", cookies: "Cookies", site: "General links",
    },
    blocks: {
      hero: "Cover", page_title: "Heading", direct: "Direct booking", agenda_preview: "Coming up in the agenda", activities_preview: "Activities", tours_preview: "Experiences", rooms_preview: "Rooms", amenities: "What's in the house", lagoon: "The lagoon", location: "Location", reviews: "Reviews", faq: "FAQ",
      activities_list: "Activity list", rooms_list: "Room list", tours_list: "Experience list", gallery: "Photos", promos: "Deals", menu: "Menu", table_form: "Table form", groups: "Groups", contact: "Write to us", engine: "Booking engine", legal: "Text", site: "Links", site_frame: "Menu and footer", agenda: "This week's agenda",
    },
    fromPage: "The items are edited on their own page.", fromAgenda: "The content comes from Agenda, in the menu. Here you only change these texts.", scheduleNote: "If this activity is linked to the agenda, the website uses the days and time from the active week.",
    previewBar: "Draft preview. The public can't see it yet.", backToEditor: "Back to the editor",
  },
};

/** Textos de solicitudes, reservaciones, avisos y editor. Se unen a `hubStrings`. */
export const hubWebStrings: Record<HubLang, Strings> = { es, en };
