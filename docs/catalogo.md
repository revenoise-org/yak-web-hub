# Catálogo · Yak Web + Yak Hub

> Actualizado: 2026-12-30 · Fase 6 + ajustes de Mario. Busca aquí antes de construir algo nuevo y actualízalo en el mismo commit.

## Ficha

| Campo | Valor |
|---|---|
| Qué es | Web pública de The Yak Lake House y su Hub interno, en una sola app. |
| Web en local | http://localhost:3000 |
| Hub en local | http://hub.localhost:3000 |
| Tecnología | Next.js 16, React 19, Tailwind 4, Radix |
| Datos | Ejemplos en archivos locales. Supabase en la fase 8. |
| Conexiones | Ninguna. El Hub de Revenoise solo fue referencia de código. |

## Comandos

| Comando | Para qué |
|---|---|
| `npm run dev` | Encender la app |
| `npm test` | Permisos, rutas, datos, textos |
| `npm run test:db` | Las pruebas de datos contra una base de prueba local, y las reglas de permiso de cada tabla |
| `npm run test:http` | Entrar a cada pantalla con cada perfil, con la app encendida (`PORT` cambia el puerto) |
| `npm run typecheck` · `npm run build` | Tipos y compilación completa |

## Mapa

| Carpeta | Qué hay |
|---|---|
| `app/web/` | Web pública. `[lang]/[[...slug]]` arma todas las páginas en los 7 idiomas; también están el sitemap, robots, `llms.txt` (guía para las IAs) y la imagen para compartir. |
| `app/hub/` | Hub. `(app)/` son las pantallas con sesión; `login/`, la entrada simulada; `preview/`, la vista previa de la web; `files/`, los adjuntos privados. |
| `app/media/` | Fotos y videos públicos de la web. |
| `proxy.ts` · `lib/routing.ts` | La dirección decide si se muestra la web o el Hub. |
| `client/` | **Todo lo propio del cliente**: nombre, colores, textos iniciales de la web, mapa, brandbook y enlaces. Para otro cliente: `docs/nuevo-cliente.md`. |
| `components/ui/` · `components/hub/` · `components/web/` | Básicos, piezas del Hub y bloques de la web. |
| `lib/data/` | Única puerta a los datos. |
| `lib/permissions/` | Reglas de permisos. |
| `lib/web/` | Reglas de la web: idiomas, bloques, reserva, buscadores. |
| `lib/i18n/web/` | Textos fijos de la web, un archivo por idioma. |
| `data/seed/` | Datos de ejemplo. |
| `data/local/` | Lo que se guarda al usar la app, con `media/` y `attachments/`. Fuera de Git. Borrarla regresa todo al contenido inicial. |

## Piezas

