import { client } from "@/client";
import type { HubLang } from "@/lib/data/types";
import { hubAgendaStrings } from "./hub-agenda";
import { hubDocsStrings } from "./hub-docs";
import { hubFlyerStrings } from "./hub-flyers";
import { hubOpsStrings } from "./hub-ops";
import { hubShellStrings } from "./hub-shell";
import { hubSystemStrings } from "./hub-system";
import { hubWebStrings } from "./hub-web";

const es = {
  ...hubWebStrings.es,
  ...hubAgendaStrings.es,
  ...hubDocsStrings.es,
  ...hubFlyerStrings.es,
  ...hubOpsStrings.es,
  ...hubShellStrings.es,
  ...hubSystemStrings.es,
  skip: "Ir al contenido",
  menu: "Menú", openMenu: "Abrir menú", close: "Cerrar",
  lightMode: "Usar modo claro", darkMode: "Usar modo oscuro", signOut: "Salir",
  sampleData: "Datos de ejemplo",
  demoViewing: "Estás viendo como", demoNote: "Acceso simulado: solo para pruebas, no es seguridad real.",
  login: { title: "Entra al Hub", intro: "Elige con quién quieres entrar. Cada persona tiene un nivel distinto.", exception: "con acceso extra a Métricas",
    real: "Usa el correo con el que te invitaron.", google: "Entrar con Google", email: "Correo", link: "Mandarme un enlace", sending: "Enviando…", or: "o con un enlace por correo",
    sent: "Si ese correo tiene acceso, el enlace llega en unos minutos. Ábrelo en este mismo navegador.", badLink: "El enlace ya se usó, venció o se abrió en otro navegador. Pide uno nuevo.", badEmail: "Escribe un correo válido.", wait: "Demasiados intentos. Espera unos minutos.",
    waitingTitle: "Tu cuenta aún no tiene acceso", waiting: "Pide a un Super admin que te invite con este mismo correo. Cuando te avise, vuelve a intentar.", retry: "Volver a intentar", other: "Usar otra cuenta" },
  loginUnavailable: { title: "El Hub aún no está disponible aquí", text: "El acceso simulado solo funciona en la computadora donde se desarrolla." },
  noAccess: { title: "No tienes acceso", text: "Tu nivel no incluye esta sección. Si la necesitas, pídela a un Super admin.", back: "Volver a Home" },
  notFound: { title: "Esta página no existe", text: "Revisa la dirección o vuelve a Home." },
  error: { title: "Algo salió mal", text: "No pudimos cargar esta pantalla.", retry: "Reintentar" },
  actions: { view: "ver", create: "crear", edit: "editar", delete: "borrar" },
  home: {
    hello: "Hola", today: "Hoy en la casa", arrivals: "Llegadas hoy", departures: "Salidas hoy", occupancy: "Ocupación", income: "Ingresos del mes",
    previous: "Mes pasado", events: "Próximos eventos", noEvents: "La agenda no tiene nada próximo.", activity: "Actividad", night: "Evento nocturno", sections: "Tus secciones",
  },
  groups: { docs: "Documentación", metrics: "Métricas", agenda: "Agenda", operations: "Operación", web: "Web configuration", settings: "Settings" },
  levels: {
    super_admin: "Super admin", admin_yak: client.adminLevel.es, staff: "Staff", activities_manager: "Activities Manager",
    dj_manager: "DJ Manager", volunteer: "Voluntario", read_only: "Solo lectura",
  },
  pages: {
    home: "Home", branding: "Branding", links: "Links", messages: "Plantillas de mensajes", contacts: "Contactos", minutes: "Minutas",
    metrics_web: "Web", metrics_ads: "Social Media Ads", metrics_organic: "Social Media orgánico", metrics_operation: "Operación", metrics_reports: "Reportes",
    agenda_week: "Semana", agenda_activities: "Actividades", agenda_events: "Eventos y catálogos", agenda_talent: "Talento", agenda_promos: "Promos del bar", agenda_results: "Resultados", agenda_flyers: "Flyers",
    ops_promotions: "Promociones", ops_rooms: "Cuartos", ops_availability: "Disponibilidad", table_reservations: "Reservaciones de mesa",
    request_new: "Pedir un cambio", request_status: "Estado de solicitudes", web_info: "Configuración de la web", web_editor: "Editor de la web",
    settings_users: "Usuarios", settings_levels: "Niveles y permisos", settings_lists: "Listas", settings_account: "Mi cuenta", settings_appearance: "Apariencia", settings_modules: "Módulos", settings_innovation: "Presupuesto de innovación", settings_keys: "Llaves", settings_tracking: "Píxeles y conversiones", settings_monitoring: "Monitoreo",
  },
};

