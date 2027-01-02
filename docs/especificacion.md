# Especificación · Yak Web + Yak Hub

> Versión 1 · 2026-12-29 · **Aprobada por Mario el 2026-12-29.**
> Se apoya en `INSTRUCCIONES_CLAUDE_CODE.md` y `AGENDA_YAK.md`. Aquí está lo que esos documentos dejaban abierto y cómo se resuelve. Si algo se contradice, mandan las instrucciones.

## 1. Qué se construye

Una sola aplicación con dos entradas:

- **Web pública:** información del hostal en 7 idiomas y reserva directa. En local: `http://localhost:3000`.
- **Hub:** herramienta interna de Yak y Revenoise, en español e inglés. En local: `http://hub.localhost:3000`.

Comparten datos: lo que se planea en la agenda y se edita en el Hub es lo que muestra la web.

**Está bien hecho cuando:**

1. Un cambio de texto, foto u horario en el Hub llega a la web sin programar.
2. Cada persona ve y hace solo lo que su nivel permite, incluso si intenta entrar por enlace directo.
3. La web cumple en celular: LCP < 2.5 s, INP < 200 ms, CLS < 0.1.
4. Pasar de datos de ejemplo a datos reales no obliga a rehacer pantallas.

## 2. Decisiones (aprobadas el 2026-12-29)

**Regla general: nada se conecta con el Hub de Revenoise.** Solo se toma su código como referencia.

1. **Nombre de la carpeta: resuelto (2026-12-29).** Ya se llama `Yak Web y Hub`, sin el `&` que impedía arrancar las herramientas.
2. **Wall compartido.** Un muro dentro del Hub de Yak, donde escriben ambos equipos. No se conecta con el muro del Hub de Revenoise.
3. **Banco y CLABE.** Al inicio los ven solo Super admin y Admin Yak. Se cambia en Settings.
4. **Resultados de la agenda** (asistencia, ventas, objetivos). Se quedan dentro de Agenda. Métricas queda para web, redes y Cloudbeds.
5. **Promos del bar.** Hoy son públicas. Se muestran en la página Restaurante, con interruptor para ocultarlas.

## 3. Ajustes que propongo a las fases

- **Contactos empieza en la fase 4.** La agenda necesita talentos y son la misma base. En la 4 se hace la parte de talento; en la 5, el resto.
- **Los avisos de la campana empiezan en la fase 3,** porque las solicitudes ya los usan.
- **Las traducciones con tu llave de Claude** no aparecían en ninguna fase: van en la 7. Antes, los textos editados en el Hub quedan como "traducción pendiente".
- **Conectar Google Calendar a las minutas** va en la 8, porque necesita el login real.
- **Correos:** en la 8 hará falta elegir un servicio de envío. El Hub de Revenoise usa Resend; propongo el mismo.

## 4. Marca

Colores tomados del código del brandbook:

| Color | HEX | Uso |
|---|---|---|
| Espuma | `#FFFFFF` | Fondo base |
| Laguna | `#74B4B6` | Principal |
| Noche | `#3D2C5E` | Texto, botones y fondos oscuros |
| Agua | `#EEF6F7` | Fondo claro para separar secciones |
| Arena | `#FEDDAA` | Acento |
| Atardecer | `#F07D5E` | Acento |

- **Sobre Laguna y Atardecer el texto va en Noche.** El blanco no se lee bien (contraste de 2.4 y 2.7; el mínimo es 4.5).
- Títulos en Outfit 800, subtítulos y botones en Outfit 700, textos en DM Sans. Botones en mayúsculas.
- El Hub tiene modo claro y oscuro, recordado por usuario. La web solo tiene modo claro.
- Los semáforos usan verde, ámbar y rojo, siempre con texto o ícono además del color.
- Logos, fotos y video: marcadores genéricos reemplazables.

## 5. Usuarios y permisos

Cada permiso combina **sección + acción** (ver, crear, editar, borrar). Aparte van los **campos sensibles**: ingresos, teléfono, cuenta y CLABE. Una excepción individual gana sobre el nivel.

Valores iniciales, todos editables en Settings:

