# Plan de la fase 8 · Base de datos y acceso real

**Estado al 2026-12-31: 8A cerrada. 8B aprobada y en curso: el código de la conexión, el almacén y la entrada por invitación (adelanto de la 8C) está listo y probado en esta computadora. Las tablas, reglas, almacén y contenido inicial ya están en Supabase (`yak-web-hub`), idénticos a los probados aquí. Invitados como Super admin hasta el 2027-01-07: tellez@ y adrian@. Web (yak-web-hub.vercel.app) y Hub (yak-hub.vercel.app) publicados con la base conectada. Falta que entren y comprobar que un cambio del Hub se ve en la web. El formulario de mesas no guarda en internet hasta cerrar la 8C y tener respaldos.** Cada etapa espera el "sí" de Mario, y antes de crear una cuenta, proyecto o cobro se pide aparte.

## Qué se logra

- El Hub abre en internet y solo entra quien fue invitado.
- Lo que se cambia en el Hub se ve en la web publicada.
- Las solicitudes de mesa se guardan y avisan por correo.
- Banco y CLABE quedan cifrados, y quien no tiene permiso no puede verlos ni pidiéndolos directo a la base.

La fase 7 (Cloudbeds, Metricool, GA4) no es requisito. Mientras tanto, esas pantallas siguen marcadas como datos de ejemplo.

## Etapas

### 8A · Preparar aquí, sin crear nada
- Diseño de las tablas a partir de los grupos de datos que ya existen, y las reglas de permiso de cada una.
- El teléfono pasa a su propia tabla, como ya están banco y resultados: la base da permiso por renglón, no por campo.
- Guardar por renglón. Hoy cada cambio reescribe la lista completa; con varias personas a la vez se perderían cambios.
- Los archivos locales se conservan para trabajar y probar sin internet.
- **Lista cuando:** pasan todas las pruebas actuales y Mario revisa la lista de tablas y permisos.

### 8B · Base de datos
- Crear el proyecto de Supabase en la cuenta de accounts@, con las tablas, las reglas y el almacén de fotos.
- El Hub consulta con la sesión de cada persona, para que la base revise el permiso además del servidor.
- Las fotos y los videos suben directo al almacén: Vercel no acepta más de 4.5 MB por envío y hoy se permiten 45 MB.
- Pasar solo el contenido de la web, los catálogos y los niveles. Las personas, los contactos y los resultados inventados no se pasan.
- El botón "restaurar ejemplos" se quita de la versión publicada.
- **Lista cuando:** un cambio hecho en el Hub local aparece en la web de prueba.

### 8C · Acceso real
- Entrar con cualquier correo que tenga invitación, no solo los de Revenoise: con Google o con un enlace por correo. Sin contraseñas que guardar o recuperar.
- Solo por invitación, que vence a los 7 días y sirve una vez. Quien no fue invitado ve la pantalla de espera.
- Quitar el acceso a alguien lo saca también de las sesiones abiertas.
- Se elimina el selector de personas de prueba.
- Prueba de cada nivel contra la base: sección, acción, alcance y campo sensible.
- **Lista cuando:** alguien sin permiso no puede ver la CLABE por ningún camino, y Mario lo aprueba.

### 8D · Hub en internet y correos
- Dar al Hub su propia dirección de prueba, separada de la web.
- Correos de invitación, mesas y avisos con Resend.
- Formulario de mesa guardando de verdad, con protección contra envíos automáticos.
- Monitoreo revisando aunque nadie tenga el Hub abierto.
- **Lista cuando:** Mario recibe una invitación, entra desde su celular y le llega una mesa de prueba.

### 8E · Google Calendar en las minutas
- Cada persona conecta su calendario desde sus ajustes.
- Va aparte porque Google puede pedir una revisión de la app antes de abrirla a todos, y no debe frenar lo demás.

### 8F · Lanzamiento
- Planes de pago, respaldos probados (incluye restaurar uno), dominio, redirecciones del sitio actual y permiso a Google para mostrar la web.
- Faltan antes: precios, servicios de la casa, punto exacto del mapa, fotos y aviso de privacidad confirmados.

## Costo mensual (precios públicos revisados el 2026-12-30, en dólares)

| Servicio | Mientras se construye | Con datos reales | Por qué cambia |
|---|---|---|---|
| Supabase | $0 | desde $25 | El gratis se pausa tras una semana sin uso y no hace respaldos automáticos |
| Vercel | $0 | desde $20 | El gratis es solo para uso no comercial |
| Resend | $0 | $0 | Incluye 3,000 correos al mes, máximo 100 al día |
| **Total** | **$0** | **desde $45** | Puede subir por uso o por personas extra en Vercel |

El respaldo diario de Supabase no incluye las fotos ni los videos: se respaldan aparte.

**Decisión del 2026-12-31:** se sigue en los planes gratis. Vercel y Supabase son los de la cuenta accounts@ de Revenoise.

**Regla:** ningún teléfono, cuenta o CLABE real entra antes de cerrar la 8C y tener respaldos.

## Decisiones de Mario

1. **Repositorio.** Las instrucciones pedían uno privado y hoy es público. Propuesta: hacerlo privado antes de la 8B. Con el plan gratis de Vercel, un repositorio privado de una organización puede dejar de publicarse solo; se revisa antes de cambiarlo.
2. **Proyecto de Supabase.** El 2026-12-30 ya existía uno vacío, `yak-web-hub`, en la organización GMI y en el oeste de Estados Unidos (us-west-2). **Confirmado por Mario el 2026-12-31:** GMI es la organización, y se usa ese proyecto. La región no se cambia después.
3. **Primeras personas.** Quiénes entran primero y con qué nivel.
4. **Dominio.** Quién administra yakbacalar.com. Se necesita para que los correos salgan a nombre de Yak.

## Qué hace Mario y qué hace Claude

| Mario | Claude |
|---|---|
| Conectar la cuenta accounts@ de Supabase (hecho: conexión `supabase-yak`) | Tablas, reglas, pantallas y pruebas |
| Aprobar cada creación y cada cobro | Crear lo aprobado |
| Pegar las llaves en la pantalla de Vercel, nunca en el chat | Decir qué pantalla y qué campo |
| Guardar copia de la clave de cifrado en su gestor de contraseñas: si se pierde, las CLABE y las llaves guardadas no se recuperan | Comprobar que cifra y descifra |
| Crear el acceso de Google con la guía paso a paso | Conectarlo y probarlo |

## Riesgos

| Riesgo | Qué se hace |
|---|---|
| Una regla mal puesta deja ver de más | Pruebas por nivel directo contra la base, no solo en pantalla |
| Todo cambio en la rama principal se publica solo | Trabajar en una rama aparte y unir solo con el "sí" de Mario |
| Se pierden datos al pasar a la base | `data/local` no se toca y queda como respaldo |
