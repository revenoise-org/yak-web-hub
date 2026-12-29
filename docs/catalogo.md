# Catálogo · Yak Web + Yak Hub

> Actualizado: 2026-12-29 · Fase 1 (Base). Busca aquí antes de construir algo nuevo y actualízalo en el mismo commit.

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
| `npm run test:http` | Entrar a cada pantalla con cada perfil, con la app encendida (`PORT` cambia el puerto) |
| `npm run typecheck` · `npm run build` | Tipos y compilación completa |

## Mapa

| Carpeta | Qué hay |
|---|---|
| `app/web/` | Web pública. Solo se abre desde su dominio. |
| `app/hub/` | Hub. `(app)/` son las pantallas con sesión; `login/`, la entrada simulada. |
| `proxy.ts` · `lib/routing.ts` | La dirección decide si se muestra la web o el Hub. |
| `components/ui/` · `components/hub/` | Básicos y piezas del Hub. |
| `lib/data/` | Única puerta a los datos. |
| `lib/permissions/` | Reglas de permisos. |
| `data/seed/` | Datos de ejemplo. |
| `data/local/` | Lo que se guarda al usar la app. Fuera de Git. |

## Piezas

| Pieza | Qué hace | Archivo |
|---|---|---|
| `access` · `can` · `fieldAccess` · `canSeeField` | Permiso por sección, acción, alcance y campo sensible | `lib/permissions/check.ts` |
| `levels` | Los 7 niveles iniciales | `data/seed/levels.ts` |
| `hubPages` · `visiblePages` · `canOpen` | Lista única de pantallas, con su permiso y su fase | `lib/hub/pages.ts` |
| `buildHome` | Home con solo los bloques permitidos | `lib/hub/home.ts` |
| `requireViewer` · `savePreference` · `getHome` | Sesión, preferencias y lectura con permisos | `lib/data/index.ts` |
| `createFileStore` | Guarda en archivos sin perder cambios simultáneos | `lib/data/file-store.ts` |
| Modelo de datos | Tipos de todas las secciones | `lib/data/types.ts` |
| `hubStrings` | Textos del Hub en español e inglés | `lib/i18n/hub.ts` |
| `Button` · `SidePanel` | Botón y panel lateral | `components/ui/` |
| `HubNav` · `PageIcon` | Menú e íconos por pantalla | `components/hub/nav.tsx` |
| `Message` | Sin acceso, no existe, no disponible | `components/hub/message.tsx` |
| `BrandLogo` | Marcador del logo | `components/brand-logo.tsx` |

## Acceso simulado (se elimina en la fase 8)

Una cookie dice qué persona de ejemplo está activa. Solo funciona en `localhost`. No es seguridad real.

## Bitácora

- 2026-12-29 · Fase 1: base del proyecto, dos dominios locales, marca, menú, permisos, entrada simulada y Home con datos de ejemplo.