| Sección | Super admin | Admin Yak | Staff | Activities Mgr | DJ Manager | Voluntario | Solo lectura |
|---|---|---|---|---|---|---|---|
| Home | Todo | Ver | Ver | Ver | Ver | Ver | Ver |
| Branding y links | Todo | Todo | Ver | Ver | Ver | Ver | Ver |
| Contactos | Todo | Todo | Ver | Ver | Solo talento: editar | — | Ver |
| Minutas | Las suyas | Las suyas | Las suyas | Las suyas | Las suyas | — | — |
| Métricas | Todo | Ver | — | — | — | — | — |
| Agenda: semana | Todo | Todo | Ver | Todo | Solo eventos nocturnos | Ver | Ver |
| Agenda: actividades | Todo | Todo | Ver | Todo | — | Ver | Ver |
| Agenda: eventos, géneros, temáticas, dresscodes | Todo | Todo | Ver | Todo | Todo | — | Ver |
| Agenda: promos | Todo | Todo | Ver | Todo | — | Ver | Ver |
| Agenda: resultados | Todo | Todo | — | Todo | — | — | — |
| Operación | Todo | Ver | Ver | — | — | — | Ver |
| Solicitudes de cambios | Todo | Todo | Crear y ver | Crear y ver | Crear y ver | — | — |
| Reservaciones de mesa | Todo | Todo | Editar | — | — | — | Ver |
| Editor de la web | Todo | — | — | — | — | — | — |
| Settings | Todo | — | — | — | — | — | — |
| Wall | Todo | Publicar | Publicar | Publicar | Publicar | Publicar | Ver |

| Campo sensible | Quién lo ve al inicio |
|---|---|
| Ingresos | Super admin, Admin Yak, Activities Manager (solo los de la agenda) |
| Teléfono | Super admin, Admin Yak, Staff, DJ Manager (solo talento) |
| Cuenta y CLABE | Super admin, Admin Yak |

**Reglas:**

- El servidor quita los datos no permitidos **antes** de mandarlos a la pantalla; no solo se ocultan.
- Una persona sin permiso que entra por enlace directo ve "No tienes acceso".
- Siempre queda al menos un Super admin activo.
- El login simulado permite cambiar de nivel para probar. **No es seguridad real** y se elimina en la fase 8.

## 6. Hub, sección por sección

**General.** Misma estructura que el Hub de Revenoise, con colores y tipografías de Yak: selector de sección a la izquierda con solo sus páginas, favoritos, título en la barra superior y Wall en un cajón a la derecha. Los catálogos se ven en tabla o tarjetas, y se agrega o edita en ventanas. Filtros y pestañas quedan en la dirección de la página, para compartir enlaces. Toda pantalla tiene estado de carga, vacío y error con botón para reintentar.

**Datos de ejemplo.** Lo que depende de una conexión pendiente lleva la etiqueta "Datos de ejemplo".

| Sección | Contenido | Detalle resuelto |
|---|---|---|
| Home | Llegadas, salidas, ocupación, ingresos del mes, próximos eventos, accesos | Cada bloque desaparece si no hay permiso |
| Branding | Brandbook y descarga de logos | Brandbook completo en 13 pestañas con el formato del Hub, y una página pública `/brandbook` sin Hospitalidad para externos (decisión de Adrián, 2026-12-31). La fuente es `client/brandbook.ts` |
| Links | Enlaces útiles por categoría | |
| Contactos | Equipo de trabajo, proveedores y categorías nuevas | El talento no sale aquí. Nunca se guarda número de tarjeta |
| Talento (en Agenda) | DJs, músicos e instructores, con las fechas en que han venido o vienen | Nombre artístico, país, Instagram, mixes y si ya tocó en Yak. Usa el permiso de Contactos: quien solo ve talento entra aquí y no a Contactos |
| Minutas | Reuniones con temas, notas y acuerdos | Solo las ven sus asistentes |
| Métricas | Web, Ads, orgánico y operación | El ROI de innovación lo ve quien ve ingresos; los conceptos y montos del presupuesto los pone solo Super admin en Settings. El filtro por la marca Yak se fija en el servidor |
| Operación | Promociones, cuartos y disponibilidad | Lo de Cloudbeds es solo lectura; las promociones manuales y el listón de la web se configuran aquí |
| Solicitudes | Pedir cambios con adjuntos y seguir su estado | Nuevo → En revisión → En progreso → Listo o Rechazado. Contador de aprobadas al mes con límite, que cambia Super admin (4 al empezar; 0 es sin límite) |
| Editor de la web | Se edita sobre la página real: clic en un texto o foto y el cambio se ve al momento, en computadora o celular | Ver sección 8 |
| Reservaciones de mesa | Solicitudes del formulario del restaurante | Pendiente, Confirmada, Cancelada |
| Settings | Usuarios, niveles, permisos, listas, llaves, monitoreo y Mi cuenta (la llave de Claude de cada persona). Listas, llaves, monitoreo y reportes se dan por permiso, aunque la persona no sea Super admin | De una llave guardada solo se ven los últimos 4 caracteres |

