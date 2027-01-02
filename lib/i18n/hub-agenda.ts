import type { HubLang } from "@/lib/data/types";

const es = {
  /** Nombre de cada campo de los formularios (lib/hub/forms.ts). */
  fields: {
    message: "Mensaje",
    name: "Nombre", description: "Descripción para el público", startTime: "Empieza", endTime: "Termina", moreTimes: "Otros horarios", guestPrice: "Precio huéspedes (MXN)", externalPrice: "Precio visitantes (MXN)", talentId: "Talento", color: "Color en Resultados",
    webItemId: "Ficha en la web", ribbon: "Mostrar en el listón", webText: "Texto del listón", webLink: "Enlace del listón", showUntil: "Mostrar hasta cuándo dura", internalNotes: "Notas internas", typeId: "Tipo de evento", date: "Fecha", genreId: "Género", warmUpId: "Warm up", themeId: "Temática", dresscodeId: "Dresscode", mediaUrl: "Enlace a fotos o video",
    deal: "Oferta", price: "Precio (MXN)", days: "Días", validFrom: "Vigente desde", validTo: "Vigente hasta", internalTerms: "Términos internos", active: "Activa",
    categoryId: "Categoría", firstName: "Nombre", lastName: "Apellido", phone: "Teléfono", email: "Correo", stageName: "Nombre artístico", country: "País", instagram: "Instagram (enlace)", mixesUrl: "Enlace a mixes", statusId: "Estatus", tone: "Color", tags: "Etiquetas", calendarEventId: "Reunión del calendario", discount: "Descuento (%)", minNights: "Noches mínimas", code: "Código",
    bank: "Banco", account: "Cuenta", clabe: "CLABE", notes: "Notas", nameEs: "Nombre en español", nameEn: "Nombre en inglés", kind: "Se usa como", category: "Categoría", title: "Título", url: "Enlace", attendeeIds: "Asistentes", topics: "Temas", agreements: "Acuerdos",
    guestPax: "Huéspedes que asistieron", externalPax: "Visitantes que asistieron", revenue: "Venta real (MXN)", evidenceUrl: "Enlace a la foto",
  },
  hints: {
    webText: "Si lo dejas vacío, se usa el nombre.", webLink: "Opcional. Si lo dejas vacío, abre la página de reservar.", discount: "Déjalo en 0 si no es un porcentaje, por ejemplo 2x1.",
    internalNotes: "No salen en la web.", deal: "Para cuando no es un precio: 2x1, 3x2, 20%. Sale en lugar del precio, que puedes dejar en 0.", moreTimes: "Si la promo tiene más de un horario el mismo día. Salen juntos en un solo flyer.", internalTerms: "No salen en la web.", webItemId: "Esa ficha toma sus días y su hora de la agenda.", account: "Nunca escribas números de tarjeta.", guestPrice: "Escribe 0 si es gratis.", notes: "No escribas números de tarjeta.", topics: "Uno por renglón.", agreements: "Uno por renglón. Escribe quién lo hace.", calendarEventId: "Opcional. Una minuta también puede ir sola.",
  } as Record<string, string>,
  records: {
    search: "Buscar", duplicate: "Duplicar", tapToEdit: "Toca para cambiarlo", countryCode: "Código de país", edit: "Editar", noMatch: "Nada coincide con tu búsqueda.", empty: "Aún no hay nada aquí.", save: "Guardar", saving: "Guardando…", saved: "Guardado", remove: "Borrar", removed: "Borrado", cancel: "Cancelar", close: "Cerrar", none: "Sin elegir",
    confirmRemove: "¿Borrar para siempre?", confirmText: "No se puede deshacer.", dirty: "Tienes cambios sin guardar. Si sales, se pierden.", leave: "Salir sin guardar", stay: "Seguir editando",
    required: "Falta este dato", invalid: "Revisa este dato", fix: "Hay campos por corregir.", failed: "No se pudo guardar. Inténtalo de nuevo.", gone: "Este registro ya no existe. Recarga la página.",
    in_use: "No se puede borrar porque se usa en otra parte.", addOption: "Agregar", optionName: "Nombre de la opción", addShort: "Agregar", addTime: "Agregar otro horario", tagHint: "Escribe una y presiona Enter", loading: "Cargando…", loadFailed: "No pudimos cargar los datos bancarios. Cierra e inténtalo de nuevo.",
    bulk: { chosen: "Seleccionados", all: "Seleccionar todo", clear: "Quitar selección", pick: "Seleccionar", change: "Cambiar", field: "Qué cambiar", value: "Valor nuevo", apply: "Aplicar a todos", confirm: "¿Borrar los seleccionados?", removed: "Borrados:", changed: "Cambiados:", kept: "No se borraron porque se usan en otra parte:", done: "Listo" },
    yes: "Sí", no: "No", hiddenPhone: "Tu nivel no muestra teléfonos.",
  },
  colors: { laguna: "Laguna", arena: "Arena", atardecer: "Atardecer", agua: "Agua", noche: "Noche" },
  agenda: {
    previous: "Semana anterior", next: "Semana siguiente", goTo: "Ir a la fecha", go: "Ir", weekOf: "Semana del", live: "Se ve en la web", publish: "Mostrar esta semana en la web", allWeeks: "Todas las semanas", slotsCount: "fichas",
    ended: "La semana que muestra la web ya terminó, así que la agenda no aparece. Elige otra:", noLive: "Ninguna semana se ve en la web. Entra a una y muéstrala.",
    activity: "Actividad", night: "Evento nocturno", activities: "Actividades", nights: "Noche", add: "Agregar", addActivity: "Agregar actividad", addNight: "Agregar evento nocturno", newSlot: "Agregar ficha", editSlot: "Editar ficha", full: "Este día ya está lleno: máximo 5 actividades y 3 eventos nocturnos.",
    status: { approved: "Aprobada", scheduled: "Programada", pending: "Pendiente", cancelled: "Cancelada" }, statusLabel: "Estatus", what: "Qué es", fromCatalog: "El del catálogo", noTalent: "Sin talento", with: "Con", free: "Gratis", guests: "Huéspedes", visitors: "Visitantes", nothing: "Sin fichas",
    results: "Resultados", resultsHint: "Se llenan después de que ocurrió.", attended: "asistentes", parts: { morning: "Mañana", afternoon: "Tarde", night: "Noche" },
    duplicate: "Duplicar semana", duplicateText: "Copia el plan a otra semana, sin asistencia, ventas ni fotos. Elige cualquier día de la semana destino.", duplicateDo: "Duplicar", sameWeek: "Elige una semana distinta.",
    hasContent: "Esa semana ya tiene contenido. Si sigues, se borran sus fichas y sus resultados, y queda la copia. Fichas actuales:", replace: "Reemplazar", 
    show: "Qué se muestra", showText: "Hora y nombre salen siempre. Se guarda al momento y cambia para todo el equipo.", showCards: "En las fichas del Hub", showWeb: "En la web", showField: { talent: "Talento", price: "Precio", details: "Tipo, género, temática y dresscode", endTime: "Hora en que termina", attended: "Asistentes", status: "Señal de estatus", notes: "Señal de notas internas", description: "Descripción" },
    showPrices: "Precios", showStatus: "Estatus", showPromos: "Mostrar promos en la página Restaurante", publicNote: "La web nunca muestra ventas, asistencia, notas ni datos personales. Las canceladas no salen.",
    upcoming: "Próximos y sin fecha", past: "Ya pasaron", everyDay: "Todos los días", inactive: "Apagada", expired: "Vencida", valid: "Vigente", until: "hasta el", noDate: "Sin fecha fija",
    tabs: { event: "Eventos", event_type: "Tipos de evento", genre: "Géneros", theme: "Temáticas", dresscode: "Dresscodes" }, mixes: "Mixes", instagram: "Instagram", media: "Fotos o video", see: "Ver", days: "Días que ha venido", lastDate: "Última vez", nextDate: "Próxima vez", hasPlayed: "¿Ya vino?", newTalent: "Nuevo talento", talentNote: "DJs, músicos e instructores. Las fechas salen solas de los eventos y de la semana.",
    repeat: {
      label: "Repetir en varias fechas", days: "Se repite cada", from: "Desde", to: "Hasta", inWeek: "Agregarlos también a la semana", inWeekHint: "Cada noche queda como Programada en su semana, lista para ajustar.",
      pick: "Elige los días y las fechas.", count: "Eventos que se van a crear:", tooMany: "Son demasiados: máximo 110 a la vez. Elige menos fechas.", created: "Eventos creados:", existing: "Ya existían:", placed: "Agregados a la semana:", full: "Sin lugar en la semana, ya hay 3 eventos:",
    },
    changeEvent: "Cambiar género, temática, warm up o nombre", changeShared: "Este evento no tiene fecha: el cambio se ve en todas sus noches.",
    newRecord: { activity: "Nueva actividad", event: "Nuevo evento", event_type: "Nuevo tipo", genre: "Nuevo género", theme: "Nueva temática", dresscode: "Nuevo dresscode", promo: "Nueva promo", contact: "Nuevo contacto", category: "Nueva categoría", link: "Nuevo enlace", message: "Nueva plantilla", link_category: "Nueva categoría", contact_status: "Nuevo estatus", promotion: "Nueva promoción" },
  },
  results: {
    tabs: { overview: "Resumen", history: "Historial", goals: "Objetivos", volunteers: "Voluntarios", talent: "Talento" },
    period: "Periodo", periods: { this_week: "Esta semana", last_week: "Semana pasada", this_month: "Este mes", custom: "Personalizado" }, from: "Desde", to: "Hasta", apply: "Aplicar",
    revenue: "Ventas", pax: "Asistentes", guests: "Huéspedes", visitors: "Visitantes", sessions: "Sesiones registradas", volunteers: "Voluntarios", photos: "Con foto", top: "La más fuerte", ofGoal: "del objetivo", goal: "Objetivo", minimum: "Mínimo",
    light: { good: "Cumplido", warn: "Cerca", bad: "Por debajo" }, empty: "No hay resultados en este periodo. Se capturan en cada ficha de la semana.", measure: "Ver por",
    byActivity: "Por actividad", byWeek: "Semana contra semana", byWeekday: "Por día de la semana", calendar: "La semana", table: "Ver en tabla", activity: "Actividad", date: "Fecha", week: "Semana", day: "Día", photo: "Foto", notes: "Notas", all: "Todas", filter: "Filtrar", talent: "Talento", noTalent: "Nadie tiene fechas en este periodo.", total: "Total", ofPlanned: "programadas:", missing: "Sin resultado", topShare: "Las seis más fuertes", assigned: "Asignadas", recorded: "Con resultado", whatTheyDid: "Qué hizo", addGoal: "Agregar otra actividad o tipo de evento", ofSessions: "con foto:",
    goalsIntro: "Lo que quieres lograr en la semana. Deja vacío lo que no quieras medir.", minVolunteers: "Voluntarios mínimos", perActivity: "Por actividad o tipo de evento", fromPrevious: "Traer los de la semana anterior", copyTo: "Copiar a las semanas siguientes", weeksCount: "Cuántas semanas", copy: "Copiar", removeGoals: "Borrar objetivos de esta semana", save: "Guardar objetivos", saved: "Objetivos guardados", copied: "Objetivos copiados", removed: "Objetivos borrados", noPrevious: "La semana anterior no tiene objetivos.",
    volunteersIntro: "Cuántos voluntarios hubo realmente cada semana.", actual: "Reales", state: "Estado", met: "Cumplió", under: "Faltaron", noMinimum: "Sin mínimo", record: "Registrar", remove: "Borrar", proportional: "Si el periodo toma solo parte de una semana, el objetivo cuenta esos días.",
  },
  contacts: {
    all: "Todos", categories: "Categorías", manageCategories: "Administrar categorías", kinds: { supplier: "Proveedores", team: "Equipo", talent: "Talento", other: "Otra" }, call: "Llamar", write: "Escribir", hasBank: "Con datos bancarios",
    simulated: "Todavía no escribas cuentas ni CLABE reales: se cifran hasta la fase 8.",
  },
};
export type AgendaStrings = typeof es;