| Pieza | Qué hace | Archivo |
|---|---|---|
| `access` · `can` · `fieldAccess` · `canSeeField` | Permiso por sección, acción, alcance y campo sensible | `lib/permissions/check.ts` |
| `levels` | Los 7 niveles iniciales | `data/seed/levels.ts` |
| `hubPages` · `visiblePages` · `canOpen` | Lista única de pantallas, con su permiso | `lib/hub/pages.ts` |
| `buildHome` · `getHome` | Home con solo los bloques permitidos | `lib/hub/home.ts` · `lib/data/home.ts` |
| `requireViewer` · `savePreference` | Sesión, preferencias y lectura con permisos | `lib/data/index.ts` |
| `createFileStore` | Guarda en archivos sin perder cambios simultáneos | `lib/data/file-store.ts` |
| `store` · `systemStore` | Datos de quien entra · lo que hace el servidor (web pública, registro, avisos, llaves, nombres) | `lib/data/store.ts` |
| `createDbStore` · `TABLES` | Guarda por renglón en la base; qué dato va en qué tabla (8B) | `lib/data/db-store.ts` · `lib/data/tables.ts` |
| `usesBase` · `personClient` · `systemClient` | ¿Base real o archivos? Conexión con la sesión de la persona · con la llave del servidor | `lib/supabase/` |
| `admit` · `enter` · `mayEnter` | Entrada por invitación con cualquier correo | `lib/data/session.ts` |
| `putFile` · `getStored` · `removeStored` | Fotos, videos y adjuntos: carpeta local o almacén de Supabase | `lib/data/files.ts` |
| `withUploads` · `startUploads` · `filesFrom` | Subida directa al almacén, sin pasar por Vercel | `lib/hub/upload.ts` · `lib/data/uploads.ts` |
| Contenido inicial | Con qué empieza la base; lo genera `tests/db/initial.test.ts` | `supabase/initial.sql` |
| `encrypt` · `seal` · `unseal` | Cifrado de llaves, cuentas y CLABE | `lib/data/crypto.ts` |
| Tablas y reglas | Esquema de la base; se explica en `docs/tablas-y-permisos.md` | `supabase/schemas/` |
| Modelo de datos | Tipos de todas las secciones | `lib/data/types.ts` |
| `hubStrings` | Textos del Hub en español e inglés | `lib/i18n/hub.ts` |
| `Button` · `Dialog` · `Confirm` · `Menu` · `toast` | Botón, ventana, confirmación, menú y aviso breve | `components/ui/` |
| `Table` · `Card` · `Badge` · `EmptyState` · `SectionHead` · `ViewToggle` · `CopyValue` | Tabla (fichas en celular), tarjeta, etiqueta, vacío, encabezado, cambio de vista y copiar (`button` para textos largos, como las plantillas de mensajes) | `components/ui/` |
| `Sidebar` · `PageTitle` · `StarButton` · `PageIcon` | Menú por sección, título, favoritos e íconos | `components/hub/nav.tsx` |
| `SideNav` · `SideNavToggle` | Menú fijo de computadora y su botón para ocultarlo; se recuerda en cada navegador | `components/hub/side-nav.tsx` |
| `UserMenu` · `WallDrawer` · `MobileMenu` | Barra superior y cajón del Wall | `components/hub/controls.tsx` |
| `brandbook` | Contenido completo del brandbook en español e inglés | `client/brandbook.ts` · forma en `lib/hub/brandbook.ts` |
| `BrandExample` | Ejemplos dibujados del brandbook (usos del logo, color, letra, foto, zonas seguras, aplicaciones). Uno nuevo: agrégalo a `BRAND_DEMOS` y ponlo en su tarjeta con `demo` | `client/brand-demos.tsx` |
| `BrandGuide` | Una pestaña del brandbook. La usan Branding del Hub y la página pública `/es/brandbook` · `/en/brandbook` (enlace corto `/brandbook`), sin Hospitalidad (`PUBLIC_BRAND_TABS`) ni archivos del equipo | `components/brand/guide.tsx` · `app/web/[lang]/brandbook/` |
| `webOrigin` | La web que corresponde a cada dirección del Hub, para enlazarla | `lib/routing.ts` |
| `Message` | Sin acceso, no existe, no disponible | `components/hub/message.tsx` |
| `BrandLogo` | Logo oficial en SVG (`public/brand/`) | `components/brand-logo.tsx` |
| `brandLogos` | Logos descargables: mismo nombre en SVG, PNG y PDF de imprenta. Salen de las curvas originales del diseñador | `client/brandbook.ts` · `public/brand/` |
| `brandFiles` · `groupLogos` · `groupSubBrands` | Logos, sub-marcas y tipografías de Branding leídos de la carpeta oficial de Drive: usa la carpeta `NN_Marca…` con el número más alto y sus carpetas `SVG`, `PNG`, `PDF_imprenta`, `Submarcas` y `Tipografia`. Si no está conectada o falla, salen los de `public/brand/`. La web pública no cambia sola | `lib/integrations/drive.ts` · `lib/hub/brand-files.ts` · `app/hub/files/brand/` |
| `routeRequest` | Decide superficie, idioma, la página según su nombre en cada idioma, y qué direcciones se mandan a otra o ya no existen | `lib/routing.ts` |
| `webPath` · `pageAt` · `linkTo` | Dirección de cada página en cada idioma (`/es/habitaciones`, `/de/zimmer`). Para enlazar dentro de la web usa siempre `linkTo`. Los nombres están en `client/content/paths.ts` | `lib/web/paths.ts` |
| `BASE_HEADERS` · `webPolicy` · `hubPolicy` | Candados del navegador. Explicados en `docs/seguridad.md` | `lib/security.ts` |
| `blockDefs` | Campos de cada bloque de la web | `lib/web/blocks.ts` |
| `publicPage` | Quita lo oculto y las reseñas de ejemplo | `lib/web/content.ts` |
| `oneText` · `asOneText` | El texto único de actividades, eventos, promos y catálogos: se ve igual en todos los idiomas | `lib/web/localized.ts` |
| `pickText` | Texto en el idioma pedido o, si falta, en inglés | `lib/web/localized.ts` |
| `getPublicContent` · `createTableReservation` · `getTableRules` · `tablesOpen` | Lectura pública, solicitud de mesa y si el formulario está abierto, con qué días, horario y máximo | `lib/data/web.ts` |
| `WebPageView` · `Block` | Página completa y cada bloque | `components/web/` |
| `parseMark` · `data-edit` | Qué texto o foto se eligió en la página. Todo campo nuevo de un bloque lleva `mark()` | `lib/web/marks.ts` · `components/web/blocks.tsx` |
| Efectos `fx-*` · `Reveal` | Lo marcado con `fx-rise` aparece una vez al entrar en pantalla, a su propio ritmo; `fx-drift` (portada) sigue el desplazamiento; `fx-open` (muelle) abre el marco de la foto una vez, sin mover ni agrandar la imagen; `glow` pone un brillo suave en los fondos (se enciende en Configuración de la web, Apariencia); `fx-faq` abre preguntas. Se apaga con "reducir movimiento" | `app/globals.css` · `components/web/reveal.tsx` |
| `CardCarousel` | Fila sin fin con flechas a los lados (Swiper); con `depth`, la del centro va al frente y su foto llena el fondo. No avanza sola, por brandbook | `components/ui/card-carousel.tsx` |
| `DatePicker` | Calendario con el diseño de la web | `components/web/date-picker.tsx` |
| `PromoRibbon` · `publicRibbon` · `RibbonSettings` | Listón de promociones de la web, qué sale en él y sus ajustes en el Hub | `components/web/promo-ribbon.tsx` · `lib/hub/ribbon.ts` · `components/hub/ribbon-settings.tsx` |
| `RoomsBrowser` · `RoomTile` · `RoomPageView` | Habitaciones privadas o compartidas, y la página propia de cada una | `components/web/rooms.tsx` · `components/web/room-page.tsx` |
| `roomPath` · `findRoom` · `roomData` | Dirección de cada habitación y sus datos para buscadores | `lib/web/rooms.ts` · `lib/web/seo.ts` |
| `SubBrand` · `WithBadge` · `badgeOf` · `serviceIcons` · `featureIcons` | Sticker de la submarca a un lado del título de su sección (cuál, lado y tamaño se cambian en el editor) e íconos de servicios | `components/web/icons.tsx` · `lib/web/blocks.ts` |
| `AMENITIES` · `SERVICE_ICONS` · `ROOM_FEATURES` | Servicios con los que empieza la casa, dibujos para los que se agreguen y qué hay en cada cuarto | `lib/web/house.ts` |
| `HouseMap` | Mapa propio con datos de OpenStreetMap; su crédito debe verse siempre | `components/web/house-map.tsx` · `client/map.ts` |
| `MEDIA_RULES` · `mediaTopic` | Límites de fotos y videos, y nombres numerados para buscadores | `lib/web/media-rules.ts` |
| `shadow-lift` | Sombra del brandbook | `app/globals.css` |
| Fotos iniciales | 18 fotos de la web y brandbook de Yak | `public/photos/` · `client/content/media.ts` |
| `Picture` · `Scene` | Foto o dibujo provisional de la marca | `components/web/media.tsx` |
| `BookingBar` · `RoomBooking` · `Guests` · `StayFields` | Barra de reserva, fechas y personas | `components/web/booking-bar.tsx` |
| `DirectOffer` | "El mejor precio es reservando directo", dentro de la barra de fechas | `components/web/blocks.tsx` |
| `SafetyNote` | Aviso contra fraudes: pie, Contacto y antes de la tarjeta. Se cambia en Textos | `components/web/safety.tsx` |
| `postsOf` · `findPost` · `readRich` · `formatRich` · `PostPageView` · `PostTile` | Blog: cada entrada tiene su página en `/blog/<nombre>`. Las ocultas son borrador y las de fecha futura esperan su día | `lib/web/posts.ts` · `components/web/blog.tsx` |
| `RateRows` · `CompareRates` | Ofertas de Cloudbeds por habitación y comparación de tarifas. Sin enlaces hacia afuera | `components/web/rates.tsx` |
| `Checkout` | Datos y tarjeta: motor de Cloudbeds dentro de `/checkout`. Llega solo al formulario con lo elegido; si no puede, enseña la lista del motor con la tarifa marcada (`findRate`) y, si no abre, un enlace de respaldo. Cada elección nueva empieza de cero. Lleva encabezado y pie cortos (`WebFrame` con `focused`). En los datos y la tarjeta se ocultan fotos, servicios, contacto de la casa y el cambio de idioma del motor (`app/globals.css`) | `components/web/checkout.tsx` |
| `passRoom` | Lleva el motor de su lista al formulario tocando sus mismos botones. Se detiene si falta la tarifa, no cabe la gente o el total no es el prometido. Depende de los nombres internos del motor: si Cloudbeds los cambia, entra el respaldo | `components/web/engine-pass.ts` |
| `HeardList` · `heardOptions` | "¿Cómo nos conociste?" como lista, encima del cuadro de texto de Cloudbeds. Guarda el mismo valor en los 7 idiomas. El campo se nombra en `client/` | `components/web/heard-list.tsx` · `lib/web/heard.ts` |
| `Steps` | Fechas, habitación y tus datos | `components/web/booking-steps.tsx` |
| `BookingFlow` · `findRooms` · `readOffers` | Reserva en nuestro sitio: fechas y habitación con precio final; "Elegir" va directo a `/checkout`. El resumen solo sale sin precios. Sin llave, sin precios: nunca inventa | `components/web/booking-flow.tsx` · `app/web/actions.ts` · `lib/data/house.ts` |
| `staySearch` · `joinOffers` · `matchRoom` | Limpia lo que se busca y une los cuartos de Cloudbeds con las fichas de la web | `lib/web/stay.ts` |
| `Consent` · `track` · `TRACKING` | Permiso de cookies y medición: Google, Meta y TikTok. También avisa desde el servidor (`/{idioma}/track`) con el mismo número de evento, para no contar doble | `components/web/consent.tsx` · `lib/web/track.ts` · `lib/web/tracking.ts` |
| `structuredData` · `languageAlternates` | Datos para buscadores | `lib/web/seo.ts` |
| `aiGuide` | Texto de `/llms.txt`: la casa resumida para las IAs, con lo mismo que enseña la web | `lib/web/ai-guide.ts` |
| Bloques `reasons` · `faq_list` | Por qué quedarse aquí (Inicio) y la página de preguntas, que suma las de Inicio a las suyas | `components/web/blocks.tsx` |
| `openPage` | Primera línea de cada pantalla del Hub: sesión, idioma y permiso | `components/hub/open-page.tsx` |
| `authorize` | Exige permiso en acciones y archivos | `lib/data/index.ts` |
| `editText` · `confirmText` · `pendingByLang` | Traducciones pendientes de las páginas de la web | `lib/web/edit.ts` |
| `sanitizePage` · `safeUrl` | Revisa lo que manda el editor antes de guardar | `lib/web/edit.ts` |
| `saveDraft` · `publishDraft` · `restoreVersion` | Borrador, publicación y versiones (máximo 20) | `lib/web/record.ts` |
| `savePage` · `publishPage` · `saveMedia` | Editor con permisos; las fotos pasan a WebP de unos 200 KB | `lib/data/editor.ts` |
| `PageEditor` · `EditCanvas` · `BlockFields` · `MediaPicker` | Editor: panel, página real en vivo, campos y fotos | `components/hub/editor/` |
| `RequestQuota` · `getRequestQuota` · `approvedOn` | Cambios de la web aprobados este mes y su límite ("1 / 4"). Aprobar es pasar a En progreso o Listo; el límite lo cambia Super admin ahí mismo | `components/hub/request-quota.tsx` · `lib/hub/request-quota.ts` · `lib/data/hub-web.ts` |
| Solicitudes, mesas y avisos | Leer, crear, cambiar estado | `lib/data/hub-web.ts` |
| `notify` · `notifyWho` · `usersWho` | Mandar avisos a personas o a quien tenga un permiso | `lib/data/notifications.ts` · `lib/hub/recipients.ts` |
| `saveAttachments` · `detectFile` | Adjuntos y tipo real de un archivo | `lib/data/attachments.ts` · `lib/files.ts` |
| `NotificationBell` · `StatusTag` · `Dialog` · `fieldClass` | Campana, estado, ventana y campos | `components/hub/` · `components/ui/` |
| `formatDateTime` · `formatDay` | Fechas en hora de Cancún | `lib/hub/format.ts` |
| `createLimiter` | Freno a envíos repetidos | `lib/rate-limit.ts` |
| Reglas de la semana | Topes por día, mover, copiar y zona horaria de Cancún | `lib/agenda/week.ts` |
| `publicAgenda` · `publicPromos` | Lo único de la agenda que sale a la web | `lib/agenda/public.ts` |
| `upcoming` · `openingDay` | Lo que falta por terminar y con qué día abre la agenda | `lib/agenda/public.ts` |
| `WeekAgenda` · `ComingUp` | Agenda de la web por día y resumen de Inicio | `components/web/week-agenda.tsx` |
| `summarize` · `goalProgress` · `light` | Resultados, avance de objetivos y semáforo | `lib/agenda/results.ts` |
| `forms` · `readForm` | Campos de cada formulario y su revisión en el servidor | `lib/hub/forms.ts` |
| `saveRecord` · `deleteRecord` | Guardar y borrar catálogos y contactos con permisos | `lib/data/records.ts` |
| Agenda y resultados | Leer y guardar con alcance e ingresos protegidos | `lib/data/agenda.ts` · `lib/data/catalogs.ts` |
| `BulkBar` · `PickBox` | Elegir varios y actuar sobre todos. Ya lo usan `RecordManager`, la semana y las fichas de la web | `components/ui/bulk.tsx` |
| `deleteRecords` · `changeRecords` · `BULK_FIELDS` · `deleteSlots` · `setSlotsStatus` | Borrar o cambiar varios, con los mismos permisos que uno solo. Lo que se usa en otra parte no se borra y se avisa | `lib/data/records.ts` · `lib/hub/forms.ts` · `lib/data/agenda.ts` |
| `RecordManager` · `FieldInput` | Tabla o tarjetas con buscador, filtros y ventana de edición para cualquier formulario | `components/hub/records/` |
| `getTalent` · `listContacts` | Talento (Agenda → Talento) y Contactos (Documentación) son la misma base, separada por categoría. `whole` en `hubPages` cierra Contactos a quien solo ve talento | `lib/data/catalogs.ts` · `lib/data/records.ts` |
| `phoneCell` · `emailCell` · `instagramCell` | Teléfono, correo e Instagram en una tabla, para abrir o copiar | `components/hub/records/contact-cells.tsx` |
| `SheetCell` · `saveField` | Cambiar un dato en su celda. En `RecordManager` se activa con `field` en la columna; `duplicate`, `sort` y `old` agregan Duplicar, ordenar y el grupo plegado | `components/hub/records/sheet-cell.tsx` · `lib/data/records.ts` |
| `cardShows` · `webShows` · `ShownFields` | Qué datos llevan las fichas del Hub y la agenda de la web. Un dato nuevo se agrega a `CARD_FIELDS` o `WEB_FIELDS` | `lib/agenda/show.ts` · `components/hub/agenda/week-tools.tsx` |
| `planFlyers` · `drawFlyer` · `flyerVideo` · `flyerStyle` | Flyers verticales en video (actividad, día y semana) desde la agenda. Se dibujan y se convierten a MP4 en el navegador, con `mediabunny`. La foto está desde el primer cuadro y los textos entran juntos en un fade corto (`enter`), pensado para historias. El pie lleva invitación, enlace, lugar, nota y QR (`qrcode-generator`) | `lib/flyers/` |
| `planPromos` · `promosOfWeek` · `ART` · `artFor` | Flyers de las promos del bar: uno por promo y uno con todas (hasta 6 por flyer), solo las que valen esa semana. Con foto o con uno o dos de los 24 dibujos propios, animados y en los colores de la marca; el dibujo, el color y el sello se eligen solos o a mano (`PromoLookEditor`). Para otro dibujo: agregarlo en `ART`, en `WORDS` y en `promo.arts` | `lib/flyers/promos.ts`, `lib/flyers/art.ts`, `components/hub/flyers/promo-look.tsx` |
| `flyersInDrive` · `openFlyerUpload` · `flyerPrint` | Sube los flyers a Drive, en una subcarpeta por semana o directo en la carpeta (`flat`): el servidor abre la subida y el navegador manda el video directo a Google. La huella de cada flyer vive en el archivo y dice si quedó por actualizar. `DriveList` elige cuáles se suben y cómo se llaman (`{fecha}`) | `lib/data/flyer-drive.ts` · `lib/integrations/flyer-drive.ts` · `lib/flyers/print.ts` |
| `SongLibrary` · `songFor` · `soundtrack` · `addSong` | Música de los flyers: límites en `SONG_RULES` (12 MB, 30 canciones). Se suben varias a la vez. Se elige sola por ambiente o a mano por flyer; volumen parejo y salida suave. Los archivos son privados | `components/hub/flyers/songs.tsx`, `lib/flyers/`, `lib/data/songs.ts` |
| `FlyerBoard` · `FlyerSettingsForm` · `FlyerPreview` · `getFlyers` | Agenda → Flyers: vista previa y descargas para quien ve la semana; ajustes y fotos solo Super admin. Si un video falla, el aviso dice la causa: versión vieja, canción o navegador. `FlyerSection` oculta cada grupo y lo recuerda. QR propio: cuadrado, 500 px o más y 2 MB (`QR_RULES`) | `components/hub/flyers/`, `lib/data/flyers.ts` |
| `repeatEvent` · `repeatDates` · `RepeatFields` | Crear el mismo evento en varias fechas ("cada miércoles, de tal a tal"), uno por noche, y agregarlo a cada semana. Máximo `MAX_REPEAT`; lo que ya existe no se duplica. En `RecordManager` se activa con `repeat` | `lib/data/agenda.ts` · `lib/agenda/week.ts` · `components/hub/records/repeat-fields.tsx` |
| `WeekBoard` · `SlotDialog` | Horario de la semana: renglones de mañana, tarde y noche alineados en los 7 días, siempre por hora (`dayPart`, `daySlots`; la noche empieza a las 20:00), y su ficha | `components/hub/agenda/` · `lib/agenda/week.ts` |
| `Bars` · `DataTable` · `Stats` · `Light` | Barras simples, tabla, cifras y semáforo | `components/hub/charts/` |
| `Tabs` | Pestañas que viven en la dirección | `components/hub/tabs.tsx` |
| `getWall` · `Wall` | Muro de los dos equipos | `lib/data/wall.ts` · `components/hub/wall.tsx` |
| `listMinutes` · `listLinks` · `listMessages` · `getBranding` · `getFile` | Documentación y archivos privados | `lib/data/docs.ts` |
| `names` · `peopleFor` | Nombres y personas que pueden entrar a una sección | `lib/data/people.ts` |
| `tests/setup.ts` · `tests/mocks.ts` | Sesión simulada y datos temporales para probar `lib/data` | `tests/` |
| Conexiones | `ga4`, `metricool` y `cloudbeds` para Métricas: datos reales si están sus llaves, ejemplos si no. Cuartos, Disponibilidad y Promociones siguen con ejemplos | `lib/integrations/` |
| `remember` · `lane` · `ConnectionError` | Guardar un resultado ya resumido, limitar consultas a la vez y avisar que una conexión no dejó leer. Nunca se guarda la respuesta completa: trae datos de huéspedes | `lib/integrations/remember.ts` |
| `readStay` · `stayReportOf` | Quita a cada reservación todo lo personal y de ahí saca ocupación, ingresos, orígenes y cómo nos conocieron | `lib/integrations/stays.ts` |
| `heardKey` · `heardName` | Agrupa las respuestas a "¿Cómo nos conociste?". Lo que no reconoce queda como "Otra respuesta" | `lib/web/heard-groups.ts` |
| `deal` (promos) | La oferta de una promo cuando no es un precio ("2x1"). Si existe, sale en lugar del precio en la web y en el sello del flyer | `lib/hub/forms.ts` · `badgeOf` en `lib/flyers/promos.ts` |
| `TimesField` · `hoursOf` · `hoursText` | Varios horarios en la misma promo (el principal y hasta `MAX_MORE_TIMES` más): el campo para capturarlos (tipo `times` en los formularios) y cómo se leen juntos y en orden en el Hub, la web y los flyers | `components/hub/records/times-field.tsx` · `lib/time.ts` |
| `TimeField` · `timeOptions` · `cleanTime` · `isTime` | Hora en 24 horas, de una lista cada 15 minutos, para el Hub y la web. Si ya había otra hora guardada, también sale. `from` y `until` la limitan a un horario. Nunca `type="time"`: el navegador le pone AM/PM si está en inglés | `components/ui/time-field.tsx` · `lib/time.ts` |
| `PhoneField` · `cleanPhone` · `isPhone` | Teléfono con código de país desplegable, para el Hub y la web. Todo teléfono nuevo usa este campo y se guarda con "+"; sin código se toma el país de la casa | `components/ui/phone-field.tsx` · `lib/phone.ts` |
| `InnovationBudget` · `getInnovationCosts` · `investedIn` · `roiOf` | Presupuesto de innovación por concepto (solo Super admin, en Settings) y ROI en Métricas → Operación: ventas de la web menos inversión, entre inversión. El monto del mes se reparte por día | `components/hub/settings/innovation-budget.tsx` · `lib/data/innovation.ts` · `lib/hub/innovation.ts` |
| `spans` · `byMonth` | Periodos de Métricas: mes en curso, mes pasado, días o fechas libres, y los últimos seis meses, cada uno contra el anterior | `lib/data/metrics.ts` |
| `roomTypes` · `hotel` · `offers` · `taxes` · `terms` | Cloudbeds de verdad, solo lectura: cuartos, datos públicos del hotel, lugares con todas sus tarifas, impuestos (pide el permiso de leer impuestos; sin él la web dice "sin impuestos") y términos. Solo se suman los impuestos de `client.directTaxes`: los demás son de otros canales | `lib/integrations/cloudbeds.ts` |
| `HouseForm` · `CloudbedsPull` · `saveBlockData` · `HOUSE_BLOCKS` | Configuración de la web (`/web/info`): campos que llenan la web, con botón para traerlos de Cloudbeds. Guarda en el mismo bloque que usa el editor y publica solo ese. `only` reparte un bloque en varias pestañas | `components/hub/editor/` · `lib/data/editor.ts` · `lib/web/blocks.ts` |
| `SeoForm` · `getSeoPages` · `saveSeo` · `seoTexts` | Pestaña Buscadores: metatítulo, metadescripción e imagen al compartir de cada página y habitación, y el ícono de la web (`/icon.png`) | `components/hub/editor/seo-form.tsx` · `lib/data/editor.ts` · `lib/web/seo.ts` |
| `TranslateButton` · `translateWeb` · `findPending` | Traducir con IA lo marcado "Falta traducir", en el editor y en Configuración de la web. Solo Super admin, con su llave. Llena los campos; no guarda ni publica. El tono y los nombres que no se traducen están en `client.translation` | `components/hub/editor/translate-button.tsx` · `lib/data/translate.ts` · `lib/web/translate.ts` |
| `MapFields` · `pointsOf` · `homeOf` | Mapa de la web: la casa y los puntos se mueven tocando el dibujo en el Hub. `client/map.ts` trae las calles, el agua y los puntos iniciales | `components/hub/editor/map-fields.tsx` · `lib/web/map.ts` |
| `BUSINESS_TYPES` · `readGeo` · `googleCode` · `getSiteSearch` | Datos del negocio para buscadores, código de Search Console y si la web sale en Google | `lib/web/business.ts` · `lib/data/web.ts` |
| `webTexts` · `withAlts` · `withPhotoItems` · `WORD_GROUPS` | Textos de la reserva y de cookies cambiados en el Hub (vacío = el original) y descripción de cada foto. Todo se guarda en la página `site` | `lib/web/words.ts` · `lib/web/blocks.ts` |
| `site_frame` · `NAV_PAGES` · `NavFields` | Menú y footer: orden, nombre y dónde sale cada página, y sus textos | `lib/web/blocks.ts` · `lib/web/content.ts` |
| `SOCIALS` · `socialLinks` · `isPhone` · `isEmail` | Redes que se pueden poner en la web, y revisión de teléfono y correo | `lib/web/social.ts` |
| `useLeaveGuard` · `WebTabs` | Aviso al salir sin guardar; pestañas que en celular dejan a la vista la abierta | `components/hub/editor/` |
| `getTracking` · `saveTracking` · `sendEvent` | Píxeles y conversiones: se guardan cifrados junto a las llaves; los tokens no salen del servidor | `lib/data/tracking.ts` · `lib/integrations/conversions.ts` |
| Métricas y Operación | Periodos de 7, 28 y 90 días o fechas libres (hasta un año), comparación e ingresos protegidos | `lib/data/metrics.ts` |
| `Board` | Tablero con módulos que se mueven y cambian de tamaño arrastrando o desde su menú; cada persona guarda el suyo | `components/hub/charts/board.tsx` |
| `Chart` · `typesFor` · `cleanBoard` | Barras horizontales, verticales, pastel, 100% y línea; qué tipos tienen sentido para cada dato | `components/hub/charts/chart.tsx` · `lib/hub/charts.ts` |
| `getDashboard` · `DashboardPage` | Cifras y módulos de cada tablero de Métricas; los usan la pantalla y el reporte | `lib/data/dashboards.ts` · `components/hub/charts/dashboard-page.tsx` |
| `RangeNav` | Atajos de periodo y fechas libres | `components/hub/range-nav.tsx` |
| Reportes con IA | Piden a Claude un reporte según *storytelling with data*, con la llave de cada persona | `lib/data/reports.ts` · `lib/integrations/claude.ts` |
| Llaves | Guardado cifrado; `readKey` es la única forma de leer una completa, solo en el servidor | `lib/data/keys.ts` · `components/hub/settings/keys.tsx` |
| Monitoreo | Estado público de las plataformas, caídas documentadas, registro y avisos | `lib/data/monitoring.ts` · `lib/integrations/status.ts` · `lib/data/alerts.ts` |
| `Security` · `getSecurity` · `readSecurity` · `confirmSecurity` | Semáforos de seguridad en Monitoreo: candados, base cerrada, WordPress anterior, accesos, llaves, certificado y correo. Lo que no se puede ver desde aquí lo confirma una persona cada 90 días y queda en el registro | `components/hub/monitoring/security.tsx` · `lib/data/security.ts` · `lib/integrations/security.ts` · `lib/hub/security-checks.ts` |
| `TechKpis` · `techKpis` · `getTechKpis` | Indicadores técnicos en semáforo, mes contra mes y con filtros. Sin datos dice "Sin medir" | `components/hub/monitoring/tech-kpis.tsx` · `lib/hub/tech-kpis.ts` · `lib/data/quality.ts` |
| `auditPage` · `readAudit` | Califica la web con Google PageSpeed (UX, UI, SEO) | `lib/integrations/pagespeed.ts` |
| `onRequestError` | Todo error del servidor queda en Monitoreo → Caídas | `instrumentation.ts` |
| `LISTS` · `addOption` · `Picker` · `TagInput` | Listas desplegables con "+", configurables en Settings → Listas, y etiquetas | `lib/hub/lists.ts` · `lib/data/records.ts` · `components/ui/` |
| `MinuteEditor` · `RoomsView` | Minuta en su propia página y tarjetas de cuartos con disponibilidad | `components/hub/` |
| `LineChart` · `PageHead` · `SampleTag` | Línea por día y etiqueta "Datos de ejemplo" | `components/hub/charts/` |
| `FunnelChart` · `funnelOf` | Embudo por etapas: cuántos llegan, siguen y se van, contra el periodo anterior | `components/hub/charts/funnel.tsx` · `lib/hub/funnel.ts` |
| `Cover` · `PageCards` · `[section]` | Portada con foto y fichas de pantallas; los usan Home y el inicio de cada sección | `components/hub/cover.tsx` · `components/hub/page-cards.tsx` · `app/hub/(app)/[section]/` |
| Apariencia | Identidad (nombre, logo y favicon), fotos, frase y colores del Hub, solo Super admin. Revisa que las letras se lean | `lib/hub/appearance.ts` · `lib/data/appearance.ts` · `components/hub/settings/appearance.tsx` |
| Letras del Hub | Las de Yak y diez comunes, para títulos y textos. `.brand-fonts` conserva las de la marca | `lib/hub/fonts.ts` · `app/hub/fonts.ts` |
| Módulos | Secciones y pantallas que se apagan en Settings → Módulos. `isOff` y `canOpenPage` lo revisan; una pantalla nueva se agrega a `MODULES` | `lib/hub/modules.ts` · `components/hub/settings/modules.tsx` |
| `HubMark` | Logo del Hub: el propio o el de Yak | `components/hub/hub-mark.tsx` |
| `contrast` | Contraste entre dos colores (WCAG) | `lib/hub/contrast.ts` |
| Settings | Usuarios, invitaciones simuladas y niveles | `lib/data/settings.ts` · `components/hub/settings/` |
| `cleanAccess` · `hasAdmin` · `AccessEditor` | Revisa permisos editados; siempre queda un Super admin | `lib/hub/access-form.ts` |
| `audit` | Registro de cambios, sin datos sensibles | `lib/data/audit.ts` |
| `withNewBlocks` · `refreshWeb` | Suma bloques y campos nuevos a páginas guardadas; vuelve a preparar la web | `lib/web/content.ts` · `lib/data/web.ts` |
| `refreshed` · `arranged` | Cambia un texto inicial retirado por el nuevo en páginas guardadas, también en sus fichas y preguntas; respeta lo escrito a mano. Igual con el orden inicial de los bloques. Lo retirado está en `client/content/retired.ts` | `lib/web/retired.ts` |

