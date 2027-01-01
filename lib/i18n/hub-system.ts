import type { AlertKind, ChartType, HubLang, Outage, ServiceId, ServiceStatus } from "@/lib/data/types";

type Names<K extends string> = Record<K, string>;
const es = {
  board: {
    move: "Arrastra para mover", resize: "Arrastra para cambiar el tamaño", options: "Opciones de", chartType: "Tipo de gráfica", place: "Lugar y tamaño", before: "Mover antes", after: "Mover después", wider: "Más ancho", narrower: "Más angosto", taller: "Más alto", shorter: "Más bajo",
    reset: "Acomodo inicial", hint: "Arrastra los módulos para moverlos y su esquina para cambiar el tamaño. Solo cambia para ti.", failed: "No se guardó el acomodo. Inténtalo de nuevo.", other: "Otros", total: "Total", byWeekday: "Por día de la semana", byWeek: "Por semana", empty: "Sin datos en este periodo.",
    types: { bar: "Barras horizontales", column: "Barras verticales", pie: "Pastel", stacked: "Barra 100%", line: "Línea" } as Names<ChartType>, custom: "Personalizado", versusPrevious: "contra el periodo anterior",
  },
  kpi: {
    conversion: "Conversión", conversionNote: "visitas que reservaron", conversions: "Conversiones", costPerConversion: "Costo de conversión", ctr: "Clics por impresión", cpc: "Costo por clic", engagement: "Interacción", engagementNote: "de quienes lo vieron",
    revpar: "Ingreso por lugar disponible", stay: "Estancia promedio", nights: "noches", lead: "Anticipación", daysBefore: "días antes", cancelled: "Cancelaciones", noShow: "No llegaron", direct: "Venta directa", directNote: "web propia y recepción", next: "Ocupación próximos 14 días", arrivals: "Llegadas", departures: "Salidas",
    topPages: "Páginas más vistas", devices: "Desde qué aparato", spendByCampaign: "Inversión por campaña", costByCampaign: "Costo de conversión por campaña", conversionsByCampaign: "Conversiones por campaña", followersByNetwork: "Seguidores por red", interactionsByNetwork: "Interacciones por red",
    revenuePerDay: "Ingresos por día", occupancyByRoom: "Ocupación por tipo de cuarto", revenueByRoom: "Ingresos por tipo de cuarto", occupancyByWeekday: "Ocupación por día de la semana", stayLength: "Noches por reservación", leadTime: "Con cuánta anticipación reservan", countries: "De dónde vienen", movement: "Llegadas y salidas por día", upcoming: "Ocupación de los próximos 14 días",
  },
  report: {
    make: "Generar reporte", title: "Reporte con IA", intro: "Claude lee las cifras de este tablero y escribe una explicación: qué pasó, por qué importa y qué hacer. Usa tu propia llave y se cobra a tu cuenta de Claude.", question: "¿Qué quieres decidir o entender?", questionHint: "Opcional. Por ejemplo: ¿conviene subir la inversión en anuncios?",
    sends: "Se envían a Claude solo las cifras de este tablero y tu pregunta. No se envían nombres, teléfonos ni cuentas.", writing: "Escribiendo el reporte. Puede tardar un par de minutos; no cierres esta ventana.", start: "Escribir reporte", cancel: "Cancelar",
    noKey: "Primero agrega tu llave de Claude en Mi cuenta.", goAccount: "Ir a Mi cuenta", list: "Tus reportes", empty: "Aún no hay reportes. Abre un tablero y elige Generar reporte.", findings: "Lo que encontramos", soWhat: "Por qué importa", actions: "Qué hacer", owner: "Quién", when: "Cuándo", limits: "Qué tomar en cuenta", back: "Todos los reportes", print: "Imprimir o guardar en PDF", askedFor: "Pregunta", dashboard: "Tablero",
    sample: "Este reporte usa datos de ejemplo. No tomes decisiones con él.", byAi: "Escrito por IA. Revisa las cifras antes de decidir.", remove: "Borrar", onlyYou: "Solo tú ves tus reportes.",
    errors: { no_key: "Primero agrega tu llave de Claude en Mi cuenta.", bad_key: "Claude no aceptó tu llave. Revísala en Mi cuenta.", billing: "Tu cuenta de Claude no tiene saldo o permiso para esto.", busy: "Claude está ocupado o llegaste a tu límite. Espera unos minutos.", offline: "No hubo conexión con Claude. Revisa tu internet.", refused: "Claude no quiso escribir este reporte. Cambia la pregunta.", long: "El reporte quedó incompleto. Inténtalo de nuevo.", failed: "No se pudo escribir el reporte. Inténtalo de nuevo.", permission: "Tu nivel no permite generar reportes." },
  },
  account: { title: "Tu llave de Claude", intro: "Con ella se escriben los reportes y, si eres Super admin, se traduce la web. Es solo tuya: nadie más la ve ni la usa.", where: "Créala en la consola de Claude, en la sección de llaves (API keys).", open: "Abrir la consola de Claude", test: "Probar llave", testing: "Probando…", works: "La llave funciona.", you: "Tus datos" },
  keys: {
    intro: "Pega aquí cada llave. Se guarda cifrada y después solo se ven sus últimos 4 caracteres. Nunca la mandes por chat.", add: "Agregar", change: "Cambiar", remove: "Quitar", value: "Pega el valor", save: "Guardar", cancel: "Cancelar", saved: "Llave guardada", removed: "Llave quitada", fromFile: "En el archivo .env.local", fromHub: "Guardada en el Hub", removeSure: "¿Quitar esta llave?", removeText: "La conexión que la usa dejará de funcionar.", invalid: "Revisa el valor: no puede tener espacios ni quedar vacío.", updated: "Actualizada", later: "Google Drive se conecta en cuanto pongas sus dos datos. Cloudbeds ya llena Información de la casa y los precios al reservar en la web; en Operación y Métricas todavía verás datos de ejemplo, igual que con las demás conexiones.", claude: "La llave de Claude es de cada persona y se pone en Mi cuenta.",
  },
  tracking: {
    intro: "Pega los identificadores de cada plataforma. La web los usa sola, y nada se enciende hasta que el visitante acepta las cookies.", limit: "Se mide la búsqueda de fechas, la habitación elegida y el paso a poner la tarjeta. La reserva terminada ocurre en Cloudbeds y no se ve desde aquí.",
    save: "Guardar", saved: "Guardado. La web ya lo usa.", invalid: "Revisa este dato", secret: "Se guarda cifrado. Después solo se ven sus últimos 4 caracteres.", keep: "Guardado, termina en", replace: "Pega uno nuevo para cambiarlo", clear: "Quitar", example: "Ejemplo", readOnly: "Tu nivel puede ver esto, pero no cambiarlo.",
    test: "Enviar prueba", testing: "Enviando…", testOk: "Recibido. Búscalo en la pantalla de eventos de prueba.", testBad: "No lo aceptó. Revisa el identificador, el token y el código de prueba.", testNeeds: "Para probar, guarda antes el identificador, el token y el código de prueba.",
    groups: { google: "Google", meta: "Meta (Facebook e Instagram)", tiktok: "TikTok" },
    fields: { ga4: "Google Analytics 4", gtm: "Google Tag Manager", ads: "Google Ads", adsLabel: "Google Ads: etiqueta de conversión", meta: "Píxel de Meta", metaToken: "Token de la API de conversiones", metaTest: "Código de prueba", tiktok: "Píxel de TikTok", tiktokToken: "Token de Events API", tiktokTest: "Código de prueba" },
  },
  monitor: {
    tabs: { status: "Estado", outages: "Caídas", log: "Registro", alerts: "Avisos" },
    services: { vercel: "Vercel (servidores de la web y el Hub)", github: "GitHub (código)", supabase: "Supabase (base de datos)", claude: "Claude (reportes)", cloudbeds: "Cloudbeds (reservas)" } as Names<ServiceId>,
    states: { ok: "Funciona", issue: "Con fallas", down: "Caído", unknown: "Sin respuesta" } as Names<ServiceStatus["state"]>, impact: { none: "Sin impacto", minor: "Menor", major: "Mayor", critical: "Crítico" } as Names<Outage["impact"]>,
    platforms: "Plataformas", platformsNote: "Se leen los avisos públicos de cada empresa.", checkAll: "Revisar ahora", checking: "Revisando…", never: "Aún no se revisa", whileOpen: "Hoy se revisa al abrir esta página. La vigilancia de día y noche se enciende al publicar, en la fase 8.",
    noOutages: "No hay caídas registradas.", ongoing: "Sigue abierta", ended: "Terminó", started: "Empezó", duration: "Duración", detected: "La detectamos", service: "Servicio", impactLabel: "Impacto", cause: "Origen", causes: { platform: "Falla de la plataforma", connection: "Falla de la conexión", app: "Error de la web o del Hub" } as Names<Outage["cause"]>, app: "Web y Hub",
    timeline: "Qué fue pasando", back: "Todas las caídas", source: "Ver el aviso original", times: "Veces", where: "Dónde pasó", who: "Quién estaba usando el Hub", nobody: "Nadie identificado", noDetail: "La plataforma no dio más detalles.", related: "Movimientos una hora antes y después", relatedNote: "Ayuda a ver si un cambio pudo provocarlo.", nothingRelated: "Nadie hizo cambios en ese rato.", originalLang: "Textos de la plataforma, en su idioma original.",
    byPlatform: "Plataforma", byApp: "Web y Hub", allOrigins: "Origen: todos", people: "Personas", everyone: "Quién: todos", search: "Buscar en el registro", details: "Ver detalle",
    alertsIntro: "Elige qué se avisa, a quién y por dónde.", alertKinds: { platform: "Se cae una plataforma", connection: "Falla una conexión", app: "Hay un error en la web o el Hub", security: "Seguridad: llaves, permisos o accesos negados" } as Names<AlertKind>, active: "Activo", to: "A quién le llega", how: "Cómo le llega", hub: "Campana del Hub", email: "Correo (se enciende en la fase 8)", from: "Desde qué impacto", save: "Guardar avisos", saved: "Avisos guardados", failed: "No se pudo guardar. Inténtalo de nuevo.", onlyAccess: "Solo aparecen personas que pueden abrir Monitoreo.",
  },
};
export type SystemStrings = typeof es;

