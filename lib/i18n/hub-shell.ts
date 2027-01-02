import { client } from "@/client";
import type { HubLang } from "@/lib/data/types";

const es = {
  shell: {
    sections: "Secciones", overview: "Vista general", changeSection: "Cambiar de sección", favorites: "Favoritos", addFavorite: "Agregar a favoritos", removeFavorite: "Quitar de favoritos", account: "Tu cuenta", language: "Idioma", closeWall: "Cerrar Wall", hideMenu: "Ocultar el menú", showMenu: "Mostrar el menú",
    shortcuts: "Accesos", shortcutsCount: "páginas", all: "Todos", allFeminine: "Todas", actions: "Acciones", table: "Ver en tabla", cards: "Ver en tarjetas", copy: "Copiar", copied: "Copiado", copyFailed: "No se pudo copiar. Selecciona el texto y cópialo a mano.", count: "registros", one: "registro",
    formNote: "Los campos con * son obligatorios.", welcome: client.welcome.es, clear: "Quitar filtros", openLink: "Abrir",
  },
  canvas: {
    frame: "Tu página. Haz clic en un texto o una foto para cambiarlo.", desktop: "Computadora", mobile: "Celular", device: "Cómo se ve", sections: "Secciones de la página", hint: "Haz clic en cualquier texto o foto de la página, o elige una sección.", back: "Todas las secciones", editPage: "Editar esa página", more: "Buscadores y versiones",
  },
  columns: {
    name: "Nombre", category: "Categoría", phone: "Teléfono", email: "Correo", country: "País", bank: "Banco", notes: "Notas", link: "Dirección", date: "Fecha", time: "Horario", attendees: "Asistentes", topics: "Temas", agreements: "Acuerdos",
    price: "Precio", days: "Días", validity: "Vigencia", state: "Estado", guests: "Huéspedes", visitors: "Visitantes", talent: "Talento", type: "Tipo", genre: "Género", description: "Descripción", people: "Personas", contact: "Contacto",
    discount: "Descuento", minNights: "Noches mínimas", units: "Unidades", from: "Desde", request: "Solicitud", author: "Quién la pidió", created: "Creada", page: "Página", published: "Publicada", pending: "Pendientes", level: "Nivel", expires: "Vence", kind: "Clase", when: "Cuándo", connection: "Conexión", last: "Última consulta", key: "Llave", who: "Quién", what: "Qué hizo", status: "Estatus", tags: "Etiquetas", calendar: "Calendario", origin: "Origen", code: "Código", free: "Libres", used: "Se usa en", color: "Color", other: "En inglés",
  },
  groupAbout: {
    docs: "La marca, los links, los mensajes, los contactos y las minutas.", metrics: "Cómo van la web, los anuncios, las redes y la operación.", agenda: "Lo que pasa en la casa, de día y de noche.",
    operations: "Cuartos, promociones, disponibilidad y mesas.", web: "Pide cambios para la web o edítala.", settings: "Cómo funciona el Hub y quién entra.",
  },
  look: {
    intro: "Cambia cómo se ve el Hub para todo el equipo. La web pública no cambia.", brand: "Identidad", brandNote: "El nombre, el logo y el ícono con los que se presenta el Hub.", name: "Nombre del Hub", hideName: "Mostrar solo el logo, sin el nombre", logo: "Logo", logoNote: "Para fondos claros. PNG o SVG sin fondo.", logoDark: "Logo para fondo oscuro", logoDarkNote: "Para modo oscuro y sobre fotos. Sin él, se usa el otro logo.",
    icon: "Ícono de la pestaña (favicon)", iconNote: "Cuadrado, de 192 px o más. Tras guardar, el navegador puede tardar en mostrarlo.", upload: "Subir archivo", uploading: "Subiendo…", brandErrors: { type: "Ese archivo no se puede usar. Sube un PNG, SVG, JPG o WebP.", size: "El archivo pesa más de 4 MB.", small: "La imagen es muy chica. Sube una de 64 px o más." },
    fonts: "Tipografías", fontsNote: "Las dos primeras son las de la marca. Branding y la web siguen usando las de la marca.", fontUses: { heading: "Títulos", body: "Textos" }, fontTitle: "Así se ven los títulos", fontText: "Y así se leen los textos del Hub: menús, tablas y descripciones. 0123456789",
    photos: "Fotos de portada", photosNote: "Las fotos que subas quedan en la biblioteca de la web y cualquiera con su dirección puede verlas.",
    home: "Inicio (Hola, nombre)", login: "Pantalla de entrada", noPhoto: "Sin foto", original: "Volver al original", focus: "Qué parte se ve", focusNames: { top: "Arriba", center: "Centro", bottom: "Abajo" },
    welcome: "Frase de bienvenida", welcomeNote: "Sale debajo de tu nombre en el inicio. Vacía, usa la original.", welcomeInitial: client.welcome, langs: { es: "En español", en: "En inglés" },
    colors: "Colores", colorsNote: "Las opciones salen de la paleta de la marca. El color de las letras se ajusta solo.", themes: { light: "Modo claro", dark: "Modo oscuro" }, colorNames: { primary: "Botones", accent: "Menú elegido e íconos", background: "Fondo" },
    other: "Otro", sampleMenu: "Menú", sampleButton: "Botón", sampleText: "Texto de ejemplo", problems: { read: "Con este color no se leen bien las letras. Elige otro.", hidden: "Este color se confunde con el fondo. Elige otro." },
    allOriginal: "Todo como el original", unsaved: "Tienes cambios sin guardar.", save: "Guardar", saving: "Guardando…",
  },
  modules: {
    intro: "Apaga lo que este Hub no usa. Deja de salir en el menú y en Home, y su enlace directo ya no abre.", on: "Encendida", off: "Apagada", wall: "Los mensajes del equipo.",
    note: "Apagar no borra nada: al volver a encender, todo sigue ahí. Settings siempre queda encendido, y la web pública no cambia.", closedTitle: "Esta parte está apagada", closed: "Un Super admin la puede encender en Settings → Módulos.",
  },
  about: {
    home: "Resumen del día y accesos.", branding: "La marca completa: historia, logo, color, letras y fotos.", links: "Las direcciones que usamos todos los días.", messages: "Respuestas listas para copiar y mandar.", contacts: "El equipo de trabajo y proveedores.", minutes: "Lo que se habló y se acordó en cada reunión.",
    metrics_web: "Visitas y reservaciones que llegan por la web.", metrics_ads: "Qué tanto rinden los anuncios.", metrics_organic: "Cómo crecen las redes sin anuncios.", metrics_operation: "Ocupación, noches e ingresos.", metrics_reports: "Explicaciones escritas por IA a partir de cada tablero.",
    agenda_week: "Las actividades y noches de la semana.", agenda_activities: "El catálogo de actividades y sus horarios.", agenda_events: "Eventos nocturnos, géneros, temáticas y más.", agenda_talent: "DJs, músicos e instructores, con sus fechas.", agenda_promos: "Promociones del bar y su vigencia.", agenda_results: "Asistencia, ventas y objetivos.", agenda_flyers: "Videos de la semana, cada día y cada actividad.",
    ops_promotions: "Descuentos de hospedaje.", ops_rooms: "Tipos de cuarto y precios.", ops_availability: "Lugares libres por noche.", table_reservations: "Mesas que piden los clientes desde la web.",
    request_new: "Pide un cambio para la web.", request_status: "En qué van los cambios que pidieron.", web_info: "Horarios, habitaciones, redes, menú y cómo sale la web en Google.", web_editor: "Cambia textos y fotos sobre la página real.",
    settings_users: "Quién entra al Hub y con qué nivel.", settings_levels: "Qué puede ver y hacer cada nivel.", settings_lists: "Las opciones de cada lista desplegable.", settings_appearance: "El nombre, el logo, las letras, las fotos y los colores del Hub.", settings_modules: "Enciende o apaga secciones y pantallas.", settings_innovation: "Lo que se invierte en la web y el Hub, para calcular el ROI.", settings_account: "Tu llave de Claude para los reportes.", settings_keys: "Agrega, cambia o quita las llaves de cada conexión.", settings_tracking: "Google, Meta y TikTok: qué medir en la web.", settings_monitoring: "Caídas, avisos y registro de todo lo que pasa.",
  },
};
export type ShellStrings = typeof es;