## 7. Agenda

Se conserva lo descrito en `AGENDA_YAK.md`, salvo flyers, que quedan fuera.

**Equivalencia de roles:** Master → Super admin · Editor → Admin Yak · Activities Manager y DJ Manager → igual · Activities Volunteer → Voluntario · Reader → Solo lectura · Staff es nuevo.

**Reglas que se prueban de forma automática:**

1. La semana empieza en lunes, hora de Cancún. Solo una está activa.
2. Máximo 5 actividades y 3 eventos nocturnos por día.
3. Duplicar copia el plan, no la asistencia, las ventas ni la evidencia.
4. Un talento quitado a propósito no se vuelve a asignar solo.
5. Los resultados solo entran en semanas y días que ya ocurrieron.

**Puntos que el documento no definía:**

- Duplicar hacia una semana con contenido pide confirmación y la reemplaza.
- Las fichas canceladas no salen en la web ni cuentan en resultados.
- Dentro del día, el orden se cambia arrastrando o con botones (para celular y teclado).
- Géneros, tipos de evento, temáticas y dresscodes comparten un mismo tipo de catálogo.
- Actividades, eventos, promos y catálogos llevan un solo texto, que se ve igual en todos los idiomas y no se traduce (decisión de Adrián, 2026-12-31). Las páginas de la web sí conservan sus 7 idiomas.
- Cada copia es para un solo cliente. Lo propio del cliente vive en `client/` y se replica con una copia aparte (`docs/nuevo-cliente.md`; decisión de Adrián, 2026-12-31).

**Versión pública:** muestra la semana activa con nombre, horario, descripción y, si se activa, precios y estatus. Nunca incluye ventas, asistencia, notas, evidencia ni datos personales; de un talento solo sale su nombre artístico. Se prepara cuando alguien guarda un cambio, no en cada visita.

## 8. Web

**Páginas:** Inicio, Actividades, Habitaciones, Experiencias, Galería, Restaurante, Grupos, Contacto, Blog, Reservar, Reglamento, Aviso de privacidad y Cookies. El orden de Inicio es el de la sección 5.2 de las instrucciones.

**Idiomas:**

- Cada idioma tiene su dirección: `/en`, `/es`, `/fr`, `/de`, `/nl`, `/pt`, `/it`.
- Quien entra por primera vez a la raíz va a su idioma; si no está entre los 7, a inglés. Una dirección que ya trae idioma nunca redirige.
- Los buscadores que entran a la raíz ven la versión en inglés, sin redirección.
- El nombre de cada página en la dirección es igual en todos los idiomas (`/es/rooms`), para simplificar enlaces y redirecciones.

**Editor:** borrador → vista previa → publicar → volver a una versión anterior. Cada texto guarda sus 7 idiomas y marca cuáles están pendientes de traducir. Super admin puede pedir a Claude, con su propia llave, que llene solo esos pendientes; se revisan antes de guardar y publicar (decisión de Adrián, 2026-12-31). Publicar con pendientes avisa y deja visible la versión anterior en esos idiomas.

**Reserva:**

- Fases 2 a 6: la barra funciona como diseño y lleva a la página Reservar, con un marcador del motor y el enlace de respaldo de Cloudbeds.
- Fase 7: se instala el motor de Cloudbeds y se prueban la garantía con tarjeta y el campo "How did you hear about us?".
- La web dice "pagas al llegar" y nunca pide datos de tarjeta.

**Contenido inicial:** se toma de yakbacalar.com y se marca "por confirmar". **No se inventan reseñas:** habrá marcadores que digan "Reseña de ejemplo" y no se pueden publicar.

