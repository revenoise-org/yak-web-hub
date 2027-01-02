-- Tablas de Yak. Equivalen a los tipos de lib/data/types.ts; lib/data/tables.ts dice cuál va con cuál.
-- Los ids son texto porque los ejemplos usan nombres; los nuevos son uuid. Fechas y horas: hora de Cancún.
create schema if not exists private;

-- Personas y niveles
create table public.levels (
  id text primary key check (id in ('super_admin','admin_yak','staff','activities_manager','dj_manager','volunteer','read_only')),
  sections jsonb not null default '{}',
  fields jsonb not null default '{}'
);
create table public.people (
  id text primary key,
  -- La cuenta con la que entra. Vacío: tiene ficha, pero nunca ha entrado.
  auth_id uuid unique references auth.users (id) on delete set null,
  first_name text not null,
  last_name text not null default '',
  email text not null,
  level_id text not null references public.levels (id),
  overrides jsonb,
  active boolean not null default true
);
create unique index people_email_idx on public.people (lower(email));
create index people_level_idx on public.people (level_id);
create table public.preferences (
  user_id text primary key references public.people (id) on delete cascade,
  lang text not null default 'es' check (lang in ('es','en')),
  theme text not null default 'light' check (theme in ('light','dark')),
  favorites text[],
  boards jsonb
);
create table public.invitations (
  id text primary key,
  email text not null check (email = lower(email)),
  level_id text not null references public.levels (id),
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_at timestamptz not null,
  updated_at timestamptz not null
);
create unique index invitations_open_idx on public.invitations (email) where accepted_at is null;
create index invitations_level_idx on public.invitations (level_id);

-- Listas y contactos
create table public.list_items (
  id text primary key,
  list text not null check (list in ('link_category','contact_status')),
  name jsonb not null,
  tone text
);
create table public.contact_categories (
  id text primary key,
  name jsonb not null,
  kind text not null check (kind in ('supplier','team','talent','other'))
);
create table public.contacts (
  id text primary key,
  category_id text not null references public.contact_categories (id),
  status_id text references public.list_items (id),
  first_name text not null,
  last_name text not null default '',
  email text,
  notes text,
  created_at timestamptz not null,
  updated_at timestamptz not null
);
create index contacts_category_idx on public.contacts (category_id);
create index contacts_status_idx on public.contacts (status_id);
create table public.talent_profiles (
  contact_id text primary key references public.contacts (id) on delete cascade,
  stage_name text not null default '',
  country text,
  instagram text,
  mixes_url text
);
-- Lo sensible va en tablas propias: la base da permiso por renglón, no por columna.
create table public.contact_phones (
  contact_id text primary key references public.contacts (id) on delete cascade,
  phone text not null
);
create table public.contact_banks (
  contact_id text primary key references public.contacts (id) on delete cascade,
  bank text
);
-- Cuenta y CLABE solo se aceptan cifradas.
create table public.contact_accounts (
  contact_id text primary key references public.contact_banks (contact_id) on delete cascade,
  account text not null check (account like 'enc:%')
);
create table public.contact_clabes (
  contact_id text primary key references public.contact_banks (contact_id) on delete cascade,
  clabe text not null check (clabe like 'enc:%')
);

