# Yak Web + Yak Hub · Instrucciones para Claude Code

> Versión 3 · 2026-12-29. Dueño: Mario (Revenoise).

> **Actualización 2026-12-31:** el proyecto ya está en GitHub, Vercel y Supabase. Las secciones "Cambio vigente" y "Cuando yo apruebe subir" y todo lo que diga "solo local" quedan como historia. Para subir, publicar y usar datos mandan las reglas de `CLAUDE.md`.

## Cambio vigente hasta el 2026-12-31 (historia)

**Primero todo es local. Solo se sube cuando yo lo apruebe.** Claude Code corre en mi computadora, en esta carpeta.

- **Sin GitHub, Vercel ni Supabase** hasta que yo diga que apruebo y quiero subir. Ni repos, ni push, ni proyectos, ni despliegues.
- Mi computadora ya tiene Git y Node.js. No me pidas instalar programas (tampoco Docker ni WSL). Las librerías del proyecto instálalas tú dentro de la carpeta.
- Arranca tú la app y dime qué dirección abrir en el navegador.
- No usar base de datos en las fases 1 a 7: datos de ejemplo en archivos locales, detrás de una capa de datos única, para cambiarla por Supabase sin rehacer pantallas.
- Login simulado con selector de nivel de usuario. Invitaciones y correos: solo las pantallas.
- Lo que edite en Web configuration, agenda y demás se guarda en archivos locales.
- Define desde el inicio los tipos y el modelo de datos, pensando en permisos por sección, acción y campo.
- Datos inventados siempre: nada de cuentas, CLABE, teléfonos ni contactos reales.
- El login real, las invitaciones, RLS, el cifrado y los correos se hacen y se prueban en la fase 8. Hasta entonces la app no es segura y no se publica.

## Cuando yo apruebe subir (no antes)

Con mis conectores (GitHub, Vercel, Supabase), y antes de crear cada cosa dime qué vas a crear y espera mi "sí":

1. Repo privado `tellez-revenoise/yak` y subir el código. Se puede transferir después a `revenoise-org`.
2. Proyecto de Supabase en la cuenta de accounts@revenoise.com (tellez@ y adrian@ como developers). Si el conector no ve esa cuenta, pídeme reconectarlo.
3. Proyecto en Vercel conectado al repo. El plan gratis es solo para uso no comercial: antes de publicar para Yak hay que pasar a Pro.
4. Dominios al final.

Si un conector no permite algún paso, dime qué clic hacer en el navegador.

## 0. Cómo trabajar

1. Lee completo este archivo y `AGENDA_YAK.md` (está en la misma carpeta) antes de escribir código.
2. **Dónde vive:** esta carpeta `yak` es el proyecto. Guarda el historial con Git local, sin remoto. Si npm falla por el `&` de la ruta, avísame antes de buscar rodeos.
   - La copia del Revenoise Hub está en `../referencia/revenoise-connect-hub`. Es **solo lectura**.
3. **Guidelines de Revenoise (`revenoise-guidelines`): los vemos después.** No frenes por eso. Guíate por los documentos del Hub en `referencia` y no inventes reglas. Cuando los tenga, compara el proyecto contra ellos. La marca es la de Yak, no la de Revenoise.
4. Del Hub lee `CLAUDE.md`, `AGENTS.md` y `docs/catalogo.md`. Reutiliza antes de construir. Usa Next.js 16: consulta `node_modules/next/dist/docs/` antes de escribir.
5. No copies del Hub ningún `.env`, dato, correo ni marca de Revenoise. No modifiques el repo del Hub.
6. Antes de programar, entrega `docs/especificacion.md` y un plan por fases, y **espera mi "sí"**.
7. Trabaja por fases. Al final de cada una dime qué dirección abrir y qué probar (celular y computadora) y guarda el avance con un commit local. No empieces la siguiente sin mi "sí".
8. Mantén `CLAUDE.md` y `docs/catalogo.md` al día en el mismo commit.
9. Nunca me pidas llaves ni contraseñas en el chat: dime en qué archivo o pantalla pegarlas. Las llaves de la fase 7 van en `.env.local`, nunca en el repo.
10. Explícame los pasos sin tecnicismos.

## 1. Proyecto

