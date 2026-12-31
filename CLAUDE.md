# Yak Web + Yak Hub

La web y el Hub ya están en internet. Aquí trabajan Mario y Adrián, cada quien con su Claude. "Quien pide" es la persona con la que hablas.

Antes de hacer cualquier cosa lee `docs/INSTRUCCIONES_CLAUDE_CODE.md`, `docs/AGENDA_YAK.md` y `docs/plan-fase-8.md` (avance). Si algo se contradice, **mandan las reglas de este archivo**.

- Responde en español de México, sin tecnicismos.
- No pidas instalar programas. Las librerías del proyecto sí van dentro de la carpeta (`npm install`).
- Nunca pidas llaves ni contraseñas en el chat: di en qué archivo o pantalla pegarlas.
- `../referencia/` solo existe en la computadora de Mario y es solo lectura. Si no está, sigue sin ella.

## Dónde vive cada cosa

| Qué | Dónde |
|---|---|
| Código, diseño y textos iniciales | GitHub, rama `main`: es la versión buena |
| Lo que se captura en el Hub y las páginas editadas | Supabase, proyecto `yak-web-hub` |
| Web · Hub | https://yak-web-hub.vercel.app · https://yak-hub.vercel.app |
| Llaves | `.env.local` y Vercel. Nunca en GitHub |

Cuentas: en GitHub cada quien usa la suya, dentro de la organización `revenoise-org`. Supabase (organización GMI), Vercel (`revenoise-accounts`), Resend y los demás servicios son los de la cuenta accounts@ de Revenoise, que usan los dos. Si un conector entra con otra cuenta y no ve estos proyectos, no crees otros: pide reconectarlo.

## Cómo trabajar dos personas

1. Antes de empezar, baja lo último: `git fetch` y crea tu rama desde `origin/main` (`mario/tema` o `adrian/tema`).
2. Cambios pequeños, un tema por rama. `main` está protegida: solo recibe propuestas, y no acepta `push --force`.
3. Al terminar, trae otra vez `main`, resuelve choques sin borrar lo de la otra persona, corre las pruebas y abre una propuesta de cambio (pull request) que diga en palabras simples qué cambia.
4. **Unir a `main` publica solo en internet.** Hazlo solo con el "sí" de quien pide, después de decirle qué se va a publicar. Cada quien puede unir la suya, sin esperar a la otra persona.
5. Si una propuesta abierta de la otra persona toca lo mismo, avisa antes de seguir.

## Datos y permisos

- Trabaja sin llaves: sin `.env.local` la app abre con datos de ejemplo y acceso simulado, solo en esta computadora. Con llaves usa los **datos reales**.
- Las direcciones de prueba de Vercel también usan la base real: ahí no guardes datos de prueba.
- El repositorio es público: nada de llaves, contactos, teléfonos, cuentas, CLABE ni datos de personas en el código, los documentos o las propuestas. Los ejemplos siempre son inventados.
- Ningún teléfono, cuenta o CLABE real entra a la base antes de cerrar la 8C y tener respaldos.
- Cambios de tablas o permisos: edita `supabase/schemas/`, corre `npm run test:db` y aplícalos en Supabase solo con el "sí" de quien pide. Deben funcionar también con la versión que ya está publicada.
- Antes de crear o borrar algo en GitHub, Vercel o Supabase, o de generar un cobro, di qué es y espera el "sí".

## Reglas del código

@AGENTS.md

- Antes de construir, busca en `docs/catalogo.md` y reutiliza. Actualízalo en el mismo commit.
- Especificación y plan aprobados: `docs/especificacion.md` y `docs/plan.md`. No empieces una fase nueva sin el "sí" de Mario o de Adrián.
- Nada se conecta con el Hub de Revenoise.
- Todo dato pasa por `lib/data`, que revisa permisos en el servidor. Las pantallas nunca leen `data/` directo.
- Pantalla nueva del Hub: agrégala a `lib/hub/pages.ts` y revisa `canOpen` dentro de la página, no solo en el menú.
- Si `access` devuelve un alcance (`own`, `talent`, `night`, `agenda`), filtra los registros.
- Textos del Hub: siempre en español e inglés. Textos de la web: actualiza los 7 idiomas en el mismo cambio.
- Al cerrar: `npm test`, `npm run test:db`, `npm run test:http` (con la app encendida y datos de ejemplo), `npm run build`, y revisión a 375, 768 y 1280 px.
