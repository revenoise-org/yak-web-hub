# Agenda Yak — Documento funcional para reconstruir el proyecto

> Documento de producto (no técnico) de **agenda-yak.web.app**, la app de agenda de actividades y eventos de The Yak Lake House (Bacalar). Pensado como punto de partida para rehacer el proyecto en Claude Code bajo los estándares de Revenoise.
>
> **Nota de fuentes.** Esto sale de leer el `agenda.html` que me pasaste. Ese archivo es una versión anterior a la última que desplegaste: no trae el talento por ficha, la pestaña Talento del Dashboard, el borrado de registros de voluntarios ni el caché semanal del embed. Esas piezas las describo según lo que construimos en las sesiones anteriores y van marcadas con 🆕. Vale la pena revisarlas contra la versión desplegada antes de dar por cerrado el documento.

---

## 1. Qué es y para qué sirve

Agenda Yak es la herramienta interna con la que el equipo del hostal planea **qué actividades y qué eventos nocturnos hay cada día de la semana**, y con eso resuelve cuatro cosas:

1. **Planear la semana.** Un tablero de 7 días (lunes a domingo) donde se acomodan actividades (yoga, tours, etc.) y eventos nocturnos (fiestas con DJ).
2. **Publicar hacia afuera.** Los huéspedes y visitantes ven la agenda de la semana activa y las promos del bar dentro del sitio web del hostal, mediante un "embed" (una ventana incrustada).
3. **Producir contenido.** Genera flyers verticales (formato historia 9:16) del día y de cada promo, listos para descargar y publicar.
4. **Medir.** Registra cuánta gente asistió y cuánto se vendió en cada actividad, lo compara contra objetivos semanales y lo muestra en un Dashboard.

Es **white label**: la propiedad, el logo, el nombre de la app, las direcciones y los links son configurables. Hoy el único cliente es The Yak Lake House, pero la idea es poder darle esta misma agenda a otro hostal o hotel cambiando solo la configuración.

### Quién la usa

| Rol | Quién es en la práctica | En una frase |
|---|---|---|
| **Master** | Adrian / Revenoise | Ve y hace todo, incluida la configuración y los usuarios. |
| **Editor** | Gerencia / marketing de confianza | Todo salvo Settings y Users. |
| **Activities Manager** | Responsable de actividades | Todo salvo Settings, Users y Flyers. |
| **DJ Manager (Talent Manager)** | Quien contrata DJs y arma noches | Agenda, eventos, talentos, géneros, temáticas, dresscodes. No ve Activities, Promos ni Dashboard. |
| **Activities Volunteer** | Voluntarios del hostal | Agenda, Promo Board y el catálogo de actividades. |
| **Reader** | Solo consulta | Ve casi todo pero no edita nada. No ve el Dashboard. |

Los permisos por página son un **default**, y el master puede cambiarlos desde Settings (ver sección 14).

---

## 2. Mapa de la app

**Barra lateral izquierda**, agrupada así:

- **Principal:** Weekly Agenda · Promo Board · Daily Flyers · Promo Flyers
- **Databases (catálogos):** Activities · Events · Genres · Event Types · Talents · Themes · Dresscodes · Bar Promos
- **Analytics:** Dashboard
- **System:** Settings · Users

En la parte baja de la barra: el usuario conectado (nombre y rol), botón de modo claro/oscuro, botón de cerrar sesión, dos botones de **vista previa del embed** (agenda y promos), el logo "Powered by" del desarrollador (Revenoise), el número de versión y el botón **🚀 Actualizar** (solo master).

Cada usuario solo ve en el menú las páginas a las que su rol le da acceso. Si una sección de flyers está apagada en Settings, desaparece para todos menos el master (ver sección 14).

---

## 3. Entrada a la app: login, invitaciones y acceso

