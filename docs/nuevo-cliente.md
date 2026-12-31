# Arrancar un Hub para otro cliente

> Decisión de Adrián, 2026-12-31. Cada cliente tiene **su propia copia**: código, base de datos y direcciones aparte. Así los datos de uno nunca se mezclan con los de otro.

## Qué se cambia

Todo lo propio del cliente está en `client/` y `public/`. El resto del código es igual para todos.

| Archivo | Qué trae |
|---|---|
| `client/index.ts` | Nombre, dirección, sitio, zona horaria, logos, letras, a quién le escribe la IA |
| `client/theme.css` · `client/theme.ts` | Colores de la web y del Hub, y fotos de portada |
| `client/content/` | Textos iniciales de la web en 7 idiomas, páginas, fotos y enlaces |
| `client/web-texts.ts` | Frases fijas de la web que hablan de la casa |
| `client/map.ts` | Mapa dibujado y puntos cercanos |
| `client/areas.tsx` | Dibujo y color de cada área |
| `client/brandbook.ts` · `client/brand-demos.tsx` | Brandbook y sus ejemplos |
| `public/brand/` · `public/photos/` | Logos y fotos |
| `app/fonts.ts` | Letras de la web, solo si no son Outfit y DM Sans |

`tests/client.test.ts` avisa si algo del cliente se escribe fuera de `client/`, o si falta un logo, una foto o una frase.

## Pasos

1. Copiar el código a un repositorio nuevo. Conviene que sea privado.
2. Cambiar los archivos de la tabla y correr `npm test`.
3. Generar el contenido inicial de la base: `npm run test:db -- -u` actualiza `supabase/initial.sql`.
4. Crear su proyecto en Supabase y aplicar `supabase/schemas/` y `supabase/initial.sql`.
5. Crear sus dos proyectos en Vercel (web y Hub) y poner ahí sus propias llaves. **Nunca se reutilizan las de otro cliente.**
6. Invitar a su primer Super admin.
7. Desde el Hub, sin código: Settings → Apariencia, Módulos, Niveles, Listas y Llaves.

Los pasos 4 y 5 pueden generar un cobro: se confirman antes.

## Lo que todavía no es general

- La web está pensada para hospedaje: habitaciones, actividades, restaurante y tours. Otro giro necesita bloques nuevos.
- Los colores se llaman `noche`, `laguna`, `arena`… en toda la web. Se cambian los valores, no los nombres.
- Los datos de ejemplo de la agenda (`data/seed/agenda.ts`) usan las actividades de `client/content/pages.ts`. Si cambian sus claves, hay que ajustarlos. No se publican.
- Las llaves se llaman `YAK_…` y un nivel se guarda como `admin_yak`. Son nombres internos: cambiarlos rompería lo que ya está publicado.
- Donde hay horario de verano, `utcOffset` debe calcularse por fecha.
- Una mejora hecha en una copia no llega sola a las demás.
