-- Guardar por renglón. Cada tabla recibe dos columnas técnicas:
--   row_version: sube con cada cambio; si alguien guardó antes, el cambio no entra y se vuelve a intentar con lo nuevo.
--   position: conserva el orden en que se agregaron.
create function private.bump_version() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.row_version := old.row_version + 1;
  return new;
end $$;

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I add column row_version integer not null default 1, add column position bigint generated always as identity', t);
    execute format('create trigger bump_version before update on public.%I for each row execute function private.bump_version()', t);
  end loop;
end $$;

-- Recibe [{ table, op: insert | update | delete, key: { columna: valor }, version, row }] y guarda todo o nada.
-- Corre con los permisos de quien la llama: las reglas de cada tabla se aplican igual.
create function public.save_changes(changes jsonb) returns void
language plpgsql security invoker set search_path = '' as $$
declare
  c jsonb; t text; cols text; sets text; k text; done integer;
begin
  for c in select value from jsonb_array_elements(changes) loop
    t := c ->> 'table';
    if c ->> 'op' = 'insert' then
      select string_agg(quote_ident(x), ', ') into cols from jsonb_object_keys(c -> 'row') x;
      execute format('insert into public.%I (%s) select %s from jsonb_populate_record(null::public.%I, $1)', t, cols, cols, t) using c -> 'row';
      continue;
    end if;
    select x into strict k from jsonb_object_keys(c -> 'key') x;
    if c ->> 'op' = 'update' then
      select string_agg(format('%I = r.%I', x, x), ', ') into sets from jsonb_object_keys(c -> 'row') x;
      execute format('update public.%I t set %s from jsonb_populate_record(null::public.%I, $1) r where t.%I = $2 and t.row_version = $3', t, sets, t, k)
        using c -> 'row', c -> 'key' ->> k, (c ->> 'version')::integer;
    elsif c ->> 'op' = 'delete' then
      execute format('delete from public.%I where %I = $1 and row_version = $2', t, k) using c -> 'key' ->> k, (c ->> 'version')::integer;
    else
      raise exception 'Cambio desconocido';
    end if;
    get diagnostics done = row_count;
    -- Alguien lo cambió antes, o no hay permiso para tocarlo.
    if done = 0 then raise exception 'conflict' using errcode = 'PT409'; end if;
  end loop;
end $$;