- **Pantalla de login:** correo y contraseña, ojo para ver la contraseña y "Forgot password?" (manda correo de recuperación). Muestra el nombre y logo de la propiedad antes de iniciar sesión.
- **No hay registro abierto.** Nadie se puede dar de alta solo. El master genera una **invitación** (sección 15) y la persona se registra con ese enlace: pone su nombre, su contraseña, y el correo ya viene fijo.
- **Pantalla de espera:** si alguien entra con un correo que no fue invitado, ve "Your access request is pending. A master user must invite you".
- **Cambios de rol en vivo:** si el master cambia el rol de alguien mientras está conectado, la app lo detecta y le ajusta el menú.

---

## 4. Weekly Agenda (la pantalla principal)

### Qué se ve
Una cuadrícula con **siete columnas, una por día**. Cada columna tiene un encabezado con el día (LUN, MAR…) y el número de fecha (el día de hoy se resalta), y debajo dos zonas:

- **Zona de actividades** (parte de arriba): tarjetas de actividades del día.
- **Zona de night events** (parte de abajo): tarjetas de eventos nocturnos.

Arriba de la cuadrícula hay la barra de semana: flechas **← →** para moverse, la etiqueta "Week of …", la insignia **★ ACTIVE** si esa es la semana publicada, y el botón "Select Week".

### Tarjeta de actividad
Muestra nombre, estado (Approved / Scheduled / Pending / Cancelled), horario, descripción corta y precios ("Guests: $X / Externals: $Y", o "Free"). El color de la tarjeta cambia según el estado.

### Reglas
- **Máximo 5 actividades por día** y **máximo 3 night events por día.** Al llegar al tope desaparece el botón de agregar.
- **Arrastrar y soltar:** se pueden intercambiar de lugar dos actividades **dentro del mismo día** (no entre días).
- Click en una tarjeta abre la ficha para editarla (si el rol tiene permiso de edición de agenda).
- El master puede ajustar el ancho de las columnas arrastrando el borde, y hay un botón "↔ Reset Cols" para regresar al ancho original.
- Los roles Reader no pueden editar: ven todo pero las tarjetas no abren.

### La ficha (modal "Add Activity Slot")
Una misma ventana sirve para actividades y para night events (el primer campo es el tipo):

| Campo | Para qué |
|---|---|
| Slot Type | Activity o Night Event |
| Activity / Event | Se elige del catálogo. Al elegir, se rellenan solos horario y precios por default |
| Start / End Time | Horario en intervalos de media hora |
| Guest Price / External Price | Precio para huéspedes y para externos, en MXN. 0 = gratis |
| PAX Huéspedes (Int) / PAX Externos (Ext) | **Cuánta gente asistió realmente** (se llena después) |
| Revenue real | **Cuánto se vendió realmente** (se llena después) |
| Status | Approved, Scheduled, Pending, Cancelled |
| Link de foto/evidencia | Link a la foto que comprueba que la actividad ocurrió |
| Notes (internal) | Notas internas |
| 🆕 Talento | Quién dio la actividad (se elige de Talents). Ver sección 12 |

Botones: Delete Slot, Cancel, Save Slot. Los datos de asistencia, venta y foto son los que alimentan el Dashboard.

### Acciones de la semana (barra superior)
- **★ Set as Active:** declara esta semana como la que se publica en el embed. Solo hay una activa a la vez. (Master, Editor, Activities Manager.)
- **⧉ Duplicate Week:** copia toda la semana actual hacia otra semana destino. **Al copiar se borran los datos de resultados** (PAX, revenue, link de evidencia) porque lo que se copia es el plan, no lo que pasó. (Master, Editor, Activities Manager.)
- **📋 All Weeks:** lista de todas las semanas existentes y botón para crear una nueva. (Solo master.)

---

## 5. Promo Board

Tablero visual de las **promos del bar/restaurante que están activas**: tarjetas con nombre, descripción, precio en MXN, días de la semana, horario y vigencia. Solo se muestran las promos marcadas como activas.

