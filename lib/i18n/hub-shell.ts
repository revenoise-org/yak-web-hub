import type { HubLang } from "@/lib/data/types";

const es = {
  shell: {
    sections: "Secciones", changeSection: "Cambiar de sección", favorites: "Favoritos", addFavorite: "Agregar a favoritos", removeFavorite: "Quitar de favoritos", account: "Tu cuenta", language: "Idioma", closeWall: "Cerrar Wall",
    shortcuts: "Accesos", shortcutsCount: "páginas", all: "Todos", allFeminine: "Todas", actions: "Acciones", table: "Ver en tabla", cards: "Ver en tarjetas", copy: "Copiar", copied: "Copiado", count: "registros", one: "registro",
    formNote: "Los campos con * son obligatorios.", welcome: "La casa junto a la laguna, por dentro", clear: "Quitar filtros", openLink: "Abrir",
  },
  canvas: {
    frame: "Tu página. Haz clic en un texto o una foto para cambiarlo.", desktop: "Computadora", mobile: "Celular", device: "Cómo se ve", sections: "Secciones de la página", hint: "Haz clic en cualquier texto o foto de la página, o elige una sección.", back: "Todas las secciones", editPage: "Editar esa página", more: "Buscadores y versiones",
  },
  columns: {
    name: "Nombre", category: "Categoría", phone: "Teléfono", email: "Correo", country: "País", bank: "Banco", notes: "Notas", link: "Dirección", date: "Fecha", time: "Horario", attendees: "Asistentes", topics: "Temas", agreements: "Acuerdos",
    price: "Precio", days: "Días", validity: "Vigencia", state: "Estado", guests: "Huéspedes", visitors: "Visitantes", talent: "Talento", type: "Tipo", genre: "Género", description: "Descripción", people: "Personas", contact: "Contacto",
    discount: "Descuento", minNights: "Noches mínimas", units: "Unidades", from: "Desde", request: "Solicitud", author: "Quién la pidió", created: "Creada", page: "Página", published: "Publicada", pending: "Pendientes", level: "Nivel", expires: "Vence", kind: "Clase", when: "Cuándo", connection: "Conexión", last: "Última consulta", key: "Llave", who: "Quién", what: "Qué hizo", status: "Estatus", tags: "Etiquetas", calendar: "Calendario", origin: "Origen", code: "Código", free: "Libres", used: "Se usa en", color: "Color", other: "En inglés",
  },
  about: {
    home: "Resumen del día y accesos.", branding: "La marca completa: historia, logo, color, letras y fotos.", links: "Las direcciones que usamos todos los días.", contacts: "Proveedores, equipo y talento.", minutes: "Lo que se habló y se acordó en cada reunión.",
    metrics_web: "Visitas y reservaciones que llegan por la web.", metrics_ads: "Qué tanto rinden los anuncios.", metrics_organic: "Cómo crecen las redes sin anuncios.", metrics_operation: "Ocupación, noches e ingresos.", metrics_reports: "Explicaciones escritas por IA a partir de cada tablero.",
    agenda_week: "Las actividades y noches de la semana.", agenda_activities: "El catálogo de actividades y sus horarios.", agenda_events: "Eventos nocturnos, géneros, temáticas y más.", agenda_promos: "Promociones del bar y su vigencia.", agenda_results: "Asistencia, ventas y objetivos.",
    ops_promotions: "Descuentos de hospedaje.", ops_rooms: "Tipos de cuarto y precios.", ops_availability: "Lugares libres por noche.", table_reservations: "Mesas que piden los clientes desde la web.",
    request_new: "Pide un cambio para la web.", request_status: "En qué van los cambios que pidieron.", web_editor: "Cambia textos y fotos sobre la página real.",
    settings_users: "Quién entra al Hub y con qué nivel.", settings_levels: "Qué puede ver y hacer cada nivel.", settings_lists: "Las opciones de cada lista desplegable.", settings_account: "Tu llave de Claude para los reportes.", settings_keys: "Agrega, cambia o quita las llaves de cada conexión.", settings_monitoring: "Caídas, avisos y registro de todo lo que pasa.",
  },
};
export type ShellStrings = typeof es;

const en: ShellStrings = {
  shell: {
    sections: "Sections", changeSection: "Change section", favorites: "Favorites", addFavorite: "Add to favorites", removeFavorite: "Remove from favorites", account: "Your account", language: "Language", closeWall: "Close Wall",
    shortcuts: "Shortcuts", shortcutsCount: "pages", all: "All", allFeminine: "All", actions: "Actions", table: "Table view", cards: "Card view", copy: "Copy", copied: "Copied", count: "records", one: "record",
    formNote: "Fields marked * are required.", welcome: "The lake house, from the inside", clear: "Clear filters", openLink: "Open",
  },
  canvas: {
    frame: "Your page. Click any text or photo to change it.", desktop: "Computer", mobile: "Phone", device: "How it looks", sections: "Page sections", hint: "Click any text or photo on the page, or choose a section.", back: "All sections", editPage: "Edit that page", more: "Search engines and versions",
  },
  columns: {
    name: "Name", category: "Category", phone: "Phone", email: "Email", country: "Country", bank: "Bank", notes: "Notes", link: "Address", date: "Date", time: "Time", attendees: "Attendees", topics: "Topics", agreements: "Agreements",
    price: "Price", days: "Days", validity: "Valid", state: "Status", guests: "Guests", visitors: "Visitors", talent: "Talent", type: "Type", genre: "Genre", description: "Description", people: "People", contact: "Contact",
    discount: "Discount", minNights: "Minimum nights", units: "Units", from: "From", request: "Request", author: "Requested by", created: "Created", page: "Page", published: "Published", pending: "Pending", level: "Level", expires: "Expires", kind: "Kind", when: "When", connection: "Connection", last: "Last check", key: "Key", who: "Who", what: "What they did", status: "Status", tags: "Tags", calendar: "Calendar", origin: "Source", code: "Code", free: "Free", used: "Used in", color: "Color", other: "In Spanish",
  },
  about: {
    home: "Today at a glance, plus shortcuts.", branding: "The whole brand: story, logo, color, type and photos.", links: "The addresses we use every day.", contacts: "Suppliers, team and talent.", minutes: "What each meeting covered and agreed.",
    metrics_web: "Visits and bookings that come through the website.", metrics_ads: "How well the ads perform.", metrics_organic: "How social media grows without ads.", metrics_operation: "Occupancy, nights and income.", metrics_reports: "AI-written explanations of each dashboard.",
    agenda_week: "This week's activities and nights.", agenda_activities: "The activity catalog and its times.", agenda_events: "Night events, genres, themes and more.", agenda_promos: "Bar promos and when they're valid.", agenda_results: "Attendance, sales and goals.",
    ops_promotions: "Discounts on stays.", ops_rooms: "Room types and prices.", ops_availability: "Free spots per night.", table_reservations: "Tables guests request on the website.",
    request_new: "Ask for a change to the website.", request_status: "Where each requested change stands.", web_editor: "Change text and photos on the real page.",
    settings_users: "Who can enter the Hub, and their level.", settings_levels: "What each level can see and do.", settings_lists: "The options in every dropdown list.", settings_account: "Your Claude key for reports.", settings_keys: "Add, change or remove each connection's keys.", settings_monitoring: "Outages, alerts and a log of everything that happens.",
  },
};

/** Textos del menú, las tablas y Home. Se unen a `hubStrings`. */
export const hubShellStrings: Record<HubLang, ShellStrings> = { es, en };
