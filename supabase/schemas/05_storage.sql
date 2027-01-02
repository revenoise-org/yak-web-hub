-- Almacén de archivos. `web`: fotos y videos que se ven en la web, cualquiera puede abrirlos por su dirección.
-- `files`: adjuntos, logos y música de los flyers, privados. Sin reglas para personas: solo el servidor lista, guarda, entrega o borra,
-- después de revisar el permiso. Las subidas directas usan un permiso de un solo uso a la carpeta temporal `incoming`.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('web', 'web', true, 12582912, array['image/webp', 'video/mp4', 'video/webm']),
  ('files', 'files', false, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'application/pdf', 'video/mp4', 'video/webm',
    'audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/wav', 'audio/x-wav', 'audio/wave', 'audio/vnd.wave'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