**Buscadores y medición:** bloqueados en local y pruebas. GA4 y el píxel de Meta solo se activan si el visitante acepta.

**Ajustes del 2026-12-30.** Portada y barra de reserva en laguna. Actividades en una fila. Experiencias en carrusel con profundidad, texto, precio y botón propios. Habitaciones divididas en privadas y compartidas, con galería y fechas en una ventana que abre Cloudbeds. Servicios de la casa traídos de Cloudbeds (de ejemplo hasta la fase 7). Mapa propio con puntos turísticos, restaurantes y bares de OpenStreetMap; la ubicación exacta de Yak está por confirmar. Fotos de hasta 15 MB que se aligeran a unos 200 KB y videos de hasta 12 MB, 30 segundos y 1080p, con nombres numerados para buscadores.

**Segunda ronda del 2026-12-30.** Portada sin degradado. Listón de promociones en toda la web, que se configura en Operación → Promociones: se enciende, se elige su color y cada promoción manual marca si sale, con texto en 7 idiomas, código y enlace; respeta sus fechas. Actividades, experiencias y servicios en filas sin fin con flechas a los lados. Submarcas como stickers. Calendario propio para llegada y salida. Cada habitación tiene su página (`/es/rooms/lagoon-suite`), con datos para buscadores y en el mapa del sitio; sustituye a la ventana con galería.

**Ajustes del 2026-12-31 (decisión de Adrián).** La agenda de la web muestra un día a la vez y abre en hoy. Inicio tiene un resumen con lo siguiente que pasa en la casa; si no hay semana publicada, no sale. En computadora, cada sección de Inicio y la de Habitaciones caben en el alto de la ventana (probado desde 1280 × 660); en celular y tableta el tamaño no cambia.

**Más ajustes del 2026-12-31 (decisión de Adrián).**

- **Reserva:** fechas, habitación y resumen van en nuestro sitio. Al final, el motor de Cloudbeds se abre dentro de nuestra página, con todo elegido, para los datos del huésped y la tarjeta. No se cobra en línea y el sitio nunca pide la tarjeta. Sin la llave de Cloudbeds, las habitaciones salen sin precio.
- **Configuración de la web** (Hub, sección Web): horarios, dirección, servicios, redes y contacto, habitaciones, experiencias, actividades, restaurante, mesas, textos de la reserva y de cookies, descripción de las fotos, mapa, datos del negocio, menú, footer y buscadores se llenan en campos. El interruptor de mesas no abre el formulario en internet mientras falte `YAK_TABLES_OPEN`: entonces sale el botón de WhatsApp. "Mostrar la web en Google" empieza apagado y solo tiene efecto en el dominio propio: las direcciones de prueba siempre llevan `X-Robots-Tag: noindex`. Los textos de botones y errores y las direcciones de las páginas quedan fijos. Casa y habitaciones se pueden traer de Cloudbeds y revisar antes de guardar. No se traen teléfonos ni correos.
- **Blog y reglamento** se llenan en Configuración de la web. El blog entra al menú con su primera entrada publicada. Los términos de Cloudbeds se ven en vivo antes de reservar; lo que se cobra al cancelar es un texto del Hub, porque Cloudbeds no lo entrega: hay que cambiarlo en los dos lugares.
- **Otras plataformas** (Booking, Airbnb…): Cloudbeds no comparte esos precios por su conexión. La web no enlaza a su comparación, para no sacar al huésped de la reserva: sale en el último paso, dentro del motor de Cloudbeds.
- **Último paso en nuestra página** (`/checkout`): el motor de Cloudbeds (Immersive Experience 2.0) pide los datos y la tarjeta; la web no los lee ni los guarda. Cada dominio se da de alta en Cloudbeds: Settings, Booking Engine, Embeds, Premium, Whitelisted domains. Si no abre, queda el enlace a Cloudbeds.
- **Píxeles y conversiones** (Hub, Configuración): Google, Meta y TikTok. Nada se enciende sin el permiso del visitante. La reserva terminada ocurre en Cloudbeds y no se mide desde aquí.
- **Semana** es un horario con renglones de mañana, tarde y noche. El orden es siempre por hora; ya no se acomoda a mano. Qué datos se ven en las fichas y en la web se elige en "Qué se muestra".
- **Submarcas:** el sticker va dentro de su sección, junto al título, y se ajusta en el editor.
- **Movimiento:** cada sección aparece una vez, a su propio ritmo. Solo la portada y la laguna siguen el desplazamiento.

