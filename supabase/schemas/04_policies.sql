-- Quién ve y cambia cada tabla. Todo empieza cerrado; aquí solo se abre lo necesario.
revoke all on all tables in schema public from public, anon, authenticated;
revoke all on all functions in schema private from public, anon;
revoke all on function public.save_changes(jsonb) from public, anon;
grant usage on schema private to authenticated, service_role;
grant execute on all functions in schema private to authenticated, service_role;
grant execute on function public.save_changes(jsonb) to authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
-- Las llaves, solo el servidor.
revoke all on public.stored_keys from authenticated;

do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- 1. Tablas que siguen su sección tal cual: ver, crear, cambiar y borrar según el nivel.
do $$
declare
  r record;
begin
  for r in select * from (values
    ('people', 'settings'), ('levels', 'settings'), ('invitations', 'settings'), ('hub_appearance', 'settings'), ('innovation_costs', 'settings'), ('flyer_songs', 'settings'),
    ('activities', 'agenda_activities'), ('night_events', 'agenda_events'), ('bar_promos', 'agenda_promos'),
    ('manual_promotions', 'operations'), ('useful_links', 'links'), ('message_templates', 'links'), ('brand_files', 'branding'),
    ('web_pages', 'web_editor'), ('media', 'web_editor'), ('table_reservations', 'table_reservations'),
    ('slot_results', 'agenda_results'), ('week_goals', 'agenda_results'), ('volunteer_counts', 'agenda_results'),
    ('integrations', 'monitoring'), ('service_status', 'monitoring'), ('site_checks', 'monitoring'), ('outages', 'monitoring'), ('alert_rules', 'monitoring'), ('audit_log', 'monitoring')
  ) as x (tbl, section) loop
    execute format('create policy section_view on public.%I for select to authenticated using ((select private.can(%L, ''view'')))', r.tbl, r.section);
    -- Estas las escribe el servidor, nunca una persona.
    continue when r.tbl in ('integrations', 'service_status', 'site_checks', 'outages', 'audit_log');
    -- Los niveles no se crean ni se borran, y nadie borra personas: se desactivan.
    if r.tbl not in ('levels', 'people') then
      execute format('create policy section_create on public.%I for insert to authenticated with check ((select private.can(%L, ''create'')))', r.tbl, r.section);
      execute format('create policy section_delete on public.%I for delete to authenticated using ((select private.can(%L, ''delete'')))', r.tbl, r.section);
    end if;
    -- El nivel Super admin no se modifica.
    execute format('create policy section_edit on public.%I for update to authenticated using ((select private.can(%L, ''edit''))%s) with check ((select private.can(%L, ''edit''))%s)',
      r.tbl, r.section, case when r.tbl = 'levels' then ' and id <> ''super_admin''' else '' end, r.section, case when r.tbl = 'levels' then ' and id <> ''super_admin''' else '' end);
  end loop;
  -- Aquí "editar" incluye el primer registro: resultados, objetivos, voluntarios, páginas y fotos.
  for r in select * from (values
    ('slot_results', 'agenda_results'), ('week_goals', 'agenda_results'), ('volunteer_counts', 'agenda_results'),
    ('web_pages', 'web_editor'), ('media', 'web_editor'), ('alert_rules', 'monitoring')
  ) as x (tbl, section) loop
    execute format('alter policy section_create on public.%I with check ((select private.can(%L, ''edit'')))', r.tbl, r.section);
  end loop;
end $$;

-- 2. Personas: cada quien ve su ficha, su nivel y sus preferencias.
create policy own_view on public.people for select to authenticated using (id = (select private.me()));
create policy own_view on public.levels for select to authenticated using (id = (select level_id from public.people where id = (select private.me())));
create policy own_all on public.preferences for all to authenticated using (user_id = (select private.me())) with check (user_id = (select private.me()));

-- 3. Listas: las lee cualquier persona activa; las cambia quien puede en su sección o administra listas.
create policy team_view on public.list_items for select to authenticated using ((select private.me()) is not null);
create policy team_view on public.contact_categories for select to authenticated using ((select private.me()) is not null);
create policy section_view on public.catalog_items for select to authenticated using ((select private.can('agenda_events', 'view')) or (select private.can('lists', 'view')));
create function private.can_list(list text, action text) returns boolean
language sql stable set search_path = '' as $$
  select private.access('lists', $2) = 'all'
    or private.access(case $1 when 'link_category' then 'links' when 'contact_status' then 'contacts' when 'category' then 'contacts' else 'agenda_events' end, $2) = 'all'