-- Agenda
create table public.catalog_items (
  id text primary key,
  kind text not null check (kind in ('genre','event_type','theme','dresscode')),
  name text not null,
  description jsonb,
  internal_notes text
);
create table public.activities (
  id text primary key,
  name jsonb not null,
  description jsonb not null,
  start_time text not null,
  end_time text not null,
  guest_price numeric(12,2) not null default 0 check (guest_price >= 0),
  external_price numeric(12,2) not null default 0 check (external_price >= 0),
  talent_id text references public.contacts (id),
  color text not null,
  web_item_id text,
  internal_notes text
);
create index activities_talent_idx on public.activities (talent_id);
create table public.night_events (
  id text primary key,
  date date,
  type_id text not null references public.catalog_items (id),
  name text not null,
  genre_id text references public.catalog_items (id),
  theme_id text references public.catalog_items (id),
  dresscode_id text references public.catalog_items (id),
  talent_id text references public.contacts (id),
  warm_up_id text references public.contacts (id),
  start_time text not null,
  end_time text not null,
  guest_price numeric(12,2) not null default 0 check (guest_price >= 0),
  external_price numeric(12,2) not null default 0 check (external_price >= 0),
  description jsonb not null,
  media_url text,
  web_item_id text,
  internal_notes text
);
create index night_events_type_idx on public.night_events (type_id);
create index night_events_genre_idx on public.night_events (genre_id);
create index night_events_theme_idx on public.night_events (theme_id);
create index night_events_dresscode_idx on public.night_events (dresscode_id);
create index night_events_talent_idx on public.night_events (talent_id);
create index night_events_warm_up_idx on public.night_events (warm_up_id);
create table public.bar_promos (
  id text primary key,
  name jsonb not null,
  description jsonb not null,
  price numeric(12,2) not null check (price >= 0),
  start_time text not null,
  end_time text not null,
  days integer[] not null default '{}',
  valid_from date,
  valid_to date,
  internal_terms text,
  active boolean not null default true,
  -- Otros horarios del mismo día, además de start_time y end_time.
  more_times jsonb,
  -- "2x1", "3x2"… Sale en lugar del precio.
  deal text
);
create table public.weeks (
  id text primary key,
  starts_on date not null unique check (extract(isodow from starts_on) = 1),
  active boolean not null default false,
  -- Solo una semana activa. Se revisa al final, así se puede cambiar una por otra en el mismo guardado.
  constraint weeks_one_active exclude using btree (active with =) where (active) deferrable initially deferred
);
create table public.slots (
  id text primary key,
  week_id text not null references public.weeks (id),
  date date not null,
  "order" integer not null default 0,
  kind text not null check (kind in ('activity','night')),
  catalog_id text not null,
  start_time text not null,
  end_time text not null,
  guest_price numeric(12,2) not null default 0,
  external_price numeric(12,2) not null default 0,
  status text not null check (status in ('approved','scheduled','pending','cancelled')),
  talent jsonb not null,
  internal_notes text,
  created_at timestamptz not null,
  updated_at timestamptz not null
);
create index slots_week_idx on public.slots (week_id);
create index slots_date_idx on public.slots (date);
create table public.slot_results (
  slot_id text primary key references public.slots (id) on delete cascade,
  guest_pax integer not null check (guest_pax >= 0),
  external_pax integer not null check (external_pax >= 0),
  evidence_url text
);
create table public.slot_revenue (
  slot_id text primary key references public.slot_results (slot_id) on delete cascade,
  revenue numeric(12,2) not null check (revenue >= 0)
);
create table public.week_goals (
  week_id text primary key,
  pax integer,
  guest_pax integer,
  external_pax integer,
  min_volunteers integer,
  by_catalog_id jsonb not null default '{}'
);
create table public.week_goal_revenue (
  week_id text primary key references public.week_goals (week_id) on delete cascade,
  revenue numeric(12,2),
  by_catalog_id jsonb
);
create table public.volunteer_counts (
  week_id text primary key,
  actual integer not null check (actual >= 0)
);
create table public.agenda_settings (
  id text primary key check (id = 'public'),
  show_prices boolean not null default true,
  show_status boolean not null default false,
  show_promos boolean not null default true,
  show_ribbon boolean,
  ribbon_tone text,
  -- Qué datos se ven en las fichas del Hub y en la web; vacío es lo de siempre.
  card_fields text[],
  web_fields text[],
  -- Pie, QR y fotos de los flyers.
  flyers jsonb
);
-- Identidad, fotos, colores, frase y módulos apagados del Hub. Un solo renglón; sin él, el Hub se ve como el original.
create table public.hub_appearance (
  id text primary key check (id = 'hub'),
  images jsonb not null default '{}',
  colors jsonb not null default '{}',
  welcome jsonb,
  brand jsonb,
  modules_off text[],
  -- Cambios de la web que se aprueban por mes; 0 es sin límite.
  request_limit smallint check (request_limit between 0 and 99),
  updated_at timestamptz not null
);
-- Presupuesto de innovación, en pesos al mes. Sin until_month sigue corriendo; de una sola vez, termina el mes en que empieza.
create table public.innovation_costs (
  id text primary key,
  name text not null check (char_length(name) between 1 and 80),
  amount integer not null check (amount between 1 and 99999999),
  from_month text not null check (from_month ~ '^20[0-9]{2}-(0[1-9]|1[0-2])$'),
  until_month text check (until_month ~ '^20[0-9]{2}-(0[1-9]|1[0-2])$' and until_month >= from_month)
);
-- Música de los flyers. source y proof ya no se piden.
create table public.flyer_songs (
  id text primary key,
  name text not null check (char_length(name) between 1 and 80),
  mood text not null check (mood in ('calm', 'happy', 'party')),
  start_at double precision not null check (start_at >= 0),
  duration double precision not null check (duration between 10 and 600),
  source text check (char_length(source) between 1 and 120),
  file jsonb not null,
  proof jsonb,
  created_at timestamptz not null
);