## 9. Cómo está armado por dentro

- **Base:** Next.js 16, React 19, Tailwind 4 y shadcn, igual que el Hub de Revenoise.
- **Separación por dominio:** la dirección decide si se muestra la web o el Hub. El Hub no se puede abrir desde el dominio de la web.
- **Una sola puerta a los datos:** toda pantalla pide y guarda por la misma capa, que revisa permisos. Hoy lee archivos locales; en la fase 8, Supabase.
- **Archivos locales:** los ejemplos iniciales van en el proyecto; lo que edites va en una carpeta aparte, fuera del historial de Git, con botón para restaurar los ejemplos.
- **Un adaptador por proveedor** (Cloudbeds, Metricool, GA4), con versión de ejemplo y versión real que entregan lo mismo.

**Se reutiliza del Hub de Revenoise, con marca Yak:** menú y versión de celular, campana, Wall, minutas, traducción español-inglés, listas configurables, selector de periodo, estados de carga y componentes básicos.

**Se corrige al traerlo,** según su propia revisión de diseño: filtros que no quedaban en la dirección, tablas sin uso por teclado, errores lejos de su campo, botones sin nombre accesible y títulos de página repetidos.

**Grupos de datos:**

| Grupo | Qué guarda |
|---|---|
| Personas | Usuarios, niveles, permisos, excepciones, invitaciones, preferencias |
| Contactos | Contactos, categorías, ficha de talento y datos bancarios (aparte y cifrados en la fase 8) |
| Agenda | Semanas, fichas, resultados, actividades, eventos, catálogos, promos, objetivos, voluntarios |
| Web | Páginas, bloques, textos por idioma, versiones, archivos, habitaciones, tours, reseñas, preguntas, menú |
| Solicitudes | Solicitudes, comentarios, adjuntos, reservaciones de mesa |
| Comunicación | Publicaciones, comentarios, avisos, minutas, links |
| Sistema | Configuración, llaves, estado de integraciones, registro de cambios |

Los resultados van separados de las fichas y los datos bancarios separados de los contactos. Así los permisos se aplican por tabla y nada sensible viaja por error.

## 10. Cómo se revisa cada fase

- Pruebas automáticas de permisos, reglas de agenda y versión pública.
- Revisión en 375, 768 y 1280 px, con teclado y en los idiomas de esa superficie.
- La compilación completa debe pasar sin errores.
- Te doy la dirección, qué probar y qué quedó pendiente. Guardo el avance con un commit local y espero tu "sí".

El celular se revisa con el tamaño simulado en el navegador. Para probar la web en tu teléfono real, debe estar en la misma red Wi-Fi que la computadora.

## 11. Riesgos

| Riesgo | Qué se hace |
|---|---|
| El motor de Cloudbeds no permite probar en local | Se confirma al iniciar la fase 7; el enlace de respaldo siempre funciona |
| El motor no guarda la tarjeta como garantía | Se prueba antes de publicar y te aviso |
| El campo "How did you hear about us?" no llega a la reserva | Se prueba con una reserva real de prueba, acordada contigo |
| Traducciones con errores | Se revisan antes de publicar; conviene que alguien nativo lea las páginas clave |
| Cambian direcciones del sitio actual y se pierde tráfico | Inventario y redirecciones antes del lanzamiento |

## 12. Fuera de la primera versión

Plantillas y flyers, módulo de reseñas, escritura hacia Cloudbeds, conexión MCP y multi-cliente.

## 13. Qué necesito de ti y cuándo

- **Antes de la fase 7:** llave de Cloudbeds, dominios autorizados, script del desplegable, propiedad de GA4, token de Metricool y marca de Yak. Te diré dónde pegar las llaves; nunca en el chat.
- **Antes de publicar:** logos, fotos, video, menú, horarios, precios de tours y aviso de privacidad revisado por ustedes.
- **Cuando los tengas:** los guidelines de Revenoise, para comparar el proyecto.
