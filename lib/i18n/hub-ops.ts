import type { AuditAction, HubLang, Provider } from "@/lib/data/types";
import type { Section, SensitiveField } from "@/lib/permissions/types";

type Names<K extends string> = Record<K, string>;
const es = {
  metrics: {
    period: "Periodo", days: "días", versus: "contra los", before: "días anteriores", same: "Sin cambio", date: "Fecha", source: "Origen", total: "Total",
    sessions: "Visitas", users: "Personas", bookings: "Reservas", perDay: "Visitas por día", funnel: "Embudo de reserva", ofPrevious: "del paso anterior", sources: "De dónde llegan", languages: "Idioma de la web",
    spend: "Inversión", impressions: "Impresiones", clicks: "Clics", clicksPerDay: "Clics por día", campaigns: "Campañas", campaign: "Campaña", network: "Red",
    followers: "Seguidores", newFollowers: "Seguidores nuevos", reach: "Alcance", interactions: "Interacciones", reachPerDay: "Alcance por día", networks: "Por red", posts: "Publicaciones con más alcance", post: "Publicación",
    reservations: "Reservaciones", nights: "Noches vendidas", occupancy: "Ocupación", revenue: "Ingresos", adr: "Tarifa promedio", occupancyPerDay: "Ocupación por día", noIncome: "Tu nivel no muestra ingresos.",
    chartHelp: "Usa las flechas para ver cada día.",
  },
  ops: {
    readOnly: "Solo lectura. Los cambios se hacen en Cloudbeds.", promosNote: "Las de Cloudbeds se cambian allá. Las manuales se crean aquí: se anuncian en la web, pero no cambian precios.", ribbon: "Listón", inRibbon: "En el listón", ribbonTitle: "Listón de la web", ribbonText: "La franja de promociones arriba de todas las páginas. Para agregar una, ábrela o créala y marca \"Mostrar en el listón\". Aparece y se quita sola según sus fechas.", ribbonOn: "Mostrar el listón", ribbonOff: "El listón está apagado.", ribbonColor: "Color", ribbonCount: "Promociones en la web ahora", ribbonEmpty: "No se ve en la web: ninguna promoción marcada está vigente.", ribbonTones: { atardecer: "Atardecer", arena: "Arena", laguna: "Laguna", noche: "Noche" }, manual: "Manual", ranges: { today: "Hoy", week: "Semana", month: "Mes", custom: "Personalizado" }, night: "Noche", nights: "noches", allNights: "libres todas las noches", ofTotal: "de", onlyFree: "Con lugar", isFull: "Sin lugar", private: "Privados", shared: "Compartidos", freeRooms: "Cuartos privados libres", freeBeds: "Camas libres", usedNow: "Ocupado", average: "en promedio por noche", active: "Vigente", upcoming: "Próxima", ended: "Terminó", off: "Apagada", discount: "de descuento", minNights: "noches mínimo", oneNight: "Desde 1 noche",
    beds: "camas", rooms: "cuartos", people: "personas por cuarto", perBed: "por cama", perNight: "por noche", from: "Desde", room: "Cuarto", full: "Lleno", previous: "Fechas anteriores", next: "Fechas siguientes", goTo: "Ir a la fecha", go: "Ir", free: "Lugares libres por noche.",
  },
  settings: {
    edit: "Editar", save: "Guardar", saving: "Guardando…", saved: "Guardado", cancel: "Cancelar", failed: "No se pudo guardar. Inténtalo de nuevo.", you: "Tú", inactive: "Sin acceso", active: "Puede entrar", level: "Nivel", exceptions: "Con excepciones",
    last_admin: "Tiene que quedar al menos un Super admin activo.", gone: "Esta persona ya no existe. Recarga la página.", exceptionsTitle: "Excepciones de esta persona", exceptionsHint: "Lo que cambies aquí gana sobre su nivel. Lo demás sigue igual.", byLevel: "Según su nivel", custom: "Personalizado", adminAll: "Super admin puede todo, sin excepciones.",
    invites: "Invitaciones pendientes", inviteTitle: "Invitar a alguien", email: "Correo", invite: "Crear invitación", invited: "Invitación creada", noInvites: "No hay invitaciones pendientes.", expires: "Vence el", expired: "Venció el", inviteNote: "Vence a los 7 días y sirve una vez. Todavía no se manda un correo: avísale tú que entre al Hub con ese correo.", email_error: "Escribe un correo válido.", taken: "Ese correo ya tiene acceso o una invitación vigente.",
    levelsIntro: "Los cambios se aplican al momento a todas las personas de ese nivel.", section: "Sección", scope: "Alcance", scopeAll: "Todo", sensitive: "Datos sensibles", locked: "Este nivel puede todo y no se modifica.", reset: "Volver a los valores iniciales", resetSure: "¿Volver a los valores iniciales?", onlyAdmin: "Settings es solo de Super admin.",
    isSet: "Puesta", missing: "Falta", endsIn: "termina en",
    connections: "Conexiones", check: "Comprobar", checking: "Comprobando…", state: { sample: "Datos de ejemplo", ok: "Conectada", error: "Con error" }, lastCall: "Última llamada", never: "Aún no se ha llamado", latency: "Tardó", errors: "Errores", lastError: "Último error",
    log: "Registro de cambios", emptyLog: "Todavía no hay cambios.", samples: "Datos de ejemplo", samplesText: "Regresa todo el Hub y la web a los ejemplos. Lo que hay ahora se mueve a una carpeta de respaldo dentro de data/local. Las llaves se quedan.", restore: "Restaurar ejemplos", restoreSure: "¿Regresar todo a los ejemplos?",
    audit: {
      user_changed: "cambió el acceso de", invited: "invitó a", invitation_cancelled: "canceló la invitación de", level_changed: "cambió el nivel", level_reset: "regresó a sus valores el nivel", samples_restored: "restauró los datos de ejemplo", web_published: "publicó la página", week_published: "puso en la web la semana", week_replaced: "reemplazó la semana", record_deleted: "borró", record_created: "agregó", record_changed: "cambió", minute_saved: "guardó una minuta", minute_deleted: "borró una minuta", signed_in: "entró al Hub", denied: "intentó entrar sin permiso a", key_set: "guardó la llave", key_removed: "quitó la llave", alerts_changed: "cambió los avisos de monitoreo", site_checked: "midió la calidad de la web", security_confirmed: "confirmó la revisión de seguridad", outage_found: "Caída:", outage_ended: "Se resolvió:", app_error: "Error en", connection_failed: "Falló la conexión con", connection_checked: "comprobó la conexión con", report_created: "generó un reporte de", section_created: "agregó algo en", section_changed: "cambió algo en", section_deleted: "borró algo en",
    } as Names<AuditAction>,
  },
  lists: { intro: "Cambia, agrega o quita las opciones de los menús del Hub. Lo que ya se usa no se puede borrar, pero sí cambiar de nombre.", names: { linkCategories: "Categorías de links", categories: "Categorías de contactos", contactStatuses: "Estatus de contactos", types: "Tipos de evento", genres: "Géneros", themes: "Temáticas", dresscodes: "Dresscodes" }, tones: { neutral: "Agua", strong: "Noche", laguna: "Laguna", arena: "Arena", outline: "Solo contorno" }, records: "registros", manage: "Configurar listas" },
  providers: { cloudbeds: "Cloudbeds", metricool: "Metricool", ga4: "Google Analytics", claude: "Claude", google_calendar: "Google Calendar", google_drive: "Google Drive", pagespeed: "Google PageSpeed" } as Names<Provider>,
  sections: {
    home: "Home", branding: "Branding", links: "Links", contacts: "Contactos", minutes: "Minutas", metrics: "Métricas", agenda_week: "Agenda: semana", agenda_activities: "Agenda: actividades", agenda_events: "Agenda: eventos y catálogos", agenda_promos: "Agenda: promos", agenda_results: "Agenda: resultados",
    operations: "Operación", requests: "Solicitudes de cambios", table_reservations: "Reservaciones de mesa", web_editor: "Editor de la web", settings: "Settings", wall: "Wall", reports: "Reportes con IA", lists: "Listas desplegables", keys: "Llaves", monitoring: "Monitoreo",
  } as Names<Section>,
  sensitive: { income: "Ingresos", phone: "Teléfonos", account: "Cuenta de banco", clabe: "CLABE" } as Names<SensitiveField>,
  accessLevels: { none: "No", all: "Todo", agenda: "Solo la agenda", talent: "Solo talento", night: "Solo eventos nocturnos", own: "Solo lo propio" },
};
export type OpsStrings = typeof es;