## Acceso y base de datos

Con estos tres datos en `.env.local` (o en Vercel), la app usa Supabase y el acceso real. Van los tres o ninguno:

| Nombre | Qué es |
|---|---|
| `SUPABASE_URL` | Dirección del proyecto |
| `SUPABASE_PUBLISHABLE_KEY` | Llave pública |
| `SUPABASE_SECRET_KEY` | Llave del servidor. Pasa por encima de los permisos: nunca en el chat ni en el repositorio |

Sin ellos, la app usa archivos locales y el acceso simulado: una cookie dice qué persona de ejemplo está activa. Solo funciona en `localhost` y no es seguridad real.

## Ajustes de la web (en `.env.local`, todos opcionales)

| Nombre | Para qué |
|---|---|
| `YAK_SITE_URL` | Dominio que usan los buscadores. Por omisión, https://yakbacalar.com |
| `YAK_TABLES_OPEN` | `true` permite que el formulario de mesas guarde en internet. Solo con respaldos y la 8C cerrada |
| `NEXT_PUBLIC_GA4_ID` · `NEXT_PUBLIC_META_PIXEL_ID` | Respaldo de la medición. Lo normal es llenarla en Configuración, Píxeles y conversiones |

## Llaves de las conexiones (se usan desde la fase 7)

