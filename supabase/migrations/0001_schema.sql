-- =====================================================================
-- Débora & Diogo — Plataforma de casamento
-- Migration 0001: schema, funções, índices, RLS e storage
-- =====================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create extension if not exists unaccent with schema extensions;

-- ---------------------------------------------------------------------
-- Utilidades
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create or replace function public.random_token(len int default 32) returns text
language sql volatile as $$
  select string_agg(substr('abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 56)::int, 1), '')
  from generate_series(1, len);
$$;

create or replace function public.norm(t text) returns text
language sql immutable as $$ select lower(extensions.unaccent('extensions.unaccent', coalesce(t, ''))) $$;

-- ---------------------------------------------------------------------
-- Administradores
-- ---------------------------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text,
  role text not null default 'editor' check (role in ('owner', 'editor')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid() and role = 'owner');
$$;

-- ---------------------------------------------------------------------
-- Configurações do site (rascunho + publicado)
-- ---------------------------------------------------------------------
create table public.site_settings (
  id int primary key default 1 check (id = 1),
  draft jsonb not null default '{}'::jsonb,
  published jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  updated_at timestamptz not null default now()
);
create trigger site_settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- Configurações privadas de pagamento (nunca expostas ao público)
create table public.payment_settings (
  id int primary key default 1 check (id = 1),
  pix_enabled boolean not null default true,
  pix_key text,
  pix_key_type text default 'email',
  pix_receiver_name text,
  pix_receiver_city text,
  pix_instructions text,
  card_enabled boolean not null default true,
  infinitepay_handle text,
  infinitepay_generic_link text,
  card_instructions text,
  card_fee_percent numeric(5,2) not null default 0,
  order_expiration_hours int not null default 72,
  updated_at timestamptz not null default now()
);
create trigger payment_settings_touch before update on public.payment_settings
  for each row execute function public.touch_updated_at();

-- Seções (ordem, visibilidade e textos)
create table public.sections (
  key text primary key,
  menu_label text not null,
  title text not null default '',
  subtitle text not null default '',
  body text not null default '',
  visible boolean not null default true,
  in_menu boolean not null default true,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);
create trigger sections_touch before update on public.sections
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Eventos (cerimônia, recepção...)
-- ---------------------------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'ceremony',
  title text not null,
  starts_at timestamptz,
  ends_at timestamptz,
  venue_name text not null default '',
  address text not null default '',
  maps_query text not null default '',
  description text not null default '',
  photos text[] not null default '{}',
  visible boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- Linha do tempo
create table public.timeline_items (
  id uuid primary key default gen_random_uuid(),
  happened_on date,
  date_label text not null default '',
  title text not null,
  body text not null default '',
  photo_url text,
  visible boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Padrinhos
-- ---------------------------------------------------------------------
create table public.palettes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  hex text not null check (hex ~* '^#[0-9a-f]{6}$'),
  reference_images text[] not null default '{}',
  visible boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.godparent_couples (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  godfather_name text not null default '',
  godmother_name text not null default '',
  photo_url text,
  short_message text not null default '',
  palette_id uuid references public.palettes(id) on delete set null,
  dress_color_name text not null default '',
  dress_hex text not null default '#CD9699' check (dress_hex ~* '^#[0-9a-f]{6}$'),
  tie_hex text check (tie_hex is null or tie_hex ~* '^#[0-9a-f]{6}$'),
  visibility text not null default 'public' check (visibility in ('public', 'link')),
  access_token text not null default public.random_token(32),
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger godparent_couples_touch before update on public.godparent_couples
  for each row execute function public.touch_updated_at();

create table public.manuals (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null unique references public.godparent_couples(id) on delete cascade,
  personal_message text not null default '',
  dress_guidelines text not null default '',
  dress_length text not null default '',
  dress_reference_images text[] not null default '{}',
  suit_color text not null default '',
  suit_guidelines text not null default '',
  shirt text not null default '',
  shoes text not null default '',
  accessories text not null default '',
  arrival_time text not null default '',
  schedule jsonb not null default '[]'::jsonb,
  rehearsal text not null default '',
  recommendations text not null default '',
  updated_at timestamptz not null default now()
);
create trigger manuals_touch before update on public.manuals
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Convidados e RSVP
-- ---------------------------------------------------------------------
create table public.guest_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique default upper(public.random_token(6)),
  token text not null unique default public.random_token(32),
  max_people int not null default 1 check (max_people >= 1),
  children_allowed boolean not null default false,
  phone text,
  notes text not null default '',
  message text not null default '',
  responded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger guest_groups_touch before update on public.guest_groups
  for each row execute function public.touch_updated_at();

create table public.guests (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.guest_groups(id) on delete cascade,
  name text not null default '',
  is_primary boolean not null default false,
  is_companion boolean not null default false,
  is_child boolean not null default false,
  attending boolean,
  dietary text not null default '',
  notes text not null default '',
  responded_at timestamptz,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.rsvp_responses (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.guest_groups(id) on delete cascade,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Presentes, pedidos e pagamentos
-- ---------------------------------------------------------------------
create table public.gift_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sort_order int not null default 0
);

create table public.gifts (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.gift_categories(id) on delete set null,
  name text not null,
  description text not null default '',
  image_url text,
  price_cents int not null check (price_cents > 0),
  quantity int check (quantity is null or quantity >= 0),
  sold int not null default 0,
  featured boolean not null default false,
  visible boolean not null default true,
  available boolean not null default true,
  infinitepay_link text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger gifts_touch before update on public.gifts
  for each row execute function public.touch_updated_at();

create sequence public.order_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('DD' || nextval('public.order_seq')::text),
  public_token text not null unique default public.random_token(24),
  buyer_name text not null,
  buyer_email text,
  buyer_phone text,
  message text not null default '',
  anonymous boolean not null default false,
  method text not null check (method in ('pix', 'card')),
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  total_cents int not null check (total_cents > 0),
  fee_cents int not null default 0,
  net_cents int generated always as (total_cents - fee_cents) stored,
  transaction_id text,
  pix_payload text,
  guest_reported_at timestamptz,
  paid_at timestamptz,
  cancelled_at timestamptz,
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  gift_id uuid references public.gifts(id) on delete set null,
  name text not null,
  unit_price_cents int not null check (unit_price_cents > 0),
  quantity int not null check (quantity > 0),
  is_custom boolean not null default false
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete set null,
  provider text not null,
  event text not null,
  amount_cents int,
  fee_cents int,
  transaction_id text,
  actor uuid,
  raw jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Galeria, mídia, recados, FAQ, atividade, rate limit
-- ---------------------------------------------------------------------
create table public.albums (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  visible boolean not null default true,
  sort_order int not null default 0
);

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid references public.albums(id) on delete set null,
  url text not null,
  caption text not null default '',
  width int,
  height int,
  visible boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  url text not null,
  mime text,
  size_bytes int,
  width int,
  height int,
  alt text not null default '',
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  author text not null check (char_length(author) between 2 and 80),
  body text not null check (char_length(body) between 2 and 1200),
  status text not null default 'pending' check (status in ('pending', 'approved', 'hidden')),
  ip_hash text,
  created_at timestamptz not null default now()
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'Geral',
  question text not null,
  answer text not null,
  visible boolean not null default true,
  sort_order int not null default 0
);

create table public.activity_log (
  id bigint generated always as identity primary key,
  kind text not null,
  text text not null,
  ref uuid,
  created_at timestamptz not null default now()
);

create table public.rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  hits int not null default 0
);

-- ---------------------------------------------------------------------
-- Índices
-- ---------------------------------------------------------------------
create index on public.guests (group_id);
create index guests_name_norm_idx on public.guests (public.norm(name));
create index guest_groups_name_norm_idx on public.guest_groups (public.norm(name));
create index on public.gifts (category_id);
create index on public.gifts (visible, sort_order);
create index on public.orders (status, created_at desc);
create index on public.orders (created_at desc);
create index on public.order_items (order_id);
create index on public.order_items (gift_id);
create index on public.payments (order_id);
create index on public.photos (album_id, sort_order);
create index on public.messages (status, created_at desc);
create index on public.activity_log (created_at desc);
create index on public.godparent_couples (sort_order);
create index on public.timeline_items (sort_order);
create index on public.faqs (sort_order);

-- ---------------------------------------------------------------------
-- Funções de negócio
-- ---------------------------------------------------------------------

-- Rate limiting (janela fixa). Retorna true se a requisição pode seguir.
create or replace function public.rate_limit_hit(p_key text, p_limit int, p_window_seconds int)
returns boolean language plpgsql security definer set search_path = public as $$
declare r public.rate_limits;
begin
  insert into public.rate_limits as rl (key, window_start, hits) values (p_key, now(), 1)
  on conflict (key) do update set
    hits = case when rl.window_start < now() - make_interval(secs => p_window_seconds) then 1 else rl.hits + 1 end,
    window_start = case when rl.window_start < now() - make_interval(secs => p_window_seconds) then now() else rl.window_start end
  returning * into r;
  return r.hits <= p_limit;
end $$;

-- Quantidade reservada por pedidos pendentes recentes + vendidos
create or replace function public.gift_reserved(p_gift uuid) returns int
language sql stable security definer set search_path = public as $$
  select coalesce(sum(oi.quantity), 0)::int
  from public.order_items oi join public.orders o on o.id = oi.order_id
  join public.payment_settings ps on ps.id = 1
  where oi.gift_id = p_gift and o.status = 'pending'
    and o.created_at > now() - make_interval(hours => ps.order_expiration_hours);
$$;

-- Cria pedido calculando preços EXCLUSIVAMENTE a partir do banco.
-- p_items: [{"gift_id": "...", "quantity": 1}], p_custom_cents: contribuição livre
create or replace function public.place_order(
  p_buyer_name text, p_buyer_email text, p_buyer_phone text, p_message text,
  p_anonymous boolean, p_method text, p_items jsonb, p_custom_cents int
) returns public.orders
language plpgsql security definer set search_path = public as $$
declare
  v_order public.orders;
  v_item jsonb;
  v_gift public.gifts;
  v_qty int;
  v_total int := 0;
  v_left int;
begin
  if p_method not in ('pix', 'card') then raise exception 'INVALID_METHOD'; end if;
  if coalesce(p_custom_cents, 0) < 0 or coalesce(p_custom_cents, 0) > 10000000 then raise exception 'INVALID_AMOUNT'; end if;
  if jsonb_array_length(coalesce(p_items, '[]'::jsonb)) = 0 and coalesce(p_custom_cents, 0) = 0 then raise exception 'EMPTY_ORDER'; end if;
  if jsonb_array_length(coalesce(p_items, '[]'::jsonb)) > 30 then raise exception 'TOO_MANY_ITEMS'; end if;

  insert into public.orders (buyer_name, buyer_email, buyer_phone, message, anonymous, method, total_cents)
  values (p_buyer_name, nullif(p_buyer_email, ''), nullif(p_buyer_phone, ''), coalesce(p_message, ''), coalesce(p_anonymous, false), p_method, 1)
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) loop
    v_qty := greatest(1, least(50, coalesce((v_item->>'quantity')::int, 1)));
    select * into v_gift from public.gifts where id = (v_item->>'gift_id')::uuid for update;
    if not found or not v_gift.visible or not v_gift.available then raise exception 'GIFT_UNAVAILABLE'; end if;
    if v_gift.quantity is not null then
      v_left := v_gift.quantity - v_gift.sold - public.gift_reserved(v_gift.id);
      if v_left < v_qty then raise exception 'GIFT_SOLD_OUT'; end if;
    end if;
    insert into public.order_items (order_id, gift_id, name, unit_price_cents, quantity)
    values (v_order.id, v_gift.id, v_gift.name, v_gift.price_cents, v_qty);
    v_total := v_total + v_gift.price_cents * v_qty;
  end loop;

  if coalesce(p_custom_cents, 0) > 0 then
    if p_custom_cents < 1000 then raise exception 'MIN_CUSTOM_AMOUNT'; end if;
    insert into public.order_items (order_id, name, unit_price_cents, quantity, is_custom)
    values (v_order.id, 'Contribuição com valor livre', p_custom_cents, 1, true);
    v_total := v_total + p_custom_cents;
  end if;

  update public.orders set total_cents = v_total where id = v_order.id returning * into v_order;
  insert into public.payments (order_id, provider, event, amount_cents)
  values (v_order.id, p_method, 'order_created', v_total);
  insert into public.activity_log (kind, text, ref)
  values ('order', 'Novo pedido ' || v_order.code || ' (' || p_method || ') — ' || case when v_order.anonymous then 'Anônimo' else v_order.buyer_name end, v_order.id);
  return v_order;
end $$;

-- Alteração de status de pagamento (admin). Atualiza estoque vendido.
create or replace function public.set_order_status(
  p_order uuid, p_status text, p_transaction_id text default null, p_fee_cents int default null, p_note text default null
) returns public.orders
language plpgsql security definer set search_path = public as $$
declare v_old public.orders; v_new public.orders;
begin
  if not public.is_admin() and auth.role() <> 'service_role' then raise exception 'FORBIDDEN'; end if;
  if p_status not in ('pending', 'paid', 'cancelled') then raise exception 'INVALID_STATUS'; end if;
  select * into v_old from public.orders where id = p_order for update;
  if not found then raise exception 'NOT_FOUND'; end if;

  update public.orders set
    status = p_status,
    transaction_id = coalesce(nullif(p_transaction_id, ''), transaction_id),
    fee_cents = coalesce(p_fee_cents, fee_cents),
    paid_at = case when p_status = 'paid' then coalesce(paid_at, now()) else null end,
    cancelled_at = case when p_status = 'cancelled' then now() else null end,
    admin_notes = case when p_note is null then admin_notes else p_note end
  where id = p_order returning * into v_new;

  if v_old.status <> 'paid' and p_status = 'paid' then
    update public.gifts g set sold = g.sold + oi.quantity
    from public.order_items oi where oi.order_id = p_order and oi.gift_id = g.id;
  elsif v_old.status = 'paid' and p_status <> 'paid' then
    update public.gifts g set sold = greatest(0, g.sold - oi.quantity)
    from public.order_items oi where oi.order_id = p_order and oi.gift_id = g.id;
  end if;

  insert into public.payments (order_id, provider, event, amount_cents, fee_cents, transaction_id, actor)
  values (p_order, v_new.method, 'status_' || p_status, v_new.total_cents, v_new.fee_cents, v_new.transaction_id, auth.uid());
  insert into public.activity_log (kind, text, ref)
  values ('payment', 'Pedido ' || v_new.code || ' marcado como ' ||
    case p_status when 'paid' then 'confirmado' when 'cancelled' then 'cancelado' else 'pendente' end, p_order);
  return v_new;
end $$;


-- Localiza convites por código exato ou por nome (sem acentos). Retorna no máximo 5 grupos.
create or replace function public.find_invites(p_query text)
returns table (token text, name text, people int)
language sql stable security definer set search_path = public as $$
  with q as (select public.norm(trim(p_query)) as v)
  select g.token, g.name, (select count(*)::int from public.guests x where x.group_id = g.id)
  from public.guest_groups g, q
  where upper(g.code) = upper(trim(p_query))
     or (char_length(q.v) >= 4 and (
          public.norm(g.name) like '%' || q.v || '%'
          or exists (select 1 from public.guests x where x.group_id = g.id and x.name <> '' and public.norm(x.name) like '%' || q.v || '%')))
  order by (upper(g.code) = upper(trim(p_query))) desc, g.name
  limit 5;
$$;

-- Publicação: copia o rascunho e as seções para o snapshot público
create or replace function public.publish_site() returns timestamptz
language plpgsql security definer set search_path = public as $$
declare v_now timestamptz := now();
begin
  if not public.is_admin() then raise exception 'FORBIDDEN'; end if;
  update public.site_settings set
    published = jsonb_build_object(
      'config', draft,
      'sections', (select coalesce(jsonb_agg(to_jsonb(s) order by s.sort_order), '[]'::jsonb) from public.sections s)
    ),
    published_at = v_now
  where id = 1;
  insert into public.activity_log (kind, text) values ('site', 'Site publicado');
  return v_now;
end $$;

-- Conteúdo de recados recebidos -> atividade
create or replace function public.log_message() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.activity_log (kind, text, ref) values ('message', 'Novo recado de ' || new.author, new.id);
  return new;
end $$;
create trigger messages_log after insert on public.messages for each row execute function public.log_message();

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['admins','site_settings','payment_settings','sections','events','timeline_items','palettes',
    'godparent_couples','manuals','guest_groups','guests','rsvp_responses','gift_categories','gifts','orders',
    'order_items','payments','albums','photos','media','messages','faqs','activity_log','rate_limits']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "admin_all_%s" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t, t);
  end loop;
end $$;

-- Somente owners gerenciam administradores (sobrescreve política genérica)
drop policy "admin_all_admins" on public.admins;
create policy "admins_read" on public.admins for select to authenticated using (public.is_admin());
create policy "admins_owner_write" on public.admins for all to authenticated using (public.is_owner()) with check (public.is_owner());

-- Leitura pública de conteúdo publicado
create policy "public_read_settings" on public.site_settings for select to anon, authenticated using (true);
create policy "public_read_sections" on public.sections for select to anon, authenticated using (visible);
create policy "public_read_events" on public.events for select to anon, authenticated using (visible);
create policy "public_read_timeline" on public.timeline_items for select to anon, authenticated using (visible);
create policy "public_read_palettes" on public.palettes for select to anon, authenticated using (visible);
create policy "public_read_couples" on public.godparent_couples for select to anon, authenticated
  using (published and visibility = 'public');
create policy "public_read_manuals" on public.manuals for select to anon, authenticated
  using (exists (select 1 from public.godparent_couples c where c.id = couple_id and c.published and c.visibility = 'public'));
create policy "public_read_categories" on public.gift_categories for select to anon, authenticated using (true);
create policy "public_read_gifts" on public.gifts for select to anon, authenticated using (visible);
create policy "public_read_albums" on public.albums for select to anon, authenticated using (visible);
create policy "public_read_photos" on public.photos for select to anon, authenticated using (visible);
create policy "public_read_messages" on public.messages for select to anon, authenticated using (status = 'approved');
create policy "public_read_faqs" on public.faqs for select to anon, authenticated using (visible);

-- Privilégios de coluna: o público não lê rascunho, tokens nem hashes
revoke all on public.site_settings from anon;
grant select (id, published, published_at) on public.site_settings to anon;
revoke all on public.godparent_couples from anon;
grant select (id, slug, godfather_name, godmother_name, photo_url, short_message, palette_id, dress_color_name,
  dress_hex, tie_hex, visibility, published, sort_order) on public.godparent_couples to anon;
revoke all on public.messages from anon;
grant select (id, author, body, status, created_at) on public.messages to anon;
revoke all on public.guest_groups, public.guests, public.rsvp_responses, public.orders, public.order_items,
  public.payments, public.payment_settings, public.admins, public.media, public.activity_log, public.rate_limits from anon;

-- Funções: somente o servidor (service_role) cria pedidos e aplica rate limit
revoke execute on function public.place_order(text, text, text, text, boolean, text, jsonb, int) from public, anon, authenticated;
grant execute on function public.place_order(text, text, text, text, boolean, text, jsonb, int) to service_role;
revoke execute on function public.find_invites(text) from public, anon, authenticated;
grant execute on function public.find_invites(text) to service_role;
revoke execute on function public.rate_limit_hit(text, int, int) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, int, int) to service_role;
revoke execute on function public.set_order_status(uuid, text, text, int, text) from public, anon;
grant execute on function public.set_order_status(uuid, text, text, int, text) to authenticated, service_role;
revoke execute on function public.publish_site() from public, anon;
grant execute on function public.publish_site() to authenticated;

-- ---------------------------------------------------------------------
-- Storage: bucket público de leitura, escrita apenas por admins
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public) values ('media', 'media', true)
on conflict (id) do nothing;

create policy "media_public_read" on storage.objects for select to anon, authenticated using (bucket_id = 'media');
create policy "media_admin_insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
create policy "media_admin_update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
create policy "media_admin_delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());