const en: AgendaStrings = {
  fields: {
    message: "Message",
    name: "Name", description: "Description for the public", startTime: "Starts", endTime: "Ends", moreTimes: "Other times", guestPrice: "Guest price (MXN)", externalPrice: "Visitor price (MXN)", talentId: "Talent", color: "Color in Results",
    webItemId: "Item on the website", ribbon: "Show in the ribbon", webText: "Ribbon text", webLink: "Ribbon link", showUntil: "Show when it ends", internalNotes: "Internal notes", typeId: "Event type", date: "Date", genreId: "Genre", warmUpId: "Warm up", themeId: "Theme", dresscodeId: "Dresscode", mediaUrl: "Link to photos or video",
    deal: "Deal", price: "Price (MXN)", days: "Days", validFrom: "Valid from", validTo: "Valid until", internalTerms: "Internal terms", active: "Active",
    categoryId: "Category", firstName: "First name", lastName: "Last name", phone: "Phone", email: "Email", stageName: "Stage name", country: "Country", instagram: "Instagram (link)", mixesUrl: "Link to mixes", statusId: "Status", tone: "Color", tags: "Tags", calendarEventId: "Calendar meeting", discount: "Discount (%)", minNights: "Minimum nights", code: "Code",
    bank: "Bank", account: "Account", clabe: "CLABE", notes: "Notes", nameEs: "Name in Spanish", nameEn: "Name in English", kind: "Used as", category: "Category", title: "Title", url: "Link", attendeeIds: "Attendees", topics: "Topics", agreements: "Agreements",
    guestPax: "Guests who came", externalPax: "Visitors who came", revenue: "Actual sales (MXN)", evidenceUrl: "Link to the photo",
  },
  hints: {
    webText: "If empty, the name is used.", webLink: "Optional. If empty, it opens the booking page.", discount: "Leave 0 if it isn't a percentage, for example 2 for 1.",
    internalNotes: "Not shown on the website.", deal: "For when it isn't a price: 2x1, 3x2, 20%. It shows instead of the price, which you can leave at 0.", moreTimes: "If the promo runs more than once on the same day. They appear together on one flyer.", internalTerms: "Not shown on the website.", webItemId: "That item takes its days and time from the agenda.", account: "Never write card numbers.", guestPrice: "Write 0 if it's free.", notes: "Don't write card numbers.", topics: "One per line.", agreements: "One per line. Write who does it.", calendarEventId: "Optional. Minutes can also stand on their own.",
  },
  records: {
    search: "Search", duplicate: "Duplicate", tapToEdit: "Tap to change it", countryCode: "Country code", edit: "Edit", noMatch: "Nothing matches your search.", empty: "Nothing here yet.", save: "Save", saving: "Saving…", saved: "Saved", remove: "Delete", removed: "Deleted", cancel: "Cancel", close: "Close", none: "Not chosen",
    confirmRemove: "Delete forever?", confirmText: "This can't be undone.", dirty: "You have unsaved changes. If you leave, you'll lose them.", leave: "Leave without saving", stay: "Keep editing",
    required: "This is missing", invalid: "Check this value", fix: "Some fields need fixing.", failed: "We couldn't save. Try again.", gone: "This record no longer exists. Reload the page.",
    in_use: "It can't be deleted because it's used elsewhere.", addOption: "Add", optionName: "Option name", addShort: "Add", addTime: "Add another time", tagHint: "Type one and press Enter", loading: "Loading…", loadFailed: "We couldn't load the bank details. Close and try again.",
    bulk: { chosen: "Selected", all: "Select all", clear: "Clear selection", pick: "Select", change: "Change", field: "What to change", value: "New value", apply: "Apply to all", confirm: "Delete the selected ones?", removed: "Deleted:", changed: "Changed:", kept: "Not deleted because they're used elsewhere:", done: "Done" },
    yes: "Yes", no: "No", hiddenPhone: "Your level doesn't show phones.",
  },
  colors: { laguna: "Lagoon", arena: "Sand", atardecer: "Sunset", agua: "Water", noche: "Night" },
  agenda: {
    previous: "Previous week", next: "Next week", goTo: "Go to date", go: "Go", weekOf: "Week of", live: "On the website", publish: "Show this week on the website", allWeeks: "All weeks", slotsCount: "items",
    ended: "The week on the website is over, so the agenda isn't showing. Choose another:", noLive: "No week is on the website. Open one and show it.",
    activity: "Activity", night: "Night event", activities: "Activities", nights: "Night", add: "Add", addActivity: "Add activity", addNight: "Add night event", newSlot: "Add item", editSlot: "Edit item", full: "This day is full: 5 activities and 3 night events at most.",
    status: { approved: "Approved", scheduled: "Scheduled", pending: "Pending", cancelled: "Cancelled" }, statusLabel: "Status", what: "What it is", fromCatalog: "From the catalog", noTalent: "No talent", with: "With", free: "Free", guests: "Guests", visitors: "Visitors", nothing: "No items",
    results: "Results", resultsHint: "Filled in after it happened.", attended: "people", parts: { morning: "Morning", afternoon: "Afternoon", night: "Night" },
    duplicate: "Duplicate week", duplicateText: "Copies the plan to another week, without attendance, sales or photos. Choose any day in the target week.", duplicateDo: "Duplicate", sameWeek: "Choose a different week.",
    hasContent: "That week already has content. If you continue, its items and results are deleted and replaced by the copy. Current items:", replace: "Replace",
    show: "What's shown", showText: "Time and name always appear. It saves right away and changes for the whole team.", showCards: "On the Hub cards", showWeb: "On the website", showField: { talent: "Talent", price: "Price", details: "Type, genre, theme and dresscode", endTime: "End time", attended: "Attendance", status: "Status marker", notes: "Internal notes marker", description: "Description" },
    showPrices: "Prices", showStatus: "Status", showPromos: "Show promos on the Restaurant page", publicNote: "The website never shows sales, attendance, notes or personal details. Cancelled items don't appear.",
    upcoming: "Upcoming and undated", past: "Past", everyDay: "Every day", inactive: "Off", expired: "Expired", valid: "Valid", until: "until", noDate: "No fixed date",
    tabs: { event: "Events", event_type: "Event types", genre: "Genres", theme: "Themes", dresscode: "Dresscodes" }, mixes: "Mixes", instagram: "Instagram", media: "Photos or video", see: "View", days: "Days they've come", lastDate: "Last time", nextDate: "Next time", hasPlayed: "Been here?", newTalent: "New talent", talentNote: "DJs, musicians and instructors. Dates come on their own from events and the week.",
    repeat: {
      label: "Repeat on several dates", days: "Repeats every", from: "From", to: "Until", inWeek: "Add them to the week too", inWeekHint: "Each night is added to its week as Scheduled, ready to adjust.",
      pick: "Choose the days and dates.", count: "Events to create:", tooMany: "That's too many: 110 at most at a time. Choose fewer dates.", created: "Events created:", existing: "Already there:", placed: "Added to the week:", full: "No room in the week, there are already 3 events:",
    },
    changeEvent: "Change genre, theme, warm up or name", changeShared: "This event has no date: the change shows on all its nights.",
    newRecord: { activity: "New activity", event: "New event", event_type: "New type", genre: "New genre", theme: "New theme", dresscode: "New dresscode", promo: "New promo", contact: "New contact", category: "New category", link: "New link", message: "New template", link_category: "New category", contact_status: "New status", promotion: "New promotion" },
  },
  results: {
    tabs: { overview: "Overview", history: "History", goals: "Goals", volunteers: "Volunteers", talent: "Talent" },
    period: "Period", periods: { this_week: "This week", last_week: "Last week", this_month: "This month", custom: "Custom" }, from: "From", to: "To", apply: "Apply",
    revenue: "Sales", pax: "Attendance", guests: "Guests", visitors: "Visitors", sessions: "Recorded sessions", volunteers: "Volunteers", photos: "With photo", top: "Strongest", ofGoal: "of the goal", goal: "Goal", minimum: "Minimum",
    light: { good: "Met", warn: "Close", bad: "Below" }, empty: "No results in this period. They're recorded in each item of the week.", measure: "View by",
    byActivity: "By activity", byWeek: "Week over week", byWeekday: "By day of the week", calendar: "The week", table: "View as table", activity: "Activity", date: "Date", week: "Week", day: "Day", photo: "Photo", notes: "Notes", all: "All", filter: "Filter", talent: "Talent", noTalent: "Nobody has dates in this period.", total: "Total", ofPlanned: "planned:", missing: "No results yet", topShare: "The six strongest", assigned: "Assigned", recorded: "With results", whatTheyDid: "What they did", addGoal: "Add another activity or event type", ofSessions: "with photo:",
    goalsIntro: "What you want to achieve in the week. Leave empty what you don't want to measure.", minVolunteers: "Minimum volunteers", perActivity: "By activity or event type", fromPrevious: "Bring last week's goals", copyTo: "Copy to the following weeks", weeksCount: "How many weeks", copy: "Copy", removeGoals: "Delete this week's goals", save: "Save goals", saved: "Goals saved", copied: "Goals copied", removed: "Goals deleted", noPrevious: "The previous week has no goals.",
    volunteersIntro: "How many volunteers there actually were each week.", actual: "Actual", state: "Status", met: "Met", under: "Short by", noMinimum: "No minimum", record: "Record", remove: "Delete", proportional: "If the period covers only part of a week, the goal counts those days.",
  },
  contacts: {
    all: "All", categories: "Categories", manageCategories: "Manage categories", kinds: { supplier: "Suppliers", team: "Team", talent: "Talent", other: "Other" }, call: "Call", write: "Write", hasBank: "Has bank details",
    simulated: "Don't enter real accounts or CLABE yet: they aren't encrypted until phase 8.",
  },
};

/** Textos de formularios, agenda, resultados y contactos. Se unen a `hubStrings`. */
export const hubAgendaStrings: Record<HubLang, AgendaStrings> = { es, en };
