create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

create type public.user_role as enum ('customer', 'employee', 'admin');
create type public.product_status as enum ('draft', 'published', 'archived');
create type public.product_condition as enum ('new', 'used', 'test');
create type public.filter_input_type as enum ('text', 'single', 'multiple', 'number', 'range', 'boolean', 'color');
create type public.order_status as enum ('pending_payment', 'paid', 'preparing', 'shipped', 'delivered', 'cancelled', 'refunded');
create type public.review_status as enum ('pending', 'published', 'rejected');
create type public.newsletter_status as enum ('pending', 'confirmed', 'unsubscribed');

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  role public.user_role not null default 'customer',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  logo_path text,
  description text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  seo_title text,
  seo_description text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id),
  category_id uuid not null references public.categories(id),
  name text not null,
  slug text not null unique,
  description text not null default '',
  advice text,
  condition public.product_condition not null default 'new',
  status public.product_status not null default 'draft',
  featured boolean not null default false,
  gender text,
  discipline text,
  level text,
  model_year integer,
  color text,
  waist_mm numeric(6,2),
  radius_m numeric(6,2),
  bindings_included boolean not null default false,
  seo_title text,
  seo_description text,
  publish_at timestamptz,
  unpublish_at timestamptz,
  archived_at timestamptz,
  popularity_score integer not null default 0,
  search_vector tsvector generated always as (
    to_tsvector('french', coalesce(name, '') || ' ' || coalesce(description, '') || ' ' || coalesce(discipline, ''))
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text not null unique,
  label text not null,
  length_cm numeric(6,2),
  size_label text,
  price_cents integer not null check (price_cents >= 0),
  compare_at_price_cents integer check (compare_at_price_cents is null or compare_at_price_cents >= price_cents),
  stock integer not null default 0 check (stock >= 0),
  reserved_stock integer not null default 0 check (reserved_stock >= 0 and reserved_stock <= stock),
  weight_grams integer check (weight_grams is null or weight_grams >= 0),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  variant_id uuid references public.product_variants(id) on delete cascade,
  storage_path text not null,
  alt_text text not null default '',
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  width integer,
  height integer,
  created_at timestamptz not null default now()
);
create unique index product_images_one_primary on public.product_images(product_id) where is_primary;

create table public.filters (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  label text not null,
  input_type public.filter_input_type not null,
  unit text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.filter_options (
  id uuid primary key default gen_random_uuid(),
  filter_id uuid not null references public.filters(id) on delete cascade,
  label text not null,
  value text not null,
  color_hex text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  unique(filter_id, value)
);

create table public.category_filters (
  category_id uuid not null references public.categories(id) on delete cascade,
  filter_id uuid not null references public.filters(id) on delete cascade,
  is_required boolean not null default false,
  sort_order integer not null default 0,
  primary key(category_id, filter_id)
);

create table public.product_filter_values (
  product_id uuid not null references public.products(id) on delete cascade,
  filter_id uuid not null references public.filters(id) on delete cascade,
  option_id uuid references public.filter_options(id) on delete cascade,
  value_text text,
  value_number numeric,
  value_boolean boolean,
  created_at timestamptz not null default now(),
  check (
    num_nonnulls(option_id, value_text, value_number, value_boolean) = 1
  ),
  unique(product_id, filter_id, option_id, value_text, value_number, value_boolean)
);

create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text unique,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value integer not null check (discount_value > 0),
  minimum_order_cents integer not null default 0,
  usage_limit integer,
  usage_count integer not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.promotion_targets (
  promotion_id uuid not null references public.promotions(id) on delete cascade,
  product_id uuid references public.products(id) on delete cascade,
  category_id uuid references public.categories(id) on delete cascade,
  brand_id uuid references public.brands(id) on delete cascade,
  check (num_nonnulls(product_id, category_id, brand_id) = 1),
  unique nulls not distinct(promotion_id, product_id, category_id, brand_id)
);

create table public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  guest_token_hash text,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (user_id is not null or guest_token_hash is not null)
);