The Yak Lake House es un hostal social en la laguna de Bacalar. Un solo repo y **una sola app Next.js** con dos superficies, separadas por dominio:

| Superficie | Producción | Local |
|---|---|---|
| Web pública | yakbacalar.com | http://localhost:3000 |
| Hub | hub.yakbacalar.com | http://hub.localhost:3000 |

Stack: Next.js (App Router), React, Tailwind, shadcn, Supabase, Vercel.

**Por ahora todo es local**: sin base de datos, sin publicar nada ni tocar DNS. El sitio actual y `rsv.yakbacalar.com` siguen funcionando.

## 2. Marca

- Fuente oficial: textos y reglas en `lib/hub/brandbook.ts` (se ven en Branding del Hub y en `/brandbook`); logos, sub-marcas y tipografías en la carpeta `YAK_Identidad` de Drive. El original de Netlify queda como referencia hasta apagarlo.
- Títulos: Outfit. Texto: DM Sans.
- Colores: Laguna (principal), Noche (texto y fondos oscuros; no usar negro), Espuma (neutro), Agua (fondo claro), Arena y Atardecer (acentos).
- Saca los HEX del código del brandbook. Si no están, pídemelos; no los inventes.
- Voz: cercana, informal, respetuosa. "Where stories begin."
- Logos, fotos y video: usa marcadores genéricos, todos reemplazables desde Web configuration.

## 3. Usuarios y permisos

- Entrada solo por invitación; la invitación llega por correo. Sirve cualquier dominio. Entrar con Google y, para correos sin cuenta de Google, enlace por correo.
- Super admin: Revenoise. Los demás son principalmente empleados de Yak.
- Niveles iniciales, todos editables: Super admin, Admin Yak, Staff, Activities Manager, DJ Manager, Voluntario, Solo lectura.
- Los permisos se configuran en Settings por **sección, acción (ver, crear, editar, borrar) y campo sensible** (ingresos, teléfono, cuenta, CLABE).
- Además de ocultar en pantalla, los permisos se aplican en la base (RLS) y en el servidor. El Hub de Revenoise solo controla por página: hay que ampliarlo.
- Permisos individuales por usuario encima del nivel.
- Editar la web y las llaves de API: por defecto solo super admin.

## 4. Hub

Idiomas: español e inglés. Diseño basado en el Revenoise Hub, con marca Yak. **Wall** a la derecha, compartido entre Yak y Revenoise. Avisos en campana y por correo.

Regla general: las secciones que dependen de una API que aún no tenemos quedan **construidas, con datos de ejemplo claramente marcados** y un adaptador por proveedor, para conectar la API después sin rehacer pantallas.

### 4.1 Home (botón propio)
Llegadas y salidas de hoy, ocupación, ingresos del mes, próximos eventos de la agenda y accesos a todas las secciones. Cada bloque respeta permisos.

### 4.2 Documentación
- **Branding:** brandbook y descarga de logos.
- **Links:** enlaces útiles.
- **Contactos (POC):** categorías proveedores, equipo, talento y otras que se puedan crear. Nombre, apellido, teléfono, correo, banco, CLABE y notas. Banco y CLABE van cifrados, en tabla aparte, con permiso propio; no salen en listados ni exportaciones sin permiso. No guardar números de tarjeta.
- **Minutas:** reutiliza Meetings del Revenoise Hub. Cada usuario conecta su Google Calendar desde sus ajustes; cada reunión tiene su minuta.

### 4.3 Métricas
- **Web:** GA4 (aún no existe; Search Console sí). Incluir embudo de reserva.
- **Social Media Ads** y **Social Media orgánico:** API de Metricool. La cuenta de Revenoise tiene varias marcas: el servidor **filtra siempre por la marca de Yak**, y ningún usuario puede pedir otra ni ver el token.
- **Operación:** API de Cloudbeds (reservas, ingresos, ocupación).

### 4.4 Agenda
`AGENDA_YAK.md` es la especificación funcional. Se reconstruye dentro del Hub. Cambios sobre ese documento:
- Supabase en lugar de Firebase. La marca es Yak, no la paleta ni las fuentes de Revenoise. Interfaz en español e inglés.
- "Master" es Super admin; sus roles pasan a ser los niveles de la sección 3. Las invitaciones se mandan por correo.
- **Talento** y contactos son la misma base (categoría talento), con proveedores.
- **Versión pública** en la web: agenda de la semana activa, sin costos internos, notas ni datos personales. Precios y estatus se pueden mostrar u ocultar.
- **Después:** plantillas y flyers (Daily y Promo Flyers).