-- Web. Las páginas van en json (no jsonb) para respetar el orden en que se escribieron.
create table public.web_pages (
  slug text primary key,
  rev integer not null default 0,
  published json not null,
  published_at timestamptz,
  published_by text references public.people (id),
  draft json,
  draft_at timestamptz,
  draft_by text references public.people (id),
  versions json not null default '[]'
);
create index web_pages_published_by_idx on public.web_pages (published_by);
create index web_pages_draft_by_idx on public.web_pages (draft_by);
create table public.media (
  id text primary key,
  url text not null unique,
  name text not null,
  kind text not null check (kind in ('image','video')),
  width integer not null,
  height integer not null,
  created_at timestamptz not null
);

-- Operación y solicitudes
create table public.manual_promotions (
  id text primary key,
  name text not null,
  discount numeric(5,2) not null check (discount between 0 and 100),
  min_nights integer not null,
  valid_from date not null,
  valid_to date not null check (valid_to >= valid_from),
  code text,
  active boolean not null default true,
  internal_notes text,
  ribbon boolean,
  web_text jsonb,
  web_link text,
  show_until boolean
);
create table public.table_reservations (
  id text primary key,
  name text not null,
  date date not null,
  time text not null,
  people integer not null check (people > 0),
  status text not null check (status in ('pending','confirmed','cancelled')),
  notes text,
  created_at timestamptz not null,
  updated_at timestamptz not null
);
create table public.table_reservation_contacts (
  reservation_id text primary key references public.table_reservations (id) on delete cascade,
  phone text,
  email text
);
create table public.change_requests (
  id text primary key,
  title text not null,
  description text not null,
  status text not null check (status in ('new','in_review','in_progress','done','rejected')),
  author_id text not null references public.people (id),
  attachments jsonb not null default '[]',
  approved_at timestamptz,
  created_at timestamptz not null,
  updated_at timestamptz not null
);
create index change_requests_author_idx on public.change_requests (author_id);
create table public.request_comments (
  id text primary key,
  request_id text not null references public.change_requests (id) on delete cascade,
  author_id text not null references public.people (id),
  text text not null,
  created_at timestamptz not null
);
create index request_comments_request_idx on public.request_comments (request_id);
create index request_comments_author_idx on public.request_comments (author_id);

