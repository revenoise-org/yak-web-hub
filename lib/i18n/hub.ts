import type { HubLang } from "@/lib/data/types";
import { hubAgendaStrings } from "./hub-agenda";
import { hubWebStrings } from "./hub-web";

const es = {
  ...hubWebStrings.es,
  ...hubAgendaStrings.es,
  skip: "Ir al contenido",
  menu: "Menú", openMenu: "Abrir menú", close: "Cerrar",
  lightMode: "Usar modo claro", darkMode: "Usar modo oscuro", signOut: "Salir",
  sampleData: "Datos de ejemplo",
  demoViewing: "Estás viendo como", demoNote: "Acceso simulado: solo para pruebas, no es seguridad real.",
  login: { title: "Entra al Hub", intro: "Elige con quién quieres entrar. Cada persona tiene un nivel distinto.", exception: "con acceso extra a Métricas" },
  loginUnavailable: { title: "El Hub aún no está disponible aquí", text: "El acceso simulado solo funciona en la computadora donde se desarrolla." },
  noAccess: { title: "No tienes acceso", text: "Tu nivel no incluye esta sección. Si la necesitas, pídela a un Super admin.", back: "Volver a Home" },
  notFound: { title: "Esta página no existe", text: "Revisa la dirección o vuelve a Home." },
  error: { title: "Algo salió mal", text: "No pudimos cargar esta pantalla.", retry: "Reintentar" },
  pending: { text: "Esta pantalla se construye en la fase", can: "Aquí tu nivel puede" },
  actions: { view: "ver", create: "crear", edit: "editar", delete: "borrar" },
  scopes: { own: "solo lo tuyo", talent: "solo talento", night: "solo eventos nocturnos", agenda: "solo la agenda" },
  wall: { title: "Wall", open: "Abrir Wall", text: "Aquí van a escribir los equipos de Yak y Revenoise. Se construye en la fase 5." },
  home: {
    hello: "Hola", arrivals: "Llegadas hoy", departures: "Salidas hoy", occupancy: "Ocupación", income: "Ingresos del mes",
    previous: "Mes pasado", events: "Próximos eventos", noEvents: "La agenda no tiene nada próximo.", activity: "Actividad", night: "Evento nocturno", sections: "Tus secciones",
  },
  groups: { docs: "Documentación", metrics: "Métricas", agenda: "Agenda", operations: "Operación", web: "Web configuration", settings: "Settings" },
  levels: {
    super_admin: "Super admin", admin_yak: "Admin Yak", staff: "Staff", activities_manager: "Activities Manager",
    dj_manager: "DJ Manager", volunteer: "Voluntario", read_only: "Solo lectura",
  },
  pages: {
    home: "Home", branding: "Branding", links: "Links", contacts: "Contactos", minutes: "Minutas",
    metrics_web: "Web", metrics_ads: "Social Media Ads", metrics_organic: "Social Media orgánico", metrics_operation: "Operación",
    agenda_week: "Semana", agenda_activities: "Actividades", agenda_events: "Eventos y catálogos", agenda_promos: "Promos del bar", agenda_results: "Resultados",
    ops_promotions: "Promociones", ops_rooms: "Cuartos", ops_availability: "Disponibilidad", table_reservations: "Reservaciones de mesa",
    request_new: "Pedir un cambio", request_status: "Estado de solicitudes", web_editor: "Editor de la web",
    settings_users: "Usuarios", settings_levels: "Niveles y permisos", settings_keys: "Llaves", settings_monitoring: "Monitoreo",
  },
};

export type HubStrings = typeof es;

const en: HubStrings = {
  ...hubWebStrings.en,
  ...hubAgendaStrings.en,
  skip: "Skip to content",
  menu: "Menu", openMenu: "Open menu", close: "Close",
  lightMode: "Use light mode", darkMode: "Use dark mode", signOut: "Sign out",
  sampleData: "Sample data",
  demoViewing: "Viewing as", demoNote: "Simulated access: for testing only, not real security.",
  login: { title: "Enter the Hub", intro: "Choose who you want to sign in as. Each person has a different level.", exception: "with extra access to Metrics" },
  loginUnavailable: { title: "The Hub isn't available here yet", text: "Simulated access only works on the computer where it's being developed." },
  noAccess: { title: "You don't have access", text: "Your level doesn't include this section. If you need it, ask a Super admin.", back: "Back to Home" },
  notFound: { title: "This page doesn't exist", text: "Check the address or go back to Home." },
  error: { title: "Something went wrong", text: "We couldn't load this screen.", retry: "Try again" },
  pending: { text: "This screen will be built in phase", can: "Here your level can" },
  actions: { view: "view", create: "create", edit: "edit", delete: "delete" },
  scopes: { own: "only yours", talent: "talent only", night: "night events only", agenda: "agenda only" },
  wall: { title: "Wall", open: "Open Wall", text: "The Yak and Revenoise teams will post here. It will be built in phase 5." },
  home: {
    hello: "Hi", arrivals: "Arrivals today", departures: "Departures today", occupancy: "Occupancy", income: "Income this month",
    previous: "Last month", events: "Upcoming events", noEvents: "Nothing coming up in the agenda.", activity: "Activity", night: "Night event", sections: "Your sections",
  },
  groups: { docs: "Documentation", metrics: "Metrics", agenda: "Agenda", operations: "Operations", web: "Web configuration", settings: "Settings" },
  levels: {
    super_admin: "Super admin", admin_yak: "Yak Admin", staff: "Staff", activities_manager: "Activities Manager",
    dj_manager: "DJ Manager", volunteer: "Volunteer", read_only: "Read only",
  },
  pages: {
    home: "Home", branding: "Branding", links: "Links", contacts: "Contacts", minutes: "Minutes",
    metrics_web: "Web", metrics_ads: "Social Media Ads", metrics_organic: "Organic Social Media", metrics_operation: "Operations",
    agenda_week: "Week", agenda_activities: "Activities", agenda_events: "Events and catalogs", agenda_promos: "Bar promos", agenda_results: "Results",
    ops_promotions: "Promotions", ops_rooms: "Rooms", ops_availability: "Availability", table_reservations: "Table reservations",
    request_new: "Request a change", request_status: "Request status", web_editor: "Web editor",
    settings_users: "Users", settings_levels: "Levels and permissions", settings_keys: "Keys", settings_monitoring: "Monitoring",
  },
};

export const hubStrings: Record<HubLang, HubStrings> = { es, en };