### 4.5 Operación (Cloudbeds, solo lectura)
Promociones, información de cuartos y calendario de disponibilidad.

### 4.6 Web configuration
- **Submit request:** cualquiera con permiso pide cambios, con adjuntos.
- **Request status:** Nuevo, En revisión, En progreso, Listo, Rechazado, con comentarios y avisos. Contador de solicitudes por mes y total, **sin límite**.
- **Editor de la web:** bloques fijos configurables (texto, fotos, video, enlaces, orden, visibilidad), con borrador, vista previa, publicar y volver a una versión anterior.

### 4.7 Settings (super admin)
- Usuarios, niveles y permisos.
- Llaves de Metricool, Cloudbeds y demás: editables, cifradas y nunca devueltas completas al navegador.
- **Mi llave de Claude:** cada super admin conecta la suya (Claude Console). Sus traducciones usan solo su llave.
- Monitoreo: estado de cada integración, última llamada, errores, latencia y caídas, con aviso por correo.

## 5. Web

**Mobile first y 100% responsiva.** Referencias: mayanmonkey.com (hostal social) y thehoxton.com (reserva directa). Tomar la estructura, no copiar diseño ni textos.

### 5.1 Idiomas
- Inglés (base), español, francés, alemán, neerlandés, portugués e italiano.
- En la primera visita a la raíz, usar el idioma del dispositivo si es uno de esos; si no, inglés. Selector visible siempre; recordar la elección.
- Una URL por idioma, con `hreflang` y canonical. No redirigir a los buscadores ni a quien entra a una URL con idioma.
- Al cambiar un texto se actualizan los 7 idiomas:
  - Desde Claude Code: tú actualizas los 7 archivos en el mismo cambio, sin API. Ponlo como regla en `CLAUDE.md`.
  - Desde Web configuration: API de Claude con la llave del super admin que edita; se revisa antes de publicar.
  - Sin llave (o usuario con permiso que no es super admin): se guarda como borrador "traducción pendiente" para que un super admin la complete.

### 5.2 Landing, en este orden (todo editable)
1. Hero con foto y video y barra de reserva. Al bajar, la barra se queda fija arriba.
2. Banner de reserva directa con mejor precio.
3. Actividades: Karaoke, clases de baile, Social dinners, Yoga, Pilates, Talent Night, Mixology Class y Party Night. Días y horarios salen de la agenda.
4. Tours, basados en adventurelab.mx. El botón lleva al WhatsApp de recepción: https://rsv.yakbacalar.com/hello
5. Habitaciones.
6. Acceso a la laguna.
7. Ubicación con mapa que abre la dirección.
8. Reseñas, capturadas a mano con su fuente.
9. FAQ.

### 5.3 Páginas
- Inicio, Actividades, Habitaciones, Experiencias, **Galería**, Aviso de privacidad y cookies.
- **Restaurante:** menú, imágenes, horarios y formulario de reservación de mesa. Todo editable. La solicitud se guarda en el Hub y avisa por correo.
- **Grupos:** botón de contacto con enlace editable.
- **Contacto.**
- Sin botón flotante de WhatsApp.

Dirección: Boulevard Costero de Bacalar, Manzana 2, entre Calle 24 y 26, Centro, 77930 Bacalar, Q.R.

Contenido inicial: toma habitaciones, textos y horarios de yakbacalar.com y márcalo como "por confirmar". Lo que difiera de este archivo, gana este archivo.