$$;
revoke all on function private.can_list(text, text) from public, anon;
grant execute on function private.can_list(text, text) to authenticated, service_role;
create policy list_create on public.list_items for insert to authenticated with check (private.can_list(list, 'create'));
create policy list_edit on public.list_items for update to authenticated using (private.can_list(list, 'edit')) with check (private.can_list(list, 'edit'));
create policy list_delete on public.list_items for delete to authenticated using (private.can_list(list, 'delete'));
create policy list_create on public.contact_categories for insert to authenticated with check ((select private.can_list('category', 'create')));
create policy list_edit on public.contact_categories for update to authenticated using ((select private.can_list('category', 'edit'))) with check ((select private.can_list('category', 'edit')));
create policy list_delete on public.contact_categories for delete to authenticated using ((select private.can_list('category', 'delete')));
create policy list_create on public.catalog_items for insert to authenticated with check ((select private.can_list('catalog', 'create')));
create policy list_edit on public.catalog_items for update to authenticated using ((select private.can_list('catalog', 'edit'))) with check ((select private.can_list('catalog', 'edit')));
create policy list_delete on public.catalog_items for delete to authenticated using ((select private.can_list('catalog', 'delete')));

-- 4. Contactos: con alcance "solo talento", los demás no existen para esa persona.
create function private.contact_scope(category_id text, action text) returns boolean
language sql stable set search_path = '' as $$
  select case private.access('contacts', $2) when 'all' then true when 'talent' then private.is_talent($1) else false end
$$;
revoke all on function private.contact_scope(text, text) from public, anon;
grant execute on function private.contact_scope(text, text) to authenticated, service_role;
create policy scope_view on public.contacts for select to authenticated using (private.contact_scope(category_id, 'view'));
create policy scope_create on public.contacts for insert to authenticated with check (private.contact_scope(category_id, 'create'));
create policy scope_edit on public.contacts for update to authenticated using (private.contact_scope(category_id, 'edit')) with check (private.contact_scope(category_id, 'edit'));
create policy scope_delete on public.contacts for delete to authenticated using (private.contact_scope(category_id, 'delete'));

-- Fichas unidas a un contacto: piden el contacto y, si son sensibles, también el campo.
do $$
declare
  r record; w text;
begin
  for r in select * from (values
    ('talent_profiles', 'true'),
    ('contact_phones', 'private.can_phone(contact_id)'),
    ('contact_banks', '((select private.field(''account'')) <> ''none'' or (select private.field(''clabe'')) <> ''none'')'),
    ('contact_accounts', '(select private.field(''account'')) <> ''none'''),
    ('contact_clabes', '(select private.field(''clabe'')) <> ''none''')
  ) as x (tbl, field) loop
    w := format('(private.can_contact(contact_id, ''create'') or private.can_contact(contact_id, ''edit'')) and %s', r.field);
    execute format('create policy field_view on public.%I for select to authenticated using (private.can_contact(contact_id, ''view'') and %s)', r.tbl, r.field);
    execute format('create policy field_create on public.%I for insert to authenticated with check (%s)', r.tbl, w);
    execute format('create policy field_edit on public.%I for update to authenticated using (private.can_contact(contact_id, ''edit'') and %s) with check (private.can_contact(contact_id, ''edit'') and %s)', r.tbl, r.field, r.field);
    execute format('create policy field_delete on public.%I for delete to authenticated using ((private.can_contact(contact_id, ''edit'') or private.can_contact(contact_id, ''delete'')) and %s)', r.tbl, r.field);
  end loop;
end $$;

-- 5. Semana: con alcance "solo noche" se ven y se cambian solo eventos nocturnos.
create function private.slot_scope(kind text, action text) returns boolean
language sql stable set search_path = '' as $$
  select case private.access('agenda_week', $2) when 'all' then true when 'night' then $1 = 'night' else false end
$$;
revoke all on function private.slot_scope(text, text) from public, anon;
grant execute on function private.slot_scope(text, text) to authenticated, service_role;
create policy scope_view on public.slots for select to authenticated using (private.slot_scope(kind, 'view'));
create policy scope_create on public.slots for insert to authenticated with check (private.slot_scope(kind, 'create'));
create policy scope_edit on public.slots for update to authenticated using (private.slot_scope(kind, 'edit')) with check (private.slot_scope(kind, 'edit'));
create policy scope_delete on public.slots for delete to authenticated using (private.slot_scope(kind, 'delete'));
create policy week_view on public.weeks for select to authenticated using ((select private.can('agenda_week', 'view')));
-- Cualquiera que arme la semana la puede abrir; publicarla exige poder con toda.
create policy week_create on public.weeks for insert to authenticated with check (
  ((select private.can('agenda_week', 'create')) or (select private.can('agenda_week', 'edit')))
  and (not active or ((select private.access('agenda_week', 'edit')) = 'all' and (select private.access('agenda_week', 'create')) = 'all')));
create policy week_edit on public.weeks for update to authenticated
  using ((select private.access('agenda_week', 'edit')) = 'all' and (select private.access('agenda_week', 'create')) = 'all')
  with check ((select private.access('agenda_week', 'edit')) = 'all' and (select private.access('agenda_week', 'create')) = 'all');
