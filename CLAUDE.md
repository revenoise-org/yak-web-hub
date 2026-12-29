# Yak Web + Yak Hub

Lee `docs/INSTRUCCIONES_CLAUDE_CODE.md` y `docs/AGENDA_YAK.md` antes de hacer cualquier cosa.

- Responde en español de México, sin tecnicismos.
- Todo en local. No subas nada ni crees nada en GitHub, Vercel o Supabase hasta que yo apruebe subir.
- No me pidas instalar programas.
- Antes de programar: entrega `docs/especificacion.md` y el plan, y espera mi "sí".
- Sin base de datos hasta la fase 8: datos de ejemplo y login simulado.
- `../referencia/` es solo lectura.
- Nunca pidas llaves ni contraseñas en el chat.

## Reglas del código

@AGENTS.md

- Antes de construir, busca en `docs/catalogo.md` y reutiliza. Actualízalo en el mismo commit.
- Especificación y plan aprobados: `docs/especificacion.md` y `docs/plan.md`. No empieces una fase sin mi "sí".
- Nada se conecta con el Hub de Revenoise.
- Todo dato pasa por `lib/data`, que revisa permisos en el servidor. Las pantallas nunca leen `data/` directo.
- Pantalla nueva del Hub: agrégala a `lib/hub/pages.ts` y revisa `canOpen` dentro de la página, no solo en el menú.
- Si `access` devuelve un alcance (`own`, `talent`, `night`, `agenda`), filtra los registros.
- Textos del Hub: siempre en español e inglés. Textos de la web: actualiza los 7 idiomas en el mismo cambio.
- Al cerrar: `npm test`, `npm run test:http`, `npm run build`, y revisión a 375, 768 y 1280 px.
