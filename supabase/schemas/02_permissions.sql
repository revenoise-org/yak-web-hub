-- Las mismas reglas de lib/permissions/check.ts, dentro de la base. tests/db/permissions.test.ts comprueba que coincidan.
-- Leen personas y niveles por encima de las reglas de cada tabla, pero solo responden sobre quien pregunta.

-- Quién pregunta. Vacío si no entró, no fue invitado o ya no está activo.
create function private.me() returns text
language sql stable security definer set search_path = '' as $$
  select id from public.people where auth_id = (select auth.uid()) and active
$$;

-- 'none', 'all' o un alcance ('own', 'talent', 'night').
create function private.access(section text, action text) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select case
      -- Settings es solo de Super admin, aunque alguien escriba una excepción.
      when $1 = 'settings' and p.level_id <> 'super_admin' then 'none'
      when g.rule is null or not (g.rule -> 'actions' ? 'view') or not (g.rule -> 'actions' ? $2) then 'none'
      else coalesce(g.rule ->> 'scope', 'all')
    end
    from public.people p
    join public.levels l on l.id = p.level_id
    cross join lateral (select coalesce(p.overrides -> 'sections' -> $1, l.sections -> $1) as rule) g
    where p.auth_id = (select auth.uid()) and p.active
  ), 'none')
$$;
create function private.can(section text, action text) returns boolean
language sql stable set search_path = '' as $$ select private.access($1, $2) <> 'none' $$;

-- Campos sensibles: ingresos, teléfono, cuenta y CLABE.
create function private.field(name text) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select coalesce(p.overrides -> 'fields' ->> $1, l.fields ->> $1)
    from public.people p join public.levels l on l.id = p.level_id
    where p.auth_id = (select auth.uid()) and p.active
  ), 'none')
$$;

create function private.is_talent(category_id text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.contact_categories c where c.id = $1 and c.kind = 'talent')
$$;
-- ¿Esta persona puede hacer algo con este contacto? Respeta el alcance "solo talento".
create function private.can_contact(contact_id text, action text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case private.access('contacts', $2)
    when 'all' then true
    when 'talent' then exists (select 1 from public.contacts c where c.id = $1 and private.is_talent(c.category_id))
    else false
  end
$$;
create function private.can_phone(contact_id text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case private.field('phone')
    when 'all' then true
    when 'talent' then exists (select 1 from public.contacts c where c.id = $1 and private.is_talent(c.category_id))
    else false
  end
$$;
create function private.sees_agenda_income() returns boolean
language sql stable set search_path = '' as $$ select private.field('income') in ('all', 'agenda') $$;

-- Siempre queda un Super admin activo.
create function private.keep_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- En fila: dos personas no pueden quitarse el nivel una a la otra al mismo tiempo.
  perform pg_advisory_xact_lock(hashtext('yak:keep_admin'));
  if not exists (select 1 from public.people where active and level_id = 'super_admin') then
    raise exception 'Debe quedar un Super admin activo' using errcode = '23514';
  end if;
  return null;
end $$;
create trigger people_keep_admin after update or delete on public.people
for each statement execute function private.keep_admin();

-- Un solo renglón con cuatro dueños: cada columna pide su propio permiso.
create function private.check_agenda_settings() returns trigger
language plpgsql set search_path = '' as $$
begin
  if current_user <> 'authenticated' then return new; end if;
  if new.show_promos is distinct from old.show_promos and not private.can('agenda_promos', 'edit') then
    raise exception 'Sin permiso para promociones' using errcode = '42501';
  end if;
  if (new.show_ribbon, new.ribbon_tone) is distinct from (old.show_ribbon, old.ribbon_tone) and not private.can('operations', 'edit') then
    raise exception 'Sin permiso para el listón' using errcode = '42501';
  end if;
  if (new.show_prices, new.show_status, new.card_fields, new.web_fields) is distinct from (old.show_prices, old.show_status, old.card_fields, old.web_fields) and private.access('agenda_week', 'edit') <> 'all' then
    raise exception 'Sin permiso para la semana' using errcode = '42501';
  end if;
  if new.flyers is distinct from old.flyers and not private.can('settings', 'edit') then
    raise exception 'Sin permiso para los flyers' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger agenda_settings_check before update on public.agenda_settings
for each row execute function private.check_agenda_settings();