create policy team_view on public.agenda_settings for select to authenticated using ((select private.me()) is not null);
-- Qué columna puede cambiar cada quien lo revisa private.check_agenda_settings.
create policy team_edit on public.agenda_settings for update to authenticated
  using ((select private.can('agenda_promos', 'edit')) or (select private.can('operations', 'edit')) or (select private.access('agenda_week', 'edit')) = 'all')
  with check (true);

-- Ingresos de la agenda: además de los resultados, piden el campo de ingresos.
do $$
declare t text;
begin
  foreach t in array array['slot_revenue', 'week_goal_revenue'] loop
    execute format('create policy income_view on public.%I for select to authenticated using ((select private.can(''agenda_results'', ''view'')) and (select private.sees_agenda_income()))', t);
    execute format('create policy income_create on public.%I for insert to authenticated with check ((select private.can(''agenda_results'', ''edit'')) and (select private.sees_agenda_income()))', t);
    execute format('create policy income_edit on public.%I for update to authenticated using ((select private.can(''agenda_results'', ''edit'')) and (select private.sees_agenda_income())) with check ((select private.can(''agenda_results'', ''edit'')) and (select private.sees_agenda_income()))', t);
    execute format('create policy income_delete on public.%I for delete to authenticated using (((select private.can(''agenda_results'', ''edit'')) or (select private.can(''agenda_results'', ''delete''))) and (select private.sees_agenda_income()))', t);
  end loop;
end $$;

-- 6. Teléfono y correo de quien reserva mesa. Los crea el servidor desde el formulario de la web.
create policy field_view on public.table_reservation_contacts for select to authenticated using ((select private.can('table_reservations', 'view')) and (select private.field('phone')) = 'all');

-- 7. Solicitudes: con alcance "solo lo propio" se ven las que uno envió.
create policy scope_view on public.change_requests for select to authenticated using ((select private.access('requests', 'view')) = 'all' or ((select private.access('requests', 'view')) <> 'none' and author_id = (select private.me())));
create policy own_create on public.change_requests for insert to authenticated with check ((select private.can('requests', 'create')) and author_id = (select private.me()));
create policy scope_edit on public.change_requests for update to authenticated
  using ((select private.access('requests', 'edit')) = 'all' or ((select private.access('requests', 'edit')) <> 'none' and author_id = (select private.me())))
  with check ((select private.access('requests', 'edit')) = 'all' or ((select private.access('requests', 'edit')) <> 'none' and author_id = (select private.me())));
-- La consulta interior pasa por las reglas de change_requests: solo comentarios de solicitudes que se pueden ver.
create policy scope_view on public.request_comments for select to authenticated using (exists (select 1 from public.change_requests r where r.id = request_id));
create policy own_create on public.request_comments for insert to authenticated with check (
  (select private.can('requests', 'create')) and author_id = (select private.me()) and exists (select 1 from public.change_requests r where r.id = request_id));

-- 8. Minutas: solo sus asistentes, ni siquiera Super admin.
create policy attendee_view on public.meetings for select to authenticated using ((select private.can('minutes', 'view')) and (select private.me()) = any (attendee_ids));
create policy attendee_create on public.meetings for insert to authenticated with check ((select private.can('minutes', 'create')) and (select private.me()) = any (attendee_ids));
create policy attendee_edit on public.meetings for update to authenticated
  using ((select private.can('minutes', 'edit')) and (select private.me()) = any (attendee_ids))
  with check ((select private.can('minutes', 'edit')) and (select private.me()) = any (attendee_ids));
create policy attendee_delete on public.meetings for delete to authenticated using ((select private.can('minutes', 'delete')) and (select private.me()) = any (attendee_ids));

-- 9. Muro: cada quien publica con su nombre y borra lo suyo.
do $$
declare t text;
begin
  foreach t in array array['wall_posts', 'wall_comments'] loop
    execute format('create policy team_view on public.%I for select to authenticated using ((select private.can(''wall'', ''view'')))', t);
    execute format('create policy own_create on public.%I for insert to authenticated with check ((select private.can(''wall'', ''create'')) and author_id = (select private.me()))', t);
    execute format('create policy own_delete on public.%I for delete to authenticated using ((select private.can(''wall'', ''delete'')) or ((select private.can(''wall'', ''create'')) and author_id = (select private.me())))', t);
  end loop;
end $$;

-- 10. Avisos y reportes: solo los propios. Los avisos los crea el servidor.
create policy own_view on public.notifications for select to authenticated using (user_id = (select private.me()));
create policy own_edit on public.notifications for update to authenticated using (user_id = (select private.me())) with check (user_id = (select private.me()));
create policy own_view on public.ai_reports for select to authenticated using ((select private.can('reports', 'view')) and user_id = (select private.me()));
create policy own_create on public.ai_reports for insert to authenticated with check ((select private.can('reports', 'create')) and user_id = (select private.me()));
create policy own_delete on public.ai_reports for delete to authenticated using (((select private.can('reports', 'delete')) or (select private.can('reports', 'create'))) and user_id = (select private.me()));