Se pegan en Settings → Llaves. También sirven desde `.env.local`; si están en los dos lados, gana la del Hub.

| Conexión | Nombres |
|---|---|
| Cloudbeds | `YAK_CLOUDBEDS_API_KEY` · `YAK_CLOUDBEDS_PROPERTY_ID` |
| Metricool | `YAK_METRICOOL_TOKEN` · `YAK_METRICOOL_USER_ID` · `YAK_METRICOOL_BRAND_ID` (la única marca que se consulta) |
| Google Analytics | `YAK_GA4_PROPERTY_ID` · `YAK_GA4_CLIENT_EMAIL` · `YAK_GA4_PRIVATE_KEY` |
| Google Drive | `YAK_DRIVE_API_KEY` (solo lee carpetas públicas con enlace) · `YAK_DRIVE_FOLDER_ID` (enlace o clave de la carpeta) |
| Google Drive (flyers) | `YAK_GOOGLE_CLIENT_ID` · `YAK_GOOGLE_CLIENT_SECRET` (acceso OAuth tipo web). La carpeta se elige con Conectar Google en Agenda → Flyers; el permiso queda cifrado y solo alcanza esa carpeta |
| Google PageSpeed | `YAK_PAGESPEED_API_KEY` (gratis; solo recibe la dirección pública de la web) |