Tiene un botón **"Copy Embed Code"** que copia el código para incrustar este tablero en el sitio web.

---

## 6. Daily Flyers (flyers por día)

Genera el **flyer del día en formato vertical 9:16 (1080×1920)** para publicar en historias.

### Cómo funciona
1. Se elige la semana (por defecto la activa) y aparecen los **7 días**.
2. Cada día tiene una **imagen de fondo propia** que se sube una vez (siempre el mismo fondo para, por ejemplo, todos los miércoles). Formato recomendado 9:16, JPG o PNG.
3. Click en un día abre la **vista previa**, con navegación Prev/Next entre días y botones **Download** (el día) y **All 7 days**.

### Qué lleva el flyer
- **Título:** el nombre del día en español, grande (por defecto tipografía Ruby, en mayúsculas).
- **Subtítulo:** la fecha del día.
- **Lista de fichas** del día, ordenadas por hora: primero las actividades y night events juntas. **Las canceladas no aparecen.** Cada ficha lleva horario, nombre y, si es night event, la línea de temática · DJ · warm up. Si hay espacio, también la descripción.
- **Pie:** logo de la propiedad (o su nombre si no hay logo), dirección y "Details: [link de la agenda online]".
- Encima del fondo va una capa oscura (overlay) para que el texto se lea.

### Regla de oro de diseño
El flyer debe **adaptarse al número de fichas** (de 1 a 8) sin que el texto se trunque, se encime o se amontone, tanto en la vista previa como en el archivo descargado.

### Panel "🎨 Personalización del flyer" (solo master)
Se aplica a toda la app y se guarda solo. Por cada parte (Título, Subtítulo, Fichas, Descripción, Footer) se puede elegir: **fuente, negrita, cursiva, color, mayúsculas/minúsculas, sombra**; en las fichas y el footer además el **color y opacidad del fondo**; y el **overlay** (qué tan oscuro es el fondo).

Fuentes disponibles: Ruby, Glacial Indifference, Raleway, Galano Grotesque, Open Sans, Funnel Display, DM Sans (algunas no tienen negrita o cursiva real y la app lo respeta).

---

## 7. Promo Flyers

Igual que los Daily Flyers, pero **uno por cada promo activa**, también 9:16.

- Una imagen de fondo por promo.
- Lleva: nombre de la promo, precio (en color destacado, por defecto verde "Signature Spark"), descripción y metadatos (horario, días, vigencia) dentro de una tarjeta semitransparente, y el pie con "Details: [link de promos]".
- Botones: Download (una) y **All promos** (todas).
- Panel de personalización propio (solo master) con las mismas ideas: fuente, negrita, cursiva, color, mayúsculas, sombra y opacidad de la tarjeta.

---

## 8. Activities (catálogo)

Lista de todas las actividades que el hostal ofrece. Cada una tiene:

- Nombre comercial y descripción (visible para huéspedes)
- Horario por default (inicio y fin)
- Precio huésped y precio externo
- **Talento asignado por default** (quién la suele dar)
- **Color en Dashboard** (paleta de colores de la marca)
- Notas internas (solo admin: quién hace qué, decoración, montaje)

Tabla con búsqueda; click en una fila abre un panel lateral de detalle. Los botones de crear/editar/borrar solo aparecen para quien tiene permiso (master, editor, activities manager).

> Este catálogo es la base: cada ficha de la agenda apunta a una actividad de aquí, y de aquí salen los defaults de horario y precio.

---

## 9. Events (catálogo de eventos nocturnos)

Una tabla tipo hoja de cálculo, **editable directamente en las celdas**, con estas columnas:

Fecha · Día · Tipo de evento · Nombre y fecha · Género musical · DJ · País · Instagram · Link de media · Warm Up (DJ de calentamiento) · Hora inicio · Hora fin · Precio huésped · Precio externo · Temática · Dresscode · **¿Ya pasó?** · Acciones.