const en: SystemStrings = {
  board: {
    move: "Drag to move", resize: "Drag to resize", options: "Options for", chartType: "Chart type", place: "Position and size", before: "Move earlier", after: "Move later", wider: "Wider", narrower: "Narrower", taller: "Taller", shorter: "Shorter",
    reset: "Initial layout", hint: "Drag modules to move them and their corner to resize. It only changes for you.", failed: "The layout wasn't saved. Try again.", other: "Other", total: "Total", byWeekday: "By day of the week", byWeek: "By week", empty: "No data in this period.",
    types: { bar: "Horizontal bars", column: "Vertical bars", pie: "Pie", stacked: "100% bar", line: "Line" }, custom: "Custom", versusPrevious: "vs. the previous period",
  },
  kpi: {
    conversion: "Conversion", conversionNote: "visits that booked", conversions: "Conversions", costPerConversion: "Cost per conversion", ctr: "Click-through rate", cpc: "Cost per click", engagement: "Engagement", engagementNote: "of those who saw it",
    revpar: "Income per available place", stay: "Average stay", nights: "nights", lead: "Booking window", daysBefore: "days ahead", cancelled: "Cancellations", noShow: "No-shows", direct: "Direct sales", directNote: "own website and walk-ins", next: "Occupancy next 14 days", arrivals: "Arrivals", departures: "Departures",
    topPages: "Most viewed pages", devices: "By device", spendByCampaign: "Spend by campaign", costByCampaign: "Cost per conversion by campaign", conversionsByCampaign: "Conversions by campaign", followersByNetwork: "Followers by network", interactionsByNetwork: "Interactions by network",
    revenuePerDay: "Income per day", occupancyByRoom: "Occupancy by room type", revenueByRoom: "Income by room type", occupancyByWeekday: "Occupancy by day of the week", stayLength: "Nights per reservation", leadTime: "How far ahead they book", countries: "Where they come from", movement: "Arrivals and departures per day", upcoming: "Occupancy over the next 14 days",
  },
  report: {
    make: "Create report", title: "AI report", intro: "Claude reads this dashboard's numbers and writes an explanation: what happened, why it matters and what to do. It uses your own key and is billed to your Claude account.", question: "What do you want to decide or understand?", questionHint: "Optional. For example: should we spend more on ads?",
    sends: "Only this dashboard's numbers and your question are sent to Claude. No names, phones or accounts are sent.", writing: "Writing the report. It can take a couple of minutes; don't close this window.", start: "Write report", cancel: "Cancel",
    noKey: "First add your Claude key in My account.", goAccount: "Go to My account", list: "Your reports", empty: "No reports yet. Open a dashboard and choose Create report.", findings: "What we found", soWhat: "Why it matters", actions: "What to do", owner: "Who", when: "When", limits: "Keep in mind", back: "All reports", print: "Print or save as PDF", askedFor: "Question", dashboard: "Dashboard",
    sample: "This report uses sample data. Don't base decisions on it.", byAi: "Written by AI. Check the numbers before deciding.", remove: "Delete", onlyYou: "Only you can see your reports.",
    errors: { no_key: "First add your Claude key in My account.", bad_key: "Claude didn't accept your key. Check it in My account.", billing: "Your Claude account has no credit or permission for this.", busy: "Claude is busy or you reached your limit. Wait a few minutes.", offline: "We couldn't reach Claude. Check your internet.", refused: "Claude declined to write this report. Change the question.", long: "The report was left incomplete. Try again.", failed: "We couldn't write the report. Try again.", permission: "Your level can't create reports." },
  },
  account: { title: "Your Claude key", intro: "Reports are written with it. It's only yours: nobody else sees or uses it.", where: "Create it in the Claude Console, under API keys.", open: "Open the Claude Console", test: "Test key", testing: "Testing…", works: "The key works.", you: "Your details" },
  keys: {
    intro: "Paste each key here. It's stored encrypted and afterwards only its last 4 characters are shown. Never send it by chat.", add: "Add", change: "Change", remove: "Remove", value: "Paste the value", save: "Save", cancel: "Cancel", saved: "Key saved", removed: "Key removed", fromFile: "In the .env.local file", fromHub: "Stored in the Hub", removeSure: "Remove this key?", removeText: "The connection that uses it will stop working.", invalid: "Check the value: it can't have spaces or be empty.", updated: "Updated", later: "Google Drive connects as soon as you add its two values. Cloudbeds already fills in House information and the prices when booking on the website; Operations and Metrics still show sample data, like the other connections.", claude: "The Claude key belongs to each person and goes in My account.",
  },
  tracking: {
    intro: "Paste each platform's IDs. The website uses them on its own, and nothing turns on until the visitor accepts cookies.", limit: "We measure the date search, the chosen room and the step to add a card. The finished booking happens on Cloudbeds and can't be seen from here.",
    save: "Save", saved: "Saved. The website is using it.", invalid: "Check this", secret: "Stored encrypted. Afterwards only its last 4 characters are shown.", keep: "Stored, ends in", replace: "Paste a new one to change it", clear: "Remove", example: "Example", readOnly: "Your level can see this but not change it.",
    test: "Send a test", testing: "Sending…", testOk: "Received. Look for it on the test events screen.", testBad: "It wasn't accepted. Check the ID, the token and the test code.", testNeeds: "To test, first save the ID, the token and the test code.",
    groups: { google: "Google", meta: "Meta (Facebook and Instagram)", tiktok: "TikTok" },
    fields: { ga4: "Google Analytics 4", gtm: "Google Tag Manager", ads: "Google Ads", adsLabel: "Google Ads: conversion label", meta: "Meta Pixel", metaToken: "Conversions API token", metaTest: "Test code", tiktok: "TikTok Pixel", tiktokToken: "Events API token", tiktokTest: "Test code" },
  },
  monitor: {
    tabs: { status: "Status", outages: "Outages", log: "Log", alerts: "Alerts" },
    services: { vercel: "Vercel (website and Hub servers)", github: "GitHub (code)", supabase: "Supabase (database)", claude: "Claude (reports)", cloudbeds: "Cloudbeds (bookings)" },
    states: { ok: "Working", issue: "Having issues", down: "Down", unknown: "No answer" }, impact: { none: "No impact", minor: "Minor", major: "Major", critical: "Critical" },
    platforms: "Platforms", platformsNote: "Read from each company's public status notices.", checkAll: "Check now", checking: "Checking…", never: "Not checked yet", whileOpen: "Today it's checked when you open this page. Round-the-clock monitoring starts when we publish, in phase 8.",
    noOutages: "No outages recorded.", ongoing: "Still open", ended: "Ended", started: "Started", duration: "Duration", detected: "We detected it", service: "Service", impactLabel: "Impact", cause: "Source", causes: { platform: "Platform failure", connection: "Connection failure", app: "Error in the website or Hub" }, app: "Website and Hub",
    timeline: "What happened", back: "All outages", source: "See the original notice", times: "Times", where: "Where it happened", who: "Who was using the Hub", nobody: "Nobody identified", noDetail: "The platform gave no further details.", related: "Activity one hour before and after", relatedNote: "Helps you see whether a change may have caused it.", nothingRelated: "Nobody made changes in that time.", originalLang: "Text from the platform, in its original language.",
    byPlatform: "Platform", byApp: "Web and Hub", allOrigins: "Source: all", people: "People", everyone: "Who: everyone", search: "Search the log", details: "See details",
    alertsIntro: "Choose what gets reported, to whom and how.", alertKinds: { platform: "A platform goes down", connection: "A connection fails", app: "There's an error on the website or Hub", security: "Security: keys, permissions or denied access" }, active: "On", to: "Who gets it", how: "How they get it", hub: "Hub bell", email: "Email (starts in phase 8)", from: "From which impact", save: "Save alerts", saved: "Alerts saved", failed: "We couldn't save. Try again.", onlyAccess: "Only people who can open Monitoring are listed.",
  },
};

/** Textos de tableros, reportes, llaves y monitoreo. Se unen a `hubStrings`. */
export const hubSystemStrings: Record<HubLang, SystemStrings> = { es, en };