-- Documentos y comunicación
create table public.useful_links (
  id text primary key,
  category_id text not null references public.list_items (id),
  title text not null,
  url text not null,
  tags text[]
);
create index useful_links_category_idx on public.useful_links (category_id);
-- Plantillas de mensajes, listas para copiar.
create table public.message_templates (
  id text primary key,
  title text not null,
  message text not null
);
create table public.brand_files (
  id text primary key,
  name text not null,
  file jsonb not null,
  created_at timestamptz not null
);
create table public.meetings (
  id text primary key,
  title text not null,
  date date not null,
  start_time text not null,
  attendee_ids text[] not null check (cardinality(attendee_ids) > 0),
  topics text[] not null default '{}',
  notes text not null default '',
  agreements text[] not null default '{}',
  calendar_event_id text
);
create index meetings_attendees_idx on public.meetings using gin (attendee_ids);
create table public.wall_posts (
  id text primary key,
  author_id text not null references public.people (id),
  text text not null check (length(text) between 1 and 2000),
  created_at timestamptz not null
);
create index wall_posts_author_idx on public.wall_posts (author_id);
create table public.wall_comments (
  id text primary key,
  post_id text not null references public.wall_posts (id) on delete cascade,
  author_id text not null references public.people (id),
  text text not null check (length(text) between 1 and 2000),
  created_at timestamptz not null
);
create index wall_comments_post_idx on public.wall_comments (post_id);
create index wall_comments_author_idx on public.wall_comments (author_id);
create table public.notifications (
  id text primary key,
  user_id text not null references public.people (id) on delete cascade,
  text jsonb not null,
  path text not null,
  read_at timestamptz,
  created_at timestamptz not null
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
create table public.ai_reports (
  id text primary key,
  user_id text not null references public.people (id) on delete cascade,
  dashboard text not null,
  lang text not null,
  question text not null default '',
  sample boolean not null,
  range jsonb not null,
  model text not null,
  created_at timestamptz not null,
  charts json not null,
  kpis json not null,
  content json not null
);
create index ai_reports_user_idx on public.ai_reports (user_id, created_at desc);

-- Sistema
-- Ninguna persona llega a esta tabla, ni Super admin: solo el servidor.
create table public.stored_keys (
  id text primary key,
  value text not null,
  last4 text not null default '',
  updated_at timestamptz not null,
  updated_by text not null references public.people (id)
);
create index stored_keys_updated_by_idx on public.stored_keys (updated_by);
create table public.integrations (
  provider text primary key,
  state text not null check (state in ('sample','ok','error')),
  last_call_at timestamptz,
  latency_ms integer,
  errors integer,
  last_error text
);
create table public.service_status (
  service text primary key,
  state text not null check (state in ('ok','issue','down','unknown')),
  text text,
  checked_at timestamptz not null,
  latency_ms integer
);
-- Revisiones de la web con Google PageSpeed: una por equipo cada vez que se mide.
create table public.site_checks (
  id text primary key,
  checked_at timestamptz not null,
  device text not null check (device in ('mobile','desktop')),
  url text not null,
  scores jsonb not null,
  vitals jsonb not null,
  hidden boolean not null default false
);
create index site_checks_checked_idx on public.site_checks (checked_at desc);
create table public.outages (
  id text primary key,
  service text not null,
  cause text not null check (cause in ('platform','connection','app')),
  title text not null,
  impact text not null check (impact in ('none','minor','major','critical')),
  started_at timestamptz not null,
  ended_at timestamptz,
  detected_at timestamptz not null,
  url text,
  path text,
  user_id text,
  count integer,
  updates jsonb not null default '[]'
);
create index outages_started_idx on public.outages (started_at desc);
create table public.alert_rules (
  id text primary key check (id in ('platform','connection','app','security')),
  active boolean not null,
  user_ids text[] not null default '{}',
  channels text[] not null default '{}',
  min_impact text not null check (min_impact in ('minor','major','critical'))
);
-- user_id vacío: lo hizo la app o una plataforma.
create table public.audit_log (
  id text primary key,
  user_id text not null default '',
  origin text check (origin in ('app','platform')),
  outage_id text,
  action text not null,
  target text not null default '',
  created_at timestamptz not null
);
create index audit_log_created_idx on public.audit_log (created_at desc);