- La columna **"Passed?"** marca solo si la fecha del evento ya pasó (✓ Passed en rojo / Active en verde).
- El botón 📝 de cada fila abre un panel de **Event Details** con la descripción pública (para huéspedes) y las notas internas (solo admin).
- Hay una sección plegable de **eventos pasados** para que no estorben.
- Permiso de edición: master, editor, activities manager y DJ manager.

El evento es el "molde" del night event: cuando se agrega a la agenda como night event, hereda su DJ, temática, dresscode, horario y precios.

---

## 10. Catálogos de apoyo

Todos son listas sencillas con nombre y descripción, con botones de crear/editar/borrar según el rol:

| Catálogo | Para qué sirve | Notas |
|---|---|---|
| **Genres** | Géneros musicales (house, reggaetón…) | Nombre, descripción, notas internas |
| **Event Types** | Categorías de evento (Wednesday Night, Sunset Session, etc.) | Es el nombre que se muestra en la tarjeta del night event |
| **Talents** | Base de datos de DJs y artistas | Nombre artístico, nombre legal, país, WhatsApp, Instagram, link de mixes, historial ("¿ya tocó en The Yak?"), notas y **datos de pago internos** (banco, tarjeta, CLABE) |
| **Themes** | Temáticas de fiesta (Neon…) | Descripción pública + notas de decoración |
| **Dresscodes** | Códigos de vestimenta (Black & White…) | Descripción pública + notas |
| **Bar Promos** | Promos del bar | Nombre, descripción, precio, horario, días (L–D), términos y condiciones internos, vigencia, activa sí/no |

⚠️ **Los datos bancarios de los talentos son sensibles.** En la reconstrucción conviene que solo master (y quizá DJ manager) los vea, y que no se muestren en listados ni exportaciones.

---

## 11. Dashboard

Cuatro pestañas originales, más Talento (🆕). Visible para master, editor y activities manager por default.

### Selector de periodo (compartido)
Esta semana · Semana pasada · Este mes · Personalizado (rango libre; **solo master**). Se acordó dejar solo estas opciones para que los datos que se descargan sean pocos.

### 📈 Overview
- **Tarjetas de KPIs:** Revenue, PAX Total (con desglose huéspedes/externos), Top Actividad, Sesiones (cuántas actividades se registraron), Voluntarios (reales vs. mínimo) y 📸 Fotos registradas (qué porcentaje de las actividades tiene foto de evidencia).
- Cada KPI con objetivo muestra **un porcentaje con semáforo**: verde ≥100%, ámbar ≥70%, rojo por debajo.
- **Calendario de la semana:** los siete días con las actividades como chips de color.
- **Gráficas** (cada una con botón para cambiar entre Revenue y PAX): *Por actividad*, *Semana contra semana*, *Por día de la semana* (también separa huéspedes y externos) y *Top Activities*.

### 📋 Historial
Tabla de todas las actividades registradas: fecha, actividad, semana, revenue, PAX total/int/ext, notas y foto. Filtros por actividad, desde y hasta, con botón Reset.

### 🎯 Objetivos
Para planear cada semana: **objetivos globales** (revenue, PAX total, PAX huéspedes, PAX externos y voluntarios mínimos) y **objetivos por actividad** (incluye una sección 🌙 por tipo de night event). Botones: **Guardar**, **Copiar a semanas…** (aplica los mismos objetivos a un rango de semanas) y **Eliminar semana**. También "← Semana anterior" para traer los números de la semana pasada.

### 🙋 Voluntarios
Registro semanal de **cuántos voluntarios hubo realmente**. Tabla con semana, periodo, voluntarios reales, objetivo mínimo y estado (✓ cumplió / por debajo, con diferencia). 🆕 Cada fila se puede borrar. Este dato alimenta el KPI de voluntarios del Overview.