export type HubStrings = typeof es;

const en: HubStrings = {
  ...hubWebStrings.en,
  ...hubAgendaStrings.en,
  ...hubDocsStrings.en,
  ...hubFlyerStrings.en,
  ...hubOpsStrings.en,
  ...hubShellStrings.en,
  ...hubSystemStrings.en,
  skip: "Skip to content",
  menu: "Menu", openMenu: "Open menu", close: "Close",
  lightMode: "Use light mode", darkMode: "Use dark mode", signOut: "Sign out",
  sampleData: "Sample data",
  demoViewing: "Viewing as", demoNote: "Simulated access: for testing only, not real security.",
  login: { title: "Enter the Hub", intro: "Choose who you want to sign in as. Each person has a different level.", exception: "with extra access to Metrics",
    real: "Use the email you were invited with.", google: "Sign in with Google", email: "Email", link: "Email me a link", sending: "Sending…", or: "or with an email link",
    sent: "If that email has access, the link arrives in a few minutes. Open it in this same browser.", badLink: "The link was already used, expired or was opened in another browser. Ask for a new one.", badEmail: "Write a valid email.", wait: "Too many attempts. Wait a few minutes.",
    waitingTitle: "Your account doesn't have access yet", waiting: "Ask a Super admin to invite you with this same email. Once they tell you, try again.", retry: "Try again", other: "Use another account" },
  loginUnavailable: { title: "The Hub isn't available here yet", text: "Simulated access only works on the computer where it's being developed." },
  noAccess: { title: "You don't have access", text: "Your level doesn't include this section. If you need it, ask a Super admin.", back: "Back to Home" },
  notFound: { title: "This page doesn't exist", text: "Check the address or go back to Home." },
  error: { title: "Something went wrong", text: "We couldn't load this screen.", retry: "Try again" },
  actions: { view: "view", create: "create", edit: "edit", delete: "delete" },
  home: {
    hello: "Hi", today: "Today at the house", arrivals: "Arrivals today", departures: "Departures today", occupancy: "Occupancy", income: "Income this month",
    previous: "Last month", events: "Upcoming events", noEvents: "Nothing coming up in the agenda.", activity: "Activity", night: "Night event", sections: "Your sections",
  },
  groups: { docs: "Documentation", metrics: "Metrics", agenda: "Agenda", operations: "Operations", web: "Web configuration", settings: "Settings" },
  levels: {
    super_admin: "Super admin", admin_yak: client.adminLevel.en, staff: "Staff", activities_manager: "Activities Manager",
    dj_manager: "DJ Manager", volunteer: "Volunteer", read_only: "Read only",
  },
  pages: {
    home: "Home", branding: "Branding", links: "Links", messages: "Message templates", contacts: "Contacts", minutes: "Minutes",
    metrics_web: "Web", metrics_ads: "Social Media Ads", metrics_organic: "Organic Social Media", metrics_operation: "Operations", metrics_reports: "Reports",
    agenda_week: "Week", agenda_activities: "Activities", agenda_events: "Events and catalogs", agenda_talent: "Talent", agenda_promos: "Bar promos", agenda_results: "Results", agenda_flyers: "Flyers",
    ops_promotions: "Promotions", ops_rooms: "Rooms", ops_availability: "Availability", table_reservations: "Table reservations",
    request_new: "Request a change", request_status: "Request status", web_info: "Website settings", web_editor: "Web editor",
    settings_users: "Users", settings_levels: "Levels and permissions", settings_lists: "Lists", settings_account: "My account", settings_appearance: "Appearance", settings_modules: "Modules", settings_innovation: "Innovation budget", settings_keys: "Keys", settings_tracking: "Pixels and conversions", settings_monitoring: "Monitoring",
  },
};

export const hubStrings: Record<HubLang, HubStrings> = { es, en };