const en: OpsStrings = {
  metrics: {
    period: "Period", days: "days", versus: "vs. the previous", before: "days", same: "No change", date: "Date", source: "Source", total: "Total",
    sessions: "Visits", users: "People", bookings: "Bookings", perDay: "Visits per day", funnel: "Booking funnel", ofPrevious: "of the previous step", sources: "Where they come from", languages: "Website language",
    spend: "Spend", impressions: "Impressions", clicks: "Clicks", clicksPerDay: "Clicks per day", campaigns: "Campaigns", campaign: "Campaign", network: "Network",
    followers: "Followers", newFollowers: "New followers", reach: "Reach", interactions: "Interactions", reachPerDay: "Reach per day", networks: "By network", posts: "Posts with the most reach", post: "Post",
    reservations: "Reservations", nights: "Nights sold", occupancy: "Occupancy", revenue: "Income", adr: "Average rate", occupancyPerDay: "Occupancy per day", noIncome: "Your level doesn't show income.",
    chartHelp: "Use the arrow keys to see each day.",
  },
  ops: {
    readOnly: "Read only. Changes are made in Cloudbeds.", promosNote: "Cloudbeds ones are changed there. Manual ones are created here: they're announced on the website but don't change prices.", ribbon: "Ribbon", inRibbon: "In the ribbon", ribbonTitle: "Website ribbon", ribbonText: "The promotions strip at the top of every page. To add one, open or create it and check \"Show in the ribbon\". It appears and goes away on its own based on its dates.", ribbonOn: "Show the ribbon", ribbonOff: "The ribbon is off.", ribbonColor: "Color", ribbonCount: "Promotions on the website now", ribbonEmpty: "Not visible on the website: no checked promotion is current.", ribbonTones: { atardecer: "Sunset", arena: "Sand", laguna: "Lagoon", noche: "Night" }, manual: "Manual", ranges: { today: "Today", week: "Week", month: "Month", custom: "Custom" }, night: "Night", nights: "nights", allNights: "free every night", ofTotal: "of", onlyFree: "With space", isFull: "Full", private: "Private", shared: "Shared", freeRooms: "Private rooms free", freeBeds: "Beds free", usedNow: "Occupied", average: "on average per night", active: "Active", upcoming: "Upcoming", ended: "Ended", off: "Off", discount: "off", minNights: "nights minimum", oneNight: "From 1 night",
    beds: "beds", rooms: "rooms", people: "people per room", perBed: "per bed", perNight: "per night", from: "From", room: "Room", full: "Full", previous: "Earlier dates", next: "Later dates", goTo: "Go to date", go: "Go", free: "Free places per night.",
  },
  settings: {
    edit: "Edit", save: "Save", saving: "Saving…", saved: "Saved", cancel: "Cancel", failed: "We couldn't save. Try again.", you: "You", inactive: "No access", active: "Can sign in", level: "Level", exceptions: "With exceptions",
    last_admin: "At least one active Super admin must remain.", gone: "This person no longer exists. Reload the page.", exceptionsTitle: "This person's exceptions", exceptionsHint: "What you change here overrides their level. Everything else stays the same.", byLevel: "From their level", custom: "Custom", adminAll: "Super admin can do everything, with no exceptions.",
    invites: "Pending invitations", inviteTitle: "Invite someone", email: "Email", invite: "Create invitation", invited: "Invitation created", noInvites: "No pending invitations.", expires: "Expires on", expired: "Expired on", inviteNote: "It expires in 7 days and works once. No email is sent yet: let them know to sign in to the Hub with that email.", email_error: "Write a valid email.", taken: "That email already has access or a current invitation.",
    levelsIntro: "Changes apply right away to everyone on that level.", section: "Section", scope: "Scope", scopeAll: "Everything", sensitive: "Sensitive data", locked: "This level can do everything and can't be changed.", reset: "Back to the initial values", resetSure: "Go back to the initial values?", onlyAdmin: "Settings is only for Super admin.",
    isSet: "Set", missing: "Missing", endsIn: "ends in",
    connections: "Connections", check: "Check", checking: "Checking…", state: { sample: "Sample data", ok: "Connected", error: "Error" }, lastCall: "Last call", never: "Not called yet", latency: "Took", errors: "Errors", lastError: "Last error",
    log: "Change log", emptyLog: "No changes yet.", samples: "Sample data", samplesText: "Returns the whole Hub and the website to the samples. What's there now moves to a backup folder inside data/local. Keys stay.", restore: "Restore samples", restoreSure: "Return everything to the samples?",
    audit: {
      user_changed: "changed access for", invited: "invited", invitation_cancelled: "cancelled the invitation for", level_changed: "changed the level", level_reset: "reset the level", samples_restored: "restored the sample data", web_published: "published the page", week_published: "put on the website the week", week_replaced: "replaced the week", record_deleted: "deleted", record_created: "added", record_changed: "changed", minute_saved: "saved minutes", minute_deleted: "deleted minutes", signed_in: "signed in to the Hub", denied: "tried without permission to use", key_set: "saved the key", key_removed: "removed the key", alerts_changed: "changed the monitoring alerts", site_checked: "measured the website quality", security_confirmed: "confirmed the security check", outage_found: "Outage:", outage_ended: "Resolved:", app_error: "Error in", connection_failed: "Connection failed:", connection_checked: "checked the connection with", report_created: "created a report on", section_created: "added something in", section_changed: "changed something in", section_deleted: "deleted something in",
    },
  },
  lists: { intro: "Change, add or remove the options in the Hub's menus. Options in use can't be deleted, but you can rename them.", names: { linkCategories: "Link categories", categories: "Contact categories", contactStatuses: "Contact statuses", types: "Event types", genres: "Genres", themes: "Themes", dresscodes: "Dresscodes" }, tones: { neutral: "Water", strong: "Night", laguna: "Lagoon", arena: "Sand", outline: "Outline only" }, records: "records", manage: "Set up lists" },
  providers: { cloudbeds: "Cloudbeds", metricool: "Metricool", ga4: "Google Analytics", claude: "Claude", google_calendar: "Google Calendar", google_drive: "Google Drive", pagespeed: "Google PageSpeed" },
  sections: {
    home: "Home", branding: "Branding", links: "Links", contacts: "Contacts", minutes: "Minutes", metrics: "Metrics", agenda_week: "Agenda: week", agenda_activities: "Agenda: activities", agenda_events: "Agenda: events and catalogs", agenda_promos: "Agenda: promos", agenda_results: "Agenda: results",
    operations: "Operations", requests: "Change requests", table_reservations: "Table reservations", web_editor: "Web editor", settings: "Settings", wall: "Wall", reports: "AI reports", lists: "Dropdown lists", keys: "Keys", monitoring: "Monitoring",
  },
  sensitive: { income: "Income", phone: "Phones", account: "Bank account", clabe: "CLABE" },
  accessLevels: { none: "No", all: "Everything", agenda: "Agenda only", talent: "Talent only", night: "Night events only", own: "Own only" },
};

/** Textos de Métricas, Operación y Settings. Se unen a `hubStrings`. */
export const hubOpsStrings: Record<HubLang, OpsStrings> = { es, en };