### 🆕 🎤 Talento
Cuántas veces y cuántos ingresos generó cada talento en el periodo, con su propio selector de periodo (arranca igual que el del dashboard general). Si el rango cubre varias semanas, aparece una columna "Semana".

### Botón "🔄 Actualizar" y aviso de datos viejos
Los datos del Dashboard **no se actualizan solos** (a propósito, para no gastar). Si alguien cambia algo, aparece un aviso "los datos pueden estar desactualizados" con botón "Actualizar ahora".

---

## 12. 🆕 Talento por ficha

Cada ficha de actividad o night event puede registrar **quién fue el talento** que la dio (por ejemplo, la instructora de yoga o el DJ de esa noche).

- Por default, la ficha toma el talento asignado a la actividad en el catálogo.
- Se puede cambiar o **quitar explícitamente** en una ficha concreta. Quitarlo es distinto de "no tocarlo": si se quitó a propósito, el Dashboard no debe volver a poner el default.
- Alimenta la pestaña **Talento** del Dashboard.

---

## 13. Embed público (lo que ve el huésped)

Es la agenda y el tablero de promos **incrustados en el sitio web del hostal**, sin login.

- **Embed de agenda:** muestra la semana activa con el mismo diseño de la agenda, pero de solo lectura y sin barra lateral. En celular muestra tres columnas a la vez con desplazamiento lateral.
- **Embed de promos:** el Promo Board.
- Configurable desde Settings: modo oscuro o claro, **mostrar u ocultar precios**, **mostrar u ocultar estatus** (Approved/Programmed), y **permitir o no que el huésped navegue a otras semanas**.
- Se ajusta solo a la altura de la página donde está incrustado.
- 🆕 **Cuidado de costos:** el embed no se actualiza en vivo. Guarda la última versión en el navegador del visitante y **solo se refresca los lunes después de las 7:00 (hora de Cancún)**, la primera vez que alguien entra, o cuando el master aprieta **"🔄 Forzar actualización del embed"** en Settings.
- Es el punto de más tráfico y el que más puede costar, por eso carga lo mínimo: solo la semana activa y los catálogos pequeños, nunca imágenes.

---

## 14. Settings (solo master)

| Bloque | Qué controla |
|---|---|
| **🏨 Property Config** | Nombre de la propiedad, dirección (sale en el pie del flyer), link de la agenda online, link de promos, nombre de la app en la barra lateral, logo de la propiedad |
| **🔢 App Version** | Versión cargada vs. publicada y botón **🚀 Publish Update** |
| **Developer Logo** | El logo "Powered by" (Revenoise) |
| **🖼️ Secciones de Flyers** | Dos interruptores: Daily Flyers y Promo Flyers. **Apagados por default.** Mientras estén apagados, no se descarga ninguna imagen (es la palanca principal de costo) |
| **🔐 Control de acceso por rol** | Tabla con una casilla por rol y por sección; "Guardar permisos" y "Restaurar defaults". Los cambios son inmediatos. Master siempre tiene todo |
| **🖥️ Embed Widget** | Dark mode, precios, estatus, navegación de semanas, y los códigos para copiar el embed de agenda y de promos |
| 🆕 **Forzar actualización del embed** | Obliga a todos los visitantes a refrescar el embed |

### Cómo se publica una actualización de la app
Después de subir una versión nueva, el master aprieta **🚀 Actualizar**. A todos los usuarios conectados les aparece un aviso y la app se recarga sola a los 10 segundos para que nadie se quede con una versión vieja.

---

## 15. Users (solo master)

- **Active Users:** nombre, correo, rol y estatus.
- **Pending Invites:** correo, rol, cuándo se envió y cuándo vence.
- **Send Invite:** se escribe el correo, se elige el rol y se genera un **enlace de invitación** que el master copia y manda por su cuenta (WhatsApp, correo). **La invitación vence a los 7 días** y solo sirve una vez.

---

## 16. Funciones generales que sí hay que conservar