### 5.4 Reservas
- Yak **ya tiene Cloudbeds Premium Embeds** y puede crear llaves de API (confirmado el 2026-12-29).
- Usar **Booking Engine Immersive Experience 2.0** dentro de la web: web component, nunca dentro de un iframe. La barra de reserva usa el selector de fechas de la misma suite.
- Seguir la guía de instalación vigente en Cloudbeds > Booking Engine > Embeds y en https://myfrontdesk.cloudbeds.com/hc/en-us/articles/32048321731739
- Se necesita el código de propiedad (`wIqNKR`, confirmar en Cloudbeds) y autorizar cada dominio en "Whitelisted domains" (producción y pruebas). Verifica si permite localhost; si no, dime cómo probarlo.
- **Pagos (decidido, no cambiar):** no se cobra en línea. El huésped reserva y paga al llegar, y los datos de su tarjeta quedan guardados en Cloudbeds como garantía. Los captura solo el motor de Cloudbeds: la web y el Hub nunca los piden, ven ni guardan. Los textos de la web dicen "pagas al llegar". Antes de publicar, prueba que el embed pida y guarde la tarjeta sin pasarela; si no lo hace, avísame.
- **Script propio:** en Booking Engine > Customize > JavaScript hay un desplegable obligatorio "How did you hear about us?" que llena el campo `cf_Hear` (Instagram, Facebook, Tiktok, Google, Recommendation, Online Travel Agency, Traditional Travel Agency, Trip Advisor, AI; etiquetas en inglés y español). Ese código **no se aplica solo** al embed: pídeme que lo pegue, agrégalo a la web y prueba que el dato llegue a la reserva. Puede requerir ajustes si el embed no expone el campo al documento.
- Respaldo si el embed no carga: llevar a https://hotels.cloudbeds.com/es/reservation/wIqNKR.
- `rsv.yakbacalar.com` sigue funcionando.

### 5.5 API de Cloudbeds
- La llave se crea en Cloudbeds > Account > Apps & Marketplace > API Credentials.
- Solo permisos de **lectura** y solo los que usen las pantallas (reservas, habitaciones, tarifas y los que pida la documentación para ingresos).
- Va en `.env.local` en desarrollo y cifrada en Settings en producción. Nunca en el navegador, en el repo ni en el chat.
- Consultar desde el servidor, con caché y respetando el límite de peticiones.

### 5.6 SEO y medición
- Público: viajeros mexicanos y extranjeros que buscan hospedaje en Bacalar.
- HTML desde el servidor, metadatos por página e idioma, sitemap, robots, Open Graph y datos estructurados (Hostel, habitaciones, eventos, FAQ).
- Meta en celular: LCP < 2.5 s, INP < 200 ms, CLS < 0.1. Imágenes y video optimizados.
- GA4 y píxel de Meta con consentimiento; eventos de búsqueda, inicio de reserva y compra.
- En local y en pruebas, bloquear indexación.
- Antes del lanzamiento: inventario de URLs actuales y redirecciones 301.

## 6. Datos y costos
- Fotos y video en Storage, no en la base.
- La web pública usa contenido publicado y en caché.
- Las APIs externas se consultan desde el servidor, con caché y respetando sus límites.
- Zona horaria: America/Cancun. Moneda: MXN.

## 7. Fases

| Fase | Incluye | Queda cuando |
|---|---|---|
| 1. Base | Proyecto, dos dominios locales, marca, menú, login y permisos simulados | Cambio de nivel y veo distinto |
| 2. Web | Landing, páginas, 7 idiomas, SEO, barra de reserva | Se ve bien a 375, 768 y 1280 px |
| 3. Editor | Web configuration y requests | Cambio un texto y una foto y lo veo en la web |
| 4. Agenda | Agenda interna y pública | Planeo una semana y aparece en la web |
| 5. Documentación y Wall | Branding, links, contactos, minutas, wall | Navego cada pantalla con datos de ejemplo |
| 6. Métricas y operación | Pantallas, Settings y monitoreo | Cada sección muestra su estado de conexión |
| 7. Integraciones | Cloudbeds, Metricool, GA4 | Datos reales de Yak |
| 8. Supabase y publicación | Base, login, invitaciones, permisos reales, correos, Vercel Pro, dominios, 301 | Un usuario sin permiso no ve la CLABE, y lo apruebo |

## 8. Fuera de la primera versión
Plantillas y flyers, módulo de reseñas (ya solicitado aparte), escritura hacia Cloudbeds, conexión MCP.

## 9. Pendientes (no frenan las fases 1 a 6)
- Cloudbeds: crear la llave de API, autorizar dominios y probar que el embed guarde la tarjeta. (Premium Embeds: confirmado.)
- Propiedad de GA4.
- Token de Metricool e identificador de la marca Yak.
- HEX, logos, fotos, video, menú del restaurante, horarios y precios de tours.