La llave de Claude es de cada persona y se pega en Settings → Mi cuenta.

La clave que cifra todo es `YAK_SECRET`. En esta computadora, si no existe, se crea sola en `data/local/secret.key`; sin ese archivo las llaves guardadas no se pueden leer. Al publicar es obligatorio poner `YAK_SECRET`.

## Pendiente para la fase 8

- Los archivos subidos que no se terminan de guardar quedan en la carpeta temporal `incoming` del almacén: falta limpiarla sola.
- Al publicar un cambio desde el Hub local, la web de Vercel tarda hasta unos 10 minutos en mostrarlo. Con el Hub en internet será al momento.
- El freno a envíos repetidos vive en memoria; con varios servidores debe pasar a la base.
- Los avisos por correo, incluidos los de Monitoreo, y el envío de invitaciones.
- Vigilancia de plataformas de día y noche: hoy se revisa al abrir Monitoreo.

## Bitácora

- 2026-12-29 · Fase 1: base del proyecto, dos dominios locales, marca, menú, permisos, entrada simulada y Home con datos de ejemplo.
- 2026-12-29 · Fase 2: web en 7 idiomas con 11 páginas, barra de reserva, formulario de mesa, cookies y datos para buscadores.
- 2026-12-29 · Fase 3: editor con borrador, vista previa y versiones; solicitudes, reservaciones de mesa y campana de avisos.
- 2026-12-29 · Fase 4: Agenda (semana, catálogos, promos, resultados, objetivos y voluntarios), Contactos y agenda pública en la web.
- 2026-12-29 · Fase 5: Branding con logos descargables, Links, Minutas privadas y Wall.
- 2026-12-29 · Fase 6: Métricas, Operación, Home y Settings con datos de ejemplo, registro de cambios y monitoreo.
- 2026-12-29 · Rediseño: estructura del Hub de Revenoise con marca Yak, brandbook integrado, editor sobre la página real, fotos y efectos en la web.
- 2026-12-30 · Ajustes del Hub: listas con "+", minutas en su página, cuartos por fecha, promociones manuales, tableros movibles, reportes con IA, llaves cifradas y monitoreo.
- 2026-12-31 · El Hub puede usar otra marca: nombre, logo, favicon y letras en Settings → Apariencia, y secciones que se apagan en Settings → Módulos.
- 2026-12-31 · Cada sección del Hub tiene su inicio con fichas, y Settings → Apariencia cambia fotos, frase y colores (tabla `hub_appearance`).
- 2026-12-31 · Brandbook para externos en `/brandbook`: español e inglés, sin entrar y sin Hospitalidad. No sale en buscadores.
- 2026-12-31 · Branding lleva el brandbook completo, con ejemplos visuales y la pestaña Aplicaciones. Rooms y tours pasan a Agua, que sí está en la paleta.
- 2026-12-31 · Branding suma la pestaña Sub-marcas, con sus logos e íconos, y la descarga de Outfit y DM Sans.
- 2026-12-31 · Branding puede leer los logos de la carpeta oficial de Drive. Se enciende con sus dos datos en Settings → Llaves.
- 2026-12-31 · Logos oficiales desde el archivo original del diseñador: descargas en SVG, PNG y PDF de imprenta en Branding.
- 2026-12-31 · Agenda completa: tablas que se editan en la celda, duplicar, ordenar, eventos pasados plegados, pestaña de Talento con sus fechas, y resultados con lo programado y objetivos por tipo de evento. Los flyers quedan para después.