- Modo claro y oscuro (se recuerda por usuario).
- Avisos tipo "toast" para confirmar o avisar errores.
- Confirmaciones antes de borrar.
- Paneles laterales de detalle en los catálogos.
- Columnas redimensionables en las tablas, con botón "Reset Cols".
- Todo en un solo idioma de interfaz (hoy mezcla inglés y español; al reconstruir conviene decidir uno).

---

## 17. Reglas de negocio que no se deben perder

1. Una semana empieza en **lunes**. Solo una semana está **activa** (es la que ve el público).
2. **Máx. 5 actividades y 3 night events por día.**
3. Duplicar una semana copia el plan, **no** los resultados (PAX, revenue, evidencia).
4. Las fichas **canceladas** no salen en el flyer.
5. El flyer siempre ordena por hora y debe caber sin truncar con hasta 8 fichas.
6. Los datos de resultados (PAX, revenue, foto) los captura el equipo **después** del evento.
7. Un talento quitado a propósito de una ficha no se vuelve a asignar solo.
8. Los paneles de personalización de flyers son **solo del master**.
9. Los flyers son opcionales y **vienen apagados**: encender o apagar es decisión del master.
10. Los datos bancarios de talentos son internos y sensibles.
11. La zona horaria de referencia es **Cancún**.

---

## 18. Lo que NO conviene repetir al rehacerlo

Cosas que existen hoy y que fueron parches o dolor, para no copiarlas:

- Que cada visita descargue "todo": la nueva versión debe cargar **solo lo que se ve**, y por semana.
- **Imágenes guardadas dentro de la base de datos** (los fondos de flyers y los logos). Deberían vivir en almacenamiento de archivos, con una versión miniatura y otra completa.
- **Escuchas en vivo en el público** (el embed). Debe ser una versión ya preparada y cacheada.
- Catálogos con **datos duplicados o heredados** (por ejemplo, un formato antiguo de night event de uno solo). Empezar limpio.
- La lista de fuentes con opciones repetidas en los menús de personalización.
- Todo en un solo archivo gigante: separar por secciones para poder cambiar una sin romper otra.
- Datos de pago de talentos visibles para más gente de la necesaria.

---

## 19. Estándares Revenoise a aplicar

Lo que tengo registrado de las guidelines de Revenoise (si tienes el documento completo, adjúntalo y lo cruzo con esto):

- **Tipografías:** Funnel Display y Zalando Sans para la interfaz (hoy la app usa DM Sans). Las fuentes de los *flyers* son aparte, vienen del brandbook de Yak (Ruby, Glacial Indifference, Raleway, Galano Grotesque).
- **Paleta Revenoise:** Midnight Lobby `#000F29`, Open Horizon `#26C8B9`, Check-In Pulse `#5463FF`, Signature Spark `#CCFF33`.
- **White label:** la app pertenece a Revenoise, se incluye en el acuerdo con YAK y puede contratarse por separado. El sitio web y el branding sí son de YAK.
- **Control de costos como criterio principal de diseño** (la factura de Firebase llegó a $1,135 USD en un mes por patrones de carga).
- **Cambios quirúrgicos:** avisar de problemas antes de programar; tocar solo lo pedido.
- **Español de México** en la interfaz y los textos.

### Decisiones abiertas para la reconstrucción
Estas las debes decidir tú, no las doy por hechas:

1. **Base de datos:** seguir en Firebase o pasar a Supabase (como ORS y SMM de Revenoise).
2. **¿Se integra con el Hub de Gestión Digital / SMM?** (la agenda es la fuente de lo que se publica en parrillas y flyers).
3. **¿Se conserva Dashboard dentro de la agenda** o pasa al Hub?
4. **Idioma único de interfaz.**
5. **¿Se mantienen los flyers dentro de la agenda** o los toma el Content Machine de Yak?
6. **Multi-cliente:** si va a servir a más hostales, definir desde el inicio cómo se separan los datos de cada uno.