create table public.cart_items (
  cart_id uuid not null references public.carts(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  quantity integer not null check (quantity between 1 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key(cart_id, variant_id)
);

create sequence public.order_number_seq start 1000;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  user_id uuid references public.users(id) on delete set null,
  guest_email text,
  guest_access_token_hash text,
  status public.order_status not null default 'pending_payment',
  stripe_payment_intent_id text unique,
  subtotal_cents integer not null check (subtotal_cents >= 0),
  discount_cents integer not null default 0 check (discount_cents >= 0),
  shipping_cents integer not null default 0 check (shipping_cents >= 0),
  total_cents integer not null check (total_cents >= 0),
  currency text not null default 'eur',
  promotion_id uuid references public.promotions(id) on delete set null,
  shipping_address jsonb not null,
  billing_address jsonb,
  paid_at timestamptz,
  confirmation_email_sent_at timestamptz,
  shipped_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (user_id is not null or guest_email is not null)
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  variant_label text not null,
  sku text not null,
  image_path text,
  unit_price_cents integer not null check (unit_price_cents >= 0),
  quantity integer not null check (quantity > 0),
  total_cents integer not null check (total_cents = unit_price_cents * quantity)
);

create table public.inventory_reservations (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id),
  quantity integer not null check (quantity > 0),
  expires_at timestamptz not null,
  released_at timestamptz,
  consumed_at timestamptz,
  unique(order_id, variant_id)
);

