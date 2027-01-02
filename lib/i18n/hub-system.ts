import type { AuditProblem } from "@/lib/integrations/pagespeed";
import type { AutoCheck, ManualCheck, SecurityArea } from "@/lib/hub/security-checks";
import type { KpiArea, KpiId, KpiState } from "@/lib/hub/tech-kpis";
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
    intro: "Pega aquí cada llave. Se guarda cifrada y después solo se ven sus últimos 4 caracteres. Nunca la mandes por chat.", add: "Agregar", change: "Cambiar", remove: "Quitar", value: "Pega el valor", save: "Guardar", cancel: "Cancelar", saved: "Llave guardada", removed: "Llave quitada", fromFile: "En el archivo .env.local", fromHub: "Guardada en el Hub", removeSure: "¿Quitar esta llave?", removeText: "La conexión que la usa dejará de funcionar.", invalid: "Revisa el valor: no puede tener espacios ni quedar vacío.", updated: "Actualizada", flyers: "Aquí se guardan los flyers. FOLDER_ID es el enlace de tu carpeta, dentro de una unidad compartida. CLIENT_EMAIL es el correo de la cuenta de servicio: agrégala a esa unidad como Colaborador. PRIVATE_KEY es su llave privada.", later: "Google Drive se conecta en cuanto pongas sus dos datos. Cloudbeds llena Información de la casa, los precios al reservar en la web y Métricas de operación. Metricool llena Social Media, y Google Analytics llena Web: mientras falten sus datos verás ejemplos.", claude: "La llave de Claude es de cada persona y se pone en Mi cuenta.",
  },
  tracking: {
    intro: "Pega los identificadores de cada plataforma. La web los usa sola, y nada se enciende hasta que el visitante acepta las cookies.", limit: "Se mide la búsqueda de fechas, la habitación elegida y el paso a poner la tarjeta. La reserva terminada ocurre en Cloudbeds y no se ve desde aquí.",
    save: "Guardar", saved: "Guardado. La web ya lo usa.", invalid: "Revisa este dato", secret: "Se guarda cifrado. Después solo se ven sus últimos 4 caracteres.", keep: "Guardado, termina en", replace: "Pega uno nuevo para cambiarlo", clear: "Quitar", example: "Ejemplo", readOnly: "Tu nivel puede ver esto, pero no cambiarlo.",
    test: "Enviar prueba", testing: "Enviando…", testOk: "Recibido. Búscalo en la pantalla de eventos de prueba.", testBad: "No lo aceptó. Revisa el identificador, el token y el código de prueba.", testNeeds: "Para probar, guarda antes el identificador, el token y el código de prueba.",
    groups: { google: "Google", meta: "Meta (Facebook e Instagram)", tiktok: "TikTok" },
    fields: { ga4: "Google Analytics 4", gtm: "Google Tag Manager", ads: "Google Ads", adsLabel: "Google Ads: etiqueta de conversión", meta: "Píxel de Meta", metaToken: "Token de la API de conversiones", metaTest: "Código de prueba", tiktok: "Píxel de TikTok", tiktokToken: "Token de Events API", tiktokTest: "Código de prueba" },
  },
  funnel: {
    overall: "{n} de las visitas termina en reserva", worst: "Donde menos gente sigue:", worstText: "Solo {n} pasa a esta etapa.", passed: "Siguió", lost: "Se fue", volume: "Cantidad", points: "puntos",
    note: "El porcentaje junto a cada cifra es del total de visitas; \"siguió\" y \"se fue\" se miden desde la etapa anterior. Los cambios son contra el periodo anterior.",
  },
  security: {
    intro: "Qué tan protegidos están la web y el Hub. Se revisa cada vez que abres esta pestaña.", check: "Revisión", todo: "Qué hacer", states: { good: "Bien", warn: "Atención", bad: "Urgente", none: "Sin revisar" } as Names<KpiState>,
    areas: { site: "Web, Hub y base", access: "Accesos", keys: "Llaves, dominio y correo" } as Names<SecurityArea>,
    auto: {
      web: { name: "Candados de la web", help: "Evitan que corra código de otros sitios o que copien la web dentro de otra página.", fix: "Pide a tu Claude que revise los candados de la web." },
      hub: { name: "Candados del Hub", help: "Más estrictos: solo corre el código con el sello de cada visita.", fix: "Pide a tu Claude que revise los candados del Hub." },
      base: { name: "Base cerrada para desconocidos", help: "Intenta leer las personas del Hub sin entrar. No debe poder.", fix: "Alguien sin cuenta puede leer datos. Pide a tu Claude que cierre los permisos hoy mismo." },
      old: { name: "WordPress anterior", help: "Busca en el dominio la pantalla para entrar a WordPress. No debe existir.", fix: "Sigue abierta. Cambia sus contraseñas y actualízalo; al estrenar la web nueva, apágalo." },
      admins: { name: "Personas con todo el control", help: "Entre menos Super admin, menos riesgo. Hasta 3 está bien.", n: "{n} Super admin", fix: "Baja de nivel a quien no lo necesite, en Settings, Usuarios." },
      unused: { name: "Cuentas sin usar", help: "Personas activas que nunca han entrado.", n: "{n} cuentas", fix: "Desactiva las que no se van a usar, en Settings, Usuarios." },
      denied: { name: "Intentos sin permiso", help: "Veces que alguien del equipo quiso abrir algo que no le toca, en 7 días.", n: "{n} intentos", fix: "Mira en Registro quién fue. Puede ser un permiso que falta o una cuenta en otras manos." },
      age: { name: "Antigüedad de las llaves", help: "La llave más vieja guardada en el Hub. Conviene cambiarlas cada 6 meses.", n: "{n} días", fix: "Crea una llave nueva en esa plataforma y cámbiala en Settings, Llaves." },
      certificate: { name: "Conexión cifrada del dominio", help: "El certificado que pone el candado junto a la dirección. Se renueva solo.", n: "Vence en {n} días", fix: "No se ha renovado. Revísalo donde está alojada la web." },
      mail: { name: "Correos falsos a tu nombre", help: "Regla del dominio que dice qué hacer con quien se hace pasar por ustedes (DMARC).", fix: "La regla solo observa o no existe. Cámbiala para mandar esos correos a spam, después de revisar que los suyos lleguen bien." },
    } as Record<AutoCheck, { name: string; help: string; fix: string; n?: string }>,
    manual: "Lo que confirma una persona", manualNote: "El Hub no puede ver estas cuentas. Revísalas y confírmalo aquí; cada 90 días lo vuelve a pedir.", pending: "Por revisar", confirm: "Ya lo revisé", confirmed: "Anotado.", failed: "No se guardó. Inténtalo de nuevo.",
    byHand: {
      two_steps: { name: "Verificación en dos pasos", help: "Encendida en Google, GitHub, Supabase, Vercel, Cloudbeds, Resend y donde se compró el dominio." },
      domain: { name: "Cuenta del dominio", help: "Contraseña única, solo entra quien debe y el dominio está bloqueado contra traslados." },
      backups: { name: "Respaldos de la base", help: "En Supabase hay un respaldo reciente y saben cómo recuperarlo." },
      team: { name: "Personas que ya no están", help: "Nadie que dejó el equipo conserva acceso al Hub, a Google ni a las demás plataformas." },
      search: { name: "Avisos de Google", help: "Search Console no marca problemas de seguridad ni páginas que no son suyas." },
      code: { name: "Avisos del código", help: "GitHub vigila las llaves filtradas y las librerías con fallas, y no hay avisos sin atender." },
    } as Record<ManualCheck, { name: string; help: string }>,
  },
  tech: {
    intro: "Qué tan estable, rápida y clara está la web, mes contra mes.", all: "Todas las áreas", allStates: "Todos los semáforos", area: "Área", state: "Semáforo", device: "Equipo", month: "Mes", mobile: "Celular", desktop: "Computadora", filter: "Filtrar", clear: "Quitar filtros", nothing: "Ningún indicador coincide con esos filtros.",
    measure: "Medir la web", measuring: "Midiendo… tarda cerca de un minuto", measured: "Listo, la web quedó medida.", last: "Última medición", neverMeasured: "La web todavía no se mide.", target: "Meta", previous: "Mes anterior", history: "Últimos 6 meses",
    areas: { stability: "Estabilidad", ux: "UX: rapidez y fluidez", ui: "UI: claridad y accesibilidad", seo: "SEO: buscadores", practices: "Buenas prácticas" } as Names<KpiArea>,
    states: { good: "Bien", warn: "Regular", bad: "Mal", none: "Sin medir" } as Names<KpiState>, trend: { better: "Mejoró", worse: "Empeoró", same: "Igual" },
    names: { downtime: "Inactividad en el año", uptime: "Disponibilidad del mes", errors: "Errores de la web y el Hub", recovery: "Tiempo para recuperarse", performance: "Calificación UX", lcp: "Lo principal aparece en", tbt: "Espera al tocar algo", cls: "Saltos de la página al cargar", accessibility: "Calificación UI", seo: "Calificación SEO", practices: "Seguridad y calidad técnica" } as Names<KpiId>,
    help: { downtime: "Horas del año con una falla mayor en Vercel o Supabase, que sostienen la web y el Hub. No siempre alcanza a afectarnos.", uptime: "Parte del mes sin fallas mayores en esas plataformas.", errors: "Veces que algo falló en el servidor durante el mes.", recovery: "Promedio de cada falla mayor, de principio a fin.", performance: "De 0 a 100, según Google: qué tan rápido carga y responde.", lcp: "Cuándo se ve la foto o el título más grande.", tbt: "Tiempo en que la página no responde mientras carga.", cls: "Qué tanto se mueve el contenido. Cerca de cero es lo mejor.", accessibility: "De 0 a 100, según Google: contraste, tamaño, textos y botones claros para todos.", seo: "De 0 a 100, según Google: qué tan fácil la entienden los buscadores.", practices: "De 0 a 100, según Google: conexión segura y sin errores." } as Names<KpiId>,
    hidden: "La web pide no salir en buscadores hasta el lanzamiento, y por eso Google le baja la calificación SEO.", notReady: "Falta crear en la base la tabla donde se guardan las mediciones.", noKey: "Para medir UX, UI y SEO falta la llave de Google PageSpeed.", goKeys: "Ponerla en Llaves", since: "Las caídas se cuentan desde el",
    errors: { no_key: "Falta la llave de Google PageSpeed. Se pone en Settings, Llaves.", local: "Solo se puede medir la web que ya está en internet.", bad_key: "Google no aceptó la llave. Revisa que tenga activada PageSpeed Insights API.", busy: "Google recibió demasiadas consultas. Intenta más tarde.", failed: "No se pudo medir. Inténtalo de nuevo." } as Names<AuditProblem>,
  },
  monitor: {
    tabs: { status: "Estado", kpis: "Indicadores", security: "Seguridad", outages: "Caídas", log: "Registro", alerts: "Avisos" },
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
    intro: "Paste each key here. It's stored encrypted and afterwards only its last 4 characters are shown. Never send it by chat.", add: "Add", change: "Change", remove: "Remove", value: "Paste the value", save: "Save", cancel: "Cancel", saved: "Key saved", removed: "Key removed", fromFile: "In the .env.local file", fromHub: "Stored in the Hub", removeSure: "Remove this key?", removeText: "The connection that uses it will stop working.", invalid: "Check the value: it can't have spaces or be empty.", updated: "Updated", flyers: "Flyers are saved here. FOLDER_ID is the link to your folder, inside a shared drive. CLIENT_EMAIL is the service account's email: add it to that drive as a Contributor. PRIVATE_KEY is its private key.", later: "Google Drive connects as soon as you add its two values. Cloudbeds fills in House information, the prices when booking on the website and Operations metrics. Metricool fills in Social Media, and Google Analytics fills in Web: until their values are added you'll see samples.", claude: "The Claude key belongs to each person and goes in My account.",
  },
  tracking: {
    intro: "Paste each platform's IDs. The website uses them on its own, and nothing turns on until the visitor accepts cookies.", limit: "We measure the date search, the chosen room and the step to add a card. The finished booking happens on Cloudbeds and can't be seen from here.",
    save: "Save", saved: "Saved. The website is using it.", invalid: "Check this", secret: "Stored encrypted. Afterwards only its last 4 characters are shown.", keep: "Stored, ends in", replace: "Paste a new one to change it", clear: "Remove", example: "Example", readOnly: "Your level can see this but not change it.",
    test: "Send a test", testing: "Sending…", testOk: "Received. Look for it on the test events screen.", testBad: "It wasn't accepted. Check the ID, the token and the test code.", testNeeds: "To test, first save the ID, the token and the test code.",
    groups: { google: "Google", meta: "Meta (Facebook and Instagram)", tiktok: "TikTok" },
    fields: { ga4: "Google Analytics 4", gtm: "Google Tag Manager", ads: "Google Ads", adsLabel: "Google Ads: conversion label", meta: "Meta Pixel", metaToken: "Conversions API token", metaTest: "Test code", tiktok: "TikTok Pixel", tiktokToken: "Events API token", tiktokTest: "Test code" },
  },
  funnel: {
    overall: "{n} of visits end in a booking", worst: "Where fewest people continue:", worstText: "Only {n} reach this stage.", passed: "Continued", lost: "Left", volume: "Volume", points: "points",
    note: "The percentage next to each number is of all visits; \"continued\" and \"left\" are counted from the previous stage. Changes are vs. the previous period.",
  },
  security: {
    intro: "How well protected the website and the Hub are. Checked every time you open this tab.", check: "Check", todo: "What to do", states: { good: "Good", warn: "Attention", bad: "Urgent", none: "Not checked" } as Names<KpiState>,
    areas: { site: "Website, Hub and database", access: "Access", keys: "Keys, domain and email" } as Names<SecurityArea>,
    auto: {
      web: { name: "Website locks", help: "They stop code from other sites and keep the website from being copied inside another page.", fix: "Ask your Claude to check the website locks." },
      hub: { name: "Hub locks", help: "Stricter: only code stamped for each visit runs.", fix: "Ask your Claude to check the Hub locks." },
      base: { name: "Database closed to strangers", help: "Tries to read the Hub's people without signing in. It must not be able to.", fix: "Someone without an account can read data. Ask your Claude to close permissions today." },
      old: { name: "Previous WordPress", help: "Looks for the WordPress sign-in screen on the domain. It should not exist.", fix: "Still open. Change its passwords and update it; once the new website launches, shut it down." },
      admins: { name: "People with full control", help: "The fewer Super admins, the lower the risk. Up to 3 is fine.", n: "{n} Super admin", fix: "Lower the level of anyone who doesn't need it, in Settings, Users." },
      unused: { name: "Unused accounts", help: "Active people who have never signed in.", n: "{n} accounts", fix: "Deactivate the ones nobody will use, in Settings, Users." },
      denied: { name: "Attempts without permission", help: "Times someone on the team tried to open something off limits, in 7 days.", n: "{n} attempts", fix: "See who it was in Log. It may be a missing permission or an account in other hands." },
      age: { name: "Age of the keys", help: "The oldest key saved in the Hub. Best changed every 6 months.", n: "{n} days", fix: "Create a new key on that platform and change it in Settings, Keys." },
      certificate: { name: "Encrypted connection of the domain", help: "The certificate behind the padlock next to the address. It renews by itself.", n: "Expires in {n} days", fix: "It hasn't renewed. Check it where the website is hosted." },
      mail: { name: "Fake emails in your name", help: "Domain rule for handling anyone pretending to be you (DMARC).", fix: "The rule only watches or doesn't exist. Change it to send those emails to spam, after checking that yours arrive well." },
    } as Record<AutoCheck, { name: string; help: string; fix: string; n?: string }>,
    manual: "What a person confirms", manualNote: "The Hub can't see these accounts. Check them and confirm here; it asks again every 90 days.", pending: "To review", confirm: "I checked it", confirmed: "Noted.", failed: "It wasn't saved. Try again.",
    byHand: {
      two_steps: { name: "Two-step verification", help: "On in Google, GitHub, Supabase, Vercel, Cloudbeds, Resend and where the domain was bought." },
      domain: { name: "Domain account", help: "Unique password, only the right people get in, and the domain is locked against transfers." },
      backups: { name: "Database backups", help: "Supabase has a recent backup and you know how to restore it." },
      team: { name: "People who left", help: "Nobody who left the team still has access to the Hub, Google or the other platforms." },
      search: { name: "Google notices", help: "Search Console shows no security issues and no pages that aren't yours." },
      code: { name: "Code notices", help: "GitHub watches for leaked keys and faulty libraries, and no notice is left unattended." },
    } as Record<ManualCheck, { name: string; help: string }>,
  },
  tech: {
    intro: "How stable, fast and clear the website is, month over month.", all: "All areas", allStates: "All lights", area: "Area", state: "Light", device: "Device", month: "Month", mobile: "Phone", desktop: "Computer", filter: "Filter", clear: "Clear filters", nothing: "No indicator matches those filters.",
    measure: "Measure the website", measuring: "Measuring… it takes about a minute", measured: "Done, the website was measured.", last: "Last measured", neverMeasured: "The website hasn't been measured yet.", target: "Target", previous: "Previous month", history: "Last 6 months",
    areas: { stability: "Stability", ux: "UX: speed and smoothness", ui: "UI: clarity and accessibility", seo: "SEO: search engines", practices: "Best practices" },
    states: { good: "Good", warn: "Fair", bad: "Poor", none: "Not measured" }, trend: { better: "Improved", worse: "Got worse", same: "Same" },
    names: { downtime: "Downtime this year", uptime: "Availability this month", errors: "Website and Hub errors", recovery: "Time to recover", performance: "UX score", lcp: "Main content shows in", tbt: "Wait when tapping", cls: "Page jumps while loading", accessibility: "UI score", seo: "SEO score", practices: "Security and technical quality" },
    help: { downtime: "Hours this year with a major failure at Vercel or Supabase, which run the website and the Hub. It doesn't always reach us.", uptime: "Share of the month without major failures at those platforms.", errors: "Times something failed on the server this month.", recovery: "Average length of each major failure.", performance: "From 0 to 100, by Google: how fast it loads and responds.", lcp: "When the largest photo or title shows.", tbt: "Time the page doesn't respond while loading.", cls: "How much the content moves. Close to zero is best.", accessibility: "From 0 to 100, by Google: contrast, size, and text and buttons that are clear to everyone.", seo: "From 0 to 100, by Google: how easily search engines understand it.", practices: "From 0 to 100, by Google: secure connection and no errors." },
    hidden: "The website asks not to appear in search engines until launch, so Google lowers its SEO score.", notReady: "The database is missing the table where measurements are saved.", noKey: "To measure UX, UI and SEO, the Google PageSpeed key is missing.", goKeys: "Add it in Keys", since: "Outages are counted from",
    errors: { no_key: "The Google PageSpeed key is missing. Add it in Settings, Keys.", local: "Only the website that's already online can be measured.", bad_key: "Google didn't accept the key. Check that PageSpeed Insights API is enabled for it.", busy: "Google got too many requests. Try later.", failed: "We couldn't measure it. Try again." },
  },
  monitor: {
    tabs: { status: "Status", kpis: "Indicators", security: "Security", outages: "Outages", log: "Log", alerts: "Alerts" },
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