const en: ShellStrings = {
  shell: {
    sections: "Sections", overview: "Overview", changeSection: "Change section", favorites: "Favorites", addFavorite: "Add to favorites", removeFavorite: "Remove from favorites", account: "Your account", language: "Language", closeWall: "Close Wall", hideMenu: "Hide the menu", showMenu: "Show the menu",
    shortcuts: "Shortcuts", shortcutsCount: "pages", all: "All", allFeminine: "All", actions: "Actions", table: "Table view", cards: "Card view", copy: "Copy", copied: "Copied", copyFailed: "It couldn\'t be copied. Select the text and copy it by hand.", count: "records", one: "record",
    formNote: "Fields marked * are required.", welcome: client.welcome.en, clear: "Clear filters", openLink: "Open",
  },
  canvas: {
    frame: "Your page. Click any text or photo to change it.", desktop: "Computer", mobile: "Phone", device: "How it looks", sections: "Page sections", hint: "Click any text or photo on the page, or choose a section.", back: "All sections", editPage: "Edit that page", more: "Search engines and versions",
  },
  columns: {
    name: "Name", category: "Category", phone: "Phone", email: "Email", country: "Country", bank: "Bank", notes: "Notes", link: "Address", date: "Date", time: "Time", attendees: "Attendees", topics: "Topics", agreements: "Agreements",
    price: "Price", days: "Days", validity: "Valid", state: "Status", guests: "Guests", visitors: "Visitors", talent: "Talent", type: "Type", genre: "Genre", description: "Description", people: "People", contact: "Contact",
    discount: "Discount", minNights: "Minimum nights", units: "Units", from: "From", request: "Request", author: "Requested by", created: "Created", page: "Page", published: "Published", pending: "Pending", level: "Level", expires: "Expires", kind: "Kind", when: "When", connection: "Connection", last: "Last check", key: "Key", who: "Who", what: "What they did", status: "Status", tags: "Tags", calendar: "Calendar", origin: "Source", code: "Code", free: "Free", used: "Used in", color: "Color", other: "In Spanish",
  },
  groupAbout: {
    docs: "The brand, links, messages, contacts and minutes.", metrics: "How the website, ads, social media and operations are doing.", agenda: "What happens at the house, day and night.",
    operations: "Rooms, promos, availability and tables.", web: "Request changes to the website, or edit it.", settings: "How the Hub works and who can enter.",
  },
  look: {
    intro: "Change how the Hub looks for the whole team. The public website doesn't change.", brand: "Identity", brandNote: "The name, logo and icon the Hub goes by.", name: "Hub name", hideName: "Show only the logo, without the name", logo: "Logo", logoNote: "For light backgrounds. PNG or SVG with no background.", logoDark: "Logo for dark backgrounds", logoDarkNote: "For dark mode and over photos. Without it, the other logo is used.",
    icon: "Tab icon (favicon)", iconNote: "Square, 192 px or larger. After saving, the browser may take a while to show it.", upload: "Upload file", uploading: "Uploading…", brandErrors: { type: "That file can't be used. Upload a PNG, SVG, JPG or WebP.", size: "The file is over 4 MB.", small: "The image is too small. Upload one of 64 px or more." },
    fonts: "Fonts", fontsNote: "The first two are the brand's. Branding and the website keep using the brand fonts.", fontUses: { heading: "Headings", body: "Text" }, fontTitle: "This is how headings look", fontText: "And this is how the Hub's text reads: menus, tables and descriptions. 0123456789",
    photos: "Cover photos", photosNote: "Photos you upload go to the website library, and anyone with their address can see them.",
    home: "Home (Hello, name)", login: "Sign-in screen", noPhoto: "No photo", original: "Back to the original", focus: "Visible part", focusNames: { top: "Top", center: "Center", bottom: "Bottom" },
    welcome: "Welcome line", welcomeNote: "Shown under your name on Home. Leave it empty to use the original.", welcomeInitial: client.welcome, langs: { es: "In Spanish", en: "In English" },
    colors: "Colors", colorsNote: "The options come from the brand palette. Text color adjusts by itself.", themes: { light: "Light mode", dark: "Dark mode" }, colorNames: { primary: "Buttons", accent: "Selected menu and icons", background: "Background" },
    other: "Other", sampleMenu: "Menu", sampleButton: "Button", sampleText: "Sample text", problems: { read: "Text is hard to read on this color. Choose another.", hidden: "This color blends into the background. Choose another." },
    allOriginal: "Everything back to the original", unsaved: "You have unsaved changes.", save: "Save", saving: "Saving…",
  },
  modules: {
    intro: "Turn off what this Hub doesn't use. It leaves the menu and Home, and its direct link no longer opens.", on: "On", off: "Off", wall: "Team messages.",
    note: "Turning something off deletes nothing: turn it back on and everything is still there. Settings always stays on, and the public website doesn't change.", closedTitle: "This part is off", closed: "A Super admin can turn it on in Settings → Modules.",
  },
  about: {
    home: "Today at a glance, plus shortcuts.", branding: "The whole brand: story, logo, color, type and photos.", links: "The addresses we use every day.", messages: "Replies ready to copy and send.", contacts: "The work team and suppliers.", minutes: "What each meeting covered and agreed.",
    metrics_web: "Visits and bookings that come through the website.", metrics_ads: "How well the ads perform.", metrics_organic: "How social media grows without ads.", metrics_operation: "Occupancy, nights and income.", metrics_reports: "AI-written explanations of each dashboard.",
    agenda_week: "This week's activities and nights.", agenda_activities: "The activity catalog and its times.", agenda_events: "Night events, genres, themes and more.", agenda_talent: "DJs, musicians and instructors, with their dates.", agenda_promos: "Bar promos and when they're valid.", agenda_results: "Attendance, sales and goals.", agenda_flyers: "Videos for the week, each day and each activity.",
    ops_promotions: "Discounts on stays.", ops_rooms: "Room types and prices.", ops_availability: "Free spots per night.", table_reservations: "Tables guests request on the website.",
    request_new: "Ask for a change to the website.", request_status: "Where each requested change stands.", web_info: "Hours, rooms, social links, menu and how the website looks on Google.", web_editor: "Change text and photos on the real page.",
    settings_users: "Who can enter the Hub, and their level.", settings_levels: "What each level can see and do.", settings_lists: "The options in every dropdown list.", settings_appearance: "The Hub's name, logo, photos and colors.", settings_modules: "Turn sections and screens on or off.", settings_innovation: "What is invested in the website and the Hub, to work out ROI.", settings_account: "Your Claude key for reports.", settings_keys: "Add, change or remove each connection's keys.", settings_tracking: "Google, Meta and TikTok: what to measure on the website.", settings_monitoring: "Outages, alerts and a log of everything that happens.",
  },
};

/** Textos del menú, las tablas y Home. Se unen a `hubStrings`. */
export const hubShellStrings: Record<HubLang, ShellStrings> = { es, en };