create table public.wishlist (
  user_id uuid not null references public.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(user_id, product_id)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  order_item_id uuid not null unique references public.order_items(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  title text,
  body text not null,
  status public.review_status not null default 'pending',
  moderated_by uuid references public.users(id) on delete set null,
  moderated_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.settings (
  key text primary key,
  value jsonb not null,
  is_public boolean not null default false,
  updated_by uuid references public.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table public.banners (
  id uuid primary key default gen_random_uuid(),
  slot text not null,
  title text not null,
  body text,
  image_path text,
  cta_label text,
  cta_href text,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  sort_order integer not null default 0
);

create table public.newsletter (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  status public.newsletter_status not null default 'pending',
  confirmation_token text unique,
  consented_at timestamptz not null,
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);

create index products_brand_idx on public.products(brand_id);
create index products_category_idx on public.products(category_id);
create index products_publication_idx on public.products(status, publish_at, unpublish_at);
create index products_search_idx on public.products using gin(search_vector);
create index products_name_trgm_idx on public.products using gin(name gin_trgm_ops);
create index product_variants_price_idx on public.product_variants(price_cents);
create index product_variants_stock_idx on public.product_variants(stock, reserved_stock);
create index product_filter_values_lookup_idx on public.product_filter_values(filter_id, option_id, value_number);
create index orders_user_idx on public.orders(user_id, created_at desc);
create index orders_status_idx on public.orders(status, created_at desc);
create index reservations_expiry_idx on public.inventory_reservations(expires_at) where released_at is null and consumed_at is null;
create index reviews_product_idx on public.reviews(product_id, status, created_at desc);

create or replace function public.has_role(required_roles public.user_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role = any(required_roles) and is_active
  );
$$;

create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users(id, email, full_name)
  values(new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users for each row execute procedure public.handle_new_auth_user();

create or replace function public.current_user_role()
returns public.user_role language sql stable security definer set search_path = public as $$
  select role from public.users where id = auth.uid() and is_active;
$$;

create or replace function public.create_pending_order(
  p_user_id uuid,
  p_guest_email text,
  p_shipping_address jsonb,
  p_lines jsonb
)
returns table(order_id uuid, total_cents integer, order_number text)
language plpgsql security definer set search_path = public as $$
declare
  v_order_id uuid := gen_random_uuid();
  v_order_number text := 'SDF-' || to_char(now(), 'YYMMDD') || '-' || lpad(nextval('public.order_number_seq')::text, 5, '0');
  v_subtotal integer := 0;
  v_shipping integer := 0;
  v_free_from integer := 10000;
  v_flat_rate integer := 790;
  line record;
  variant_row record;
begin
  if p_user_id is null and nullif(trim(p_guest_email), '') is null then
    raise exception 'customer_required';
  end if;
  if jsonb_array_length(p_lines) = 0 then
    raise exception 'empty_order';
  end if;

  insert into public.orders(
    id, number, user_id, guest_email, status, subtotal_cents,
    shipping_cents, total_cents, shipping_address
  ) values (
    v_order_id, v_order_number, p_user_id, lower(p_guest_email),
    'pending_payment', 0, 0, 0, p_shipping_address
  );

  for line in
    select * from jsonb_to_recordset(p_lines) as x(variant_id uuid, quantity integer)
  loop
    if line.quantity is null or line.quantity < 1 or line.quantity > 10 then
      raise exception 'invalid_quantity';
    end if;

    select
      v.id, v.product_id, v.sku, v.label, v.price_cents, v.stock, v.reserved_stock,
      p.name as product_name,
      (select storage_path from public.product_images i where i.product_id = p.id order by i.is_primary desc, i.sort_order limit 1) as image_path
    into variant_row
    from public.product_variants v
    join public.products p on p.id = v.product_id
    where v.id = line.variant_id and v.is_active and p.status = 'published'
    for update of v;

    if not found or variant_row.stock - variant_row.reserved_stock < line.quantity then
      raise exception 'insufficient_stock';
    end if;

    v_subtotal := v_subtotal + variant_row.price_cents * line.quantity;
    insert into public.order_items(
      order_id, product_id, variant_id, product_name, variant_label, sku,
      image_path, unit_price_cents, quantity, total_cents
    ) values (
      v_order_id, variant_row.product_id, variant_row.id, variant_row.product_name,
      variant_row.label, variant_row.sku, variant_row.image_path,
      variant_row.price_cents, line.quantity, variant_row.price_cents * line.quantity
    );
    insert into public.inventory_reservations(order_id, variant_id, quantity, expires_at)
    values(v_order_id, variant_row.id, line.quantity, now() + interval '30 minutes');
    update public.product_variants
    set reserved_stock = reserved_stock + line.quantity, updated_at = now()
    where id = variant_row.id;
  end loop;

  select
    coalesce((value->>'free_from_cents')::integer, 10000),
    coalesce((value->>'flat_rate_cents')::integer, 790)
  into v_free_from, v_flat_rate
  from public.settings where key = 'shipping';

  v_shipping := case when v_subtotal >= coalesce(v_free_from, 10000) then 0 else coalesce(v_flat_rate, 790) end;
  update public.orders
  set subtotal_cents = v_subtotal, shipping_cents = v_shipping,
      total_cents = v_subtotal + v_shipping, updated_at = now()
  where id = v_order_id;

  return query select v_order_id, v_subtotal + v_shipping, v_order_number;
exception when others then
  raise;
end;
$$;

create or replace function public.release_order_by_id(p_order_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare reservation record;
begin
  for reservation in
    select * from public.inventory_reservations
    where order_id = p_order_id and released_at is null and consumed_at is null
    for update
  loop
    update public.product_variants
    set reserved_stock = greatest(0, reserved_stock - reservation.quantity), updated_at = now()
    where id = reservation.variant_id;
    update public.inventory_reservations set released_at = now() where id = reservation.id;
  end loop;
  update public.orders set status = 'cancelled', updated_at = now()
  where id = p_order_id and status = 'pending_payment';
end;
$$;

create or replace function public.finalize_paid_order(p_payment_intent_id text)
returns void language plpgsql security definer set search_path = public as $$
declare reservation record;
begin
  update public.orders
  set status = 'paid', paid_at = now(), updated_at = now()
  where stripe_payment_intent_id = p_payment_intent_id and status = 'pending_payment';

  for reservation in
    select r.* from public.inventory_reservations r
    join public.orders o on o.id = r.order_id
    where o.stripe_payment_intent_id = p_payment_intent_id
      and r.released_at is null and r.consumed_at is null
    for update
  loop
    update public.product_variants
    set stock = stock - reservation.quantity,
        reserved_stock = reserved_stock - reservation.quantity,
        updated_at = now()
    where id = reservation.variant_id
      and stock >= reservation.quantity
      and reserved_stock >= reservation.quantity;
    update public.inventory_reservations set consumed_at = now() where id = reservation.id;
  end loop;
end;
$$;

create or replace function public.release_order_reservation(p_payment_intent_id text)
returns void language plpgsql security definer set search_path = public as $$
declare reservation record;
begin
  for reservation in
    select r.* from public.inventory_reservations r
    join public.orders o on o.id = r.order_id
    where o.stripe_payment_intent_id = p_payment_intent_id
      and r.released_at is null and r.consumed_at is null
    for update
  loop
    update public.product_variants
    set reserved_stock = greatest(0, reserved_stock - reservation.quantity),
        updated_at = now()
    where id = reservation.variant_id;
    update public.inventory_reservations set released_at = now() where id = reservation.id;
  end loop;
end;
$$;

create or replace function public.release_expired_reservations()
returns integer language plpgsql security definer set search_path = public as $$
declare
  expired_order record;
  released_count integer := 0;
begin
  for expired_order in
    select o.id
    from public.orders o
    where o.status = 'pending_payment'
      and exists (
        select 1 from public.inventory_reservations r
        where r.order_id = o.id
          and r.expires_at <= now()
          and r.released_at is null
          and r.consumed_at is null
      )
    for update skip locked
  loop
    perform public.release_order_by_id(expired_order.id);
    update public.orders set status = 'canceled', updated_at = now() where id = expired_order.id;
    released_count := released_count + 1;
  end loop;
  return released_count;
end;
$$;

alter table public.users enable row level security;
alter table public.brands enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.filters enable row level security;
alter table public.filter_options enable row level security;
alter table public.category_filters enable row level security;
alter table public.product_filter_values enable row level security;
alter table public.promotions enable row level security;
alter table public.promotion_targets enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.inventory_reservations enable row level security;
alter table public.wishlist enable row level security;
alter table public.reviews enable row level security;
alter table public.settings enable row level security;
alter table public.banners enable row level security;
alter table public.newsletter enable row level security;
alter table public.audit_logs enable row level security;

create policy "public reads active brands" on public.brands for select using (is_active);
create policy "public reads active categories" on public.categories for select using (is_active);
create policy "public reads published products" on public.products for select using (
  status = 'published'
  and coalesce(publish_at, '-infinity'::timestamptz) <= now()
  and coalesce(unpublish_at, 'infinity'::timestamptz) > now()
);
create policy "public reads active variants" on public.product_variants for select using (
  is_active and exists(select 1 from public.products p where p.id = product_id and p.status = 'published')
);
create policy "public reads product images" on public.product_images for select using (true);
create policy "public reads filters" on public.filters for select using (is_active);
create policy "public reads filter options" on public.filter_options for select using (is_active);
create policy "public reads category filters" on public.category_filters for select using (true);
create policy "public reads product filter values" on public.product_filter_values for select using (true);
create policy "public reads active promotions" on public.promotions for select using (is_active and coalesce(starts_at, '-infinity'::timestamptz) <= now() and coalesce(ends_at, 'infinity'::timestamptz) > now());
create policy "public reads promotion targets" on public.promotion_targets for select using (true);
create policy "public reads published reviews" on public.reviews for select using (status = 'published');
create policy "public reads active banners" on public.banners for select using (is_active and coalesce(starts_at, '-infinity'::timestamptz) <= now() and coalesce(ends_at, 'infinity'::timestamptz) > now());
create policy "public reads public settings" on public.settings for select using (is_public);

create policy "users read own profile" on public.users for select using (id = auth.uid());
create policy "users update own profile" on public.users for update using (id = auth.uid()) with check (id = auth.uid() and role = public.current_user_role());
create policy "users manage own carts" on public.carts for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "users manage own cart items" on public.cart_items for all using (exists(select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid())) with check (exists(select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()));
create policy "users read own orders" on public.orders for select using (user_id = auth.uid());
create policy "users read own order items" on public.order_items for select using (exists(select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "users manage wishlist" on public.wishlist for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "verified buyers create reviews" on public.reviews for insert with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where oi.id = order_item_id and oi.product_id = product_id and o.user_id = auth.uid() and o.status = 'delivered'
  )
);

create policy "staff manage catalog" on public.products for all using (public.has_role(array['employee','admin']::public.user_role[])) with check (public.has_role(array['employee','admin']::public.user_role[]));
create policy "staff manage variants" on public.product_variants for all using (public.has_role(array['employee','admin']::public.user_role[])) with check (public.has_role(array['employee','admin']::public.user_role[]));
create policy "staff manage images" on public.product_images for all using (public.has_role(array['employee','admin']::public.user_role[])) with check (public.has_role(array['employee','admin']::public.user_role[]));
create policy "staff manage orders" on public.orders for all using (public.has_role(array['employee','admin']::public.user_role[])) with check (public.has_role(array['employee','admin']::public.user_role[]));
create policy "staff manage order items" on public.order_items for all using (public.has_role(array['employee','admin']::public.user_role[])) with check (public.has_role(array['employee','admin']::public.user_role[]));
create policy "staff moderate reviews" on public.reviews for update using (public.has_role(array['employee','admin']::public.user_role[])) with check (public.has_role(array['employee','admin']::public.user_role[]));

create policy "admins manage users" on public.users for all using (public.has_role(array['admin']::public.user_role[])) with check (public.has_role(array['admin']::public.user_role[]));
create policy "admins manage brands" on public.brands for all using (public.has_role(array['admin']::public.user_role[])) with check (public.has_role(array['admin']::public.user_role[]));
create policy "admins manage categories" on public.categories for all using (public.has_role(array['admin']::public.user_role[])) with check (public.has_role(array['admin']::public.user_role[]));
create policy "admins manage filters" on public.filters for all using (public.has_role(array['admin']::public.user_role[])) with check (public.has_role(array['admin']::public.user_role[]));
create policy "admins manage filter options" on public.filter_options for all using (public.has_role(array['admin']::public.user_role[])) with check (public.has_role(array['admin']::public.user_role[]));
create policy "admins manage category filters" on public.category_filters for all using (public.has_role(array['admin']::public.user_role[])) with check (public.has_role(array['admin']::public.user_role[]));
create policy "staff manage product filter values" on public.product_filter_values for all using (public.has_role(array['employee','admin']::public.user_role[])) with check (public.has_role(array['employee','admin']::public.user_role[]));
create policy "admins manage promotions" on public.promotions for all using (public.has_role(array['admin']::public.user_role[])) with check (public.has_role(array['admin']::public.user_role[]));
create policy "admins manage promotion targets" on public.promotion_targets for all using (public.has_role(array['admin']::public.user_role[])) with check (public.has_role(array['admin']::public.user_role[]));
create policy "admins manage settings" on public.settings for all using (public.has_role(array['admin']::public.user_role[])) with check (public.has_role(array['admin']::public.user_role[]));
create policy "admins manage banners" on public.banners for all using (public.has_role(array['admin']::public.user_role[])) with check (public.has_role(array['admin']::public.user_role[]));
create policy "admins read newsletter" on public.newsletter for select using (public.has_role(array['admin']::public.user_role[]));
create policy "admins read audit logs" on public.audit_logs for select using (public.has_role(array['admin']::public.user_role[]));

revoke all on function public.create_pending_order(uuid, text, jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.release_order_by_id(uuid) from public, anon, authenticated;
revoke all on function public.finalize_paid_order(text) from public, anon, authenticated;
revoke all on function public.release_order_reservation(text) from public, anon, authenticated;
revoke all on function public.release_expired_reservations() from public, anon, authenticated;
grant execute on function public.create_pending_order(uuid, text, jsonb, jsonb) to service_role;
grant execute on function public.release_order_by_id(uuid) to service_role;
grant execute on function public.finalize_paid_order(text) to service_role;
grant execute on function public.release_order_reservation(text) to service_role;
grant execute on function public.release_expired_reservations() to service_role;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 10485760, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict(id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "public reads product storage" on storage.objects for select using (bucket_id = 'product-images');
create policy "staff uploads product images" on storage.objects for insert with check (bucket_id = 'product-images' and public.has_role(array['employee','admin']::public.user_role[]));
create policy "staff updates product images" on storage.objects for update using (bucket_id = 'product-images' and public.has_role(array['employee','admin']::public.user_role[]));
create policy "staff deletes product images" on storage.objects for delete using (bucket_id = 'product-images' and public.has_role(array['employee','admin']::public.user_role[]));
