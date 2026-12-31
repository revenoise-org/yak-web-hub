# Tablas y permisos de la base

**Estado: preparado y probado en esta computadora, y revisado por Mario el 2026-12-31 (cierra la 8A). Creado en Supabase el mismo día.**

Hoy el Hub revisa los permisos antes de mostrar o guardar algo. Con la base habrá un segundo candado: la propia base vuelve a revisarlos. Aunque alguien se salte las pantallas, solo recibe lo que su nivel permite.

Los niveles y las excepciones se siguen cambiando en Settings, y la base los obedece al momento.

## Quién ve y cambia cada cosa

"Según su nivel" significa ver, crear, cambiar y borrar por separado, como está en Settings → Niveles.

| Qué se guarda | Quién lo ve | Quién lo cambia |
|---|---|---|
| Personas, niveles, invitaciones | Super admin. Cada quien ve su propia ficha y su nivel | Solo Super admin |
| Apariencia, identidad y módulos del Hub | Todos la ven aplicada | Solo Super admin |
| Preferencias (idioma, tema, favoritos, tableros) | Cada quien las suyas | Cada quien las suyas |
| Contactos y talento | Según su nivel. Quien tiene "solo talento" no ve a los demás | Igual |
| **Teléfono de contactos** | Quien tenga el permiso de teléfono (todos o solo talento) | Igual, si además puede cambiar contactos |
| **Cuenta** y **CLABE** (dos tablas separadas, cifradas) | Quien tenga ese permiso; hoy, Super admin y Admin Yak | Igual, si además puede cambiar contactos |
| Semana y fichas | Según su nivel. Quien tiene "solo noche" ve solo eventos nocturnos | Igual. Publicar la semana exige poder con toda |
| Actividades, eventos, promos del bar | Según su nivel | Según su nivel |
| Resultados, objetivos, voluntarios | Según su nivel | Según su nivel |
| **Ingresos** de la agenda y sus objetivos | Quien además tenga el permiso de ingresos | Igual |
| Listas desplegables | Todo el equipo activo. Géneros, temas y dresscodes: quien ve Eventos o Listas | Quien puede con su sección o con Listas |
| Promociones, links, logos | Según su nivel | Según su nivel |
| Páginas de la web, fotos y videos | Editor web | Editor web |
| Reservaciones de mesa | Según su nivel | Según su nivel |
| **Teléfono y correo de quien reserva** | Quien tenga el permiso de teléfono completo | Nadie: llegan del formulario |
| Solicitudes y comentarios | Según su nivel | Cada quien crea con su nombre; el estado, según su nivel |
| Minutas | Solo sus asistentes, ni siquiera Super admin | Solo sus asistentes |
| Muro | Según su nivel | Cada quien publica con su nombre y borra lo suyo |
| Avisos | Cada quien los suyos | El sistema los crea; cada quien los marca como leídos |
| Reportes con IA | Solo quien los pidió | Solo quien los pidió |
| Monitoreo y registro de cambios | Según su nivel (hoy, Super admin) | Los escribe el sistema: nadie puede alterar el registro desde el Hub |
| **Llaves de conexiones** | Nadie desde la base, ni Super admin. El Hub enseña solo los últimos 4 caracteres | Quien tenga permiso de llaves, desde el Hub |

El público no entra a la base. La web recibe solo lo publicado, a través del servidor.

## Revisión de Mario (2026-12-31)

Todo se queda como está; no hay cambios en permisos ni en código.

| Tema | Decisión |
|---|---|
| Cuenta y CLABE | Ven y cambian: Super admin y Admin Yak |
| Teléfono de contactos | Super admin, Admin Yak y Staff ven todos; DJ Manager, solo talento |
| Ingresos | Super admin, Admin Yak y Activities Manager (solo los de la agenda) |
| Minutas | Solo sus asistentes, ni siquiera Super admin |
| Reservaciones de mesa, Staff | Ver y editar; no crea ni borra |
| Voluntario | Home, branding, links, semana, actividades, promos y muro |
| Dos ajustes (huéspedes e ingreso vacío) | Aprobados |

## Reglas que la base hace cumplir sola

- Siempre queda un Super admin activo, y Settings no se puede dar por excepción.
- Cuenta y CLABE sin cifrar se rechazan, incluso si las manda el servidor.
- Solo hay una semana activa.
- Quien deja de estar activo pierde el acceso al momento.
- Si dos personas guardan a la vez, se conservan los dos cambios. Si tocaron lo mismo, el segundo se aplica sobre lo más reciente.
- Un cambio con varias partes se guarda completo o no se guarda.

## Dos ajustes hechos al preparar esto

- **Reservaciones de mesa:** el permiso de teléfono "solo talento" ya no enseña los datos de los huéspedes. Ningún nivel inicial estaba en ese caso; solo podía pasar con una excepción.
- **Resultados:** si los captura alguien que no ve ingresos, el ingreso queda vacío en lugar de guardarse como $0.

## Dónde está

- `supabase/schemas/`: tablas, permisos, guardado y reglas, en ese orden.
- `lib/data/tables.ts`: qué dato va en qué tabla. `lib/data/db-store.ts`: guardado por renglón.
- `npm run test:db`: corre las pruebas de datos contra una base de prueba en esta computadora, sin internet, y además intenta saltarse los permisos.
