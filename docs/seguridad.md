# Seguridad

Qué protege la web y el Hub, y qué no hay que romper. Aquí no se escriben pendientes ni debilidades: el repositorio es público.

## Lo que ya hace el código

- **Candados del navegador** (`lib/security.ts`): conexión cifrada, nadie puede meter el sitio dentro de otro, y los archivos no se ejecutan. En el Hub solo corre el código con el sello de esa visita. En la web solo corre lo nuestro y la medición (Google, Meta, TikTok).
- **Si se suma un servicio que carga código o fotos en el navegador**, hay que agregarlo en `webPolicy` o `hubPolicy`; si no, el navegador lo bloquea.
- **La página del último paso** (`/checkout`) lleva menos candados porque el motor de reservas trae piezas que cambian sin avisar.
- **Direcciones de WordPress** (`/wp-…`, `.php`): se contestan con 410, "ya no existe" (`lib/routing.ts`).
- **Entrada al Hub**: solo con invitación, con Google o enlace por correo. No hay contraseñas guardadas.
- **Permisos**: se revisan en el servidor (`lib/data`) y otra vez en la base (`supabase/schemas/04_policies.sql`).
- **Llaves**: cifradas, solo las lee el servidor y nunca se vuelven a mostrar.
- **Archivos subidos**: se revisan por su contenido, no por su nombre.
- **Tarjetas**: nunca pasan por aquí; las recibe solo Cloudbeds.

El estado se ve en el Hub: Settings, Monitoreo, Seguridad.

## Reglas para quien trabaja aquí

1. Verificación en dos pasos en todas las cuentas del proyecto y en la del dominio.
2. Cada persona con su cuenta. Nada de compartir accesos.
3. Si una llave se vio donde no debía, se cambia ese mismo día, aunque se haya borrado.
4. Quien deja el equipo pierde el acceso el mismo día: Hub, GitHub, Supabase, Vercel, Google y dominio.
5. `npm audit` antes de cada publicación grande.
