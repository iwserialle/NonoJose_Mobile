-- Nono José wholesale: the first tables, the order rules and who can see what.
-- Follows the approved backend plan (data contract). Later migrations add
-- documents, signatures, payments, notifications, costs and the audit log.
--
-- The order rules live here, in the database, so an old app version or a bad
-- request can't break them:
--   1. Only an approved store with verified documents and signed agreements can order.
--   2. At least 50 empanadas per order, any mix (chimichurri does not count).
--   3. $2.00 per empanada, copied onto each order line.
--   4. Pickup or delivery at least 48 hours before that day opens at 11 AM.
--   5. Delivery only on the store's area route day.
--   6. Pay at checkout: confirmed once paid. Pay on delivery: confirmed at once.
--   7. Store staff can change or cancel until the cutoff; after that only admin.

create schema if not exists private;

-- ---------------------------------------------------------------- settings --

-- One row. Admin changes price, minimum and lead time here; new orders use them.
create table public.settings (
  id boolean primary key default true check (id),
  price_per_empanada_cents integer not null default 200 check (price_per_empanada_cents > 0),
  min_empanadas integer not null default 50 check (min_empanadas > 0),
  lead_time_hours integer not null default 48 check (lead_time_hours >= 0),
  open_hour integer not null default 11 check (open_hour between 0 and 23),
  time_zone text not null default 'America/Los_Angeles',
  updated_at timestamptz not null default now()
);
insert into public.settings default values;

-- ------------------------------------------------------------------ people --

create type public.user_role as enum ('store', 'rep', 'admin');

-- Every login. Created automatically when an invite creates the auth user; the
-- role comes from the invite's app metadata (users can't change that field).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'store',
  full_name text not null default '',
  email text not null default '',
  phone text,
  created_at timestamptz not null default now()
);

create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, role, full_name, email)
  values (
    new.id,
    coalesce((new.raw_app_meta_data ->> 'role')::public.user_role, 'store'),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------- delivery --

create table public.delivery_areas (
  id text primary key,
  name text not null,
  -- 0 = Sunday ... 6 = Saturday
  route_weekday smallint not null check (route_weekday between 0 and 6),
  cities text[] not null default '{}',
  zips text[] not null default '{}',
  rep_id uuid references public.profiles (id) on delete set null,
  delivery_fee_cents integer not null default 0 check (delivery_fee_cents >= 0),
  active boolean not null default true
);

-- Owner's list, 2026-11-30. Cities, ZIP codes and fees are still to come.
insert into public.delivery_areas (id, name, route_weekday) values
  ('northeast-sd', 'Northeast SD', 1),
  ('northwest-sd', 'Northwest SD', 2),
  ('south-bay', 'South Bay', 3),
  ('san-diego', 'San Diego', 4),
  ('east-county', 'East County', 5);

create table public.pickup_locations (
  id text primary key,
  name text not null,
  address text not null,
  hours text not null default '',
  active boolean not null default true
);

insert into public.pickup_locations (id, name, address, hours) values
  ('parkway-plaza', 'Parkway Plaza food court', '415 Fletcher Pkwy, El Cajon, CA 92020',
   'Mon–Sat 11 AM–8 PM, Sun 11 AM–6 PM');

-- ----------------------------------------------------------------- catalog --

create type public.product_kind as enum ('empanada', 'sauce');

create table public.products (
  id text primary key,
  name text not null,
  name_es text,
  kind public.product_kind not null,
  category text,
  description text,
  ingredients text,
  allergens text,
  photo_path text,
  price_cents integer not null check (price_cents >= 0),
  counts_toward_minimum boolean not null,
  active boolean not null default true,
  sort_order integer not null default 0
);

insert into public.products
  (id, name, name_es, kind, category, price_cents, counts_toward_minimum, active, sort_order)
values
  ('emp-beef', 'Beef', 'Carne', 'empanada', 'savory', 200, true, true, 1),
  ('emp-chicken', 'Chicken', 'Pollo', 'empanada', 'savory', 200, true, true, 2),
  ('emp-ham-cheese', 'Ham & cheese', 'Jamón y queso', 'empanada', 'savory', 200, true, true, 3),
  ('emp-spinach', 'Spinach & mozzarella', 'Espinaca y muzzarella', 'empanada', 'veggie', 200, true, true, 4),
  ('emp-mushroom', 'Mushroom', null, 'empanada', 'veggie', 200, true, true, 5),
  ('emp-mushroom-blue', 'Mushroom & blue cheese', null, 'empanada', 'veggie', 200, true, true, 6),
  ('emp-humita', 'Sweet creamy corn', 'Humita', 'empanada', 'veggie', 200, true, true, 7),
  ('emp-caprese', 'Caprese', null, 'empanada', 'veggie', 200, true, true, 8),
  ('emp-fugazzetta', 'Double cheese & onion', 'Fugazzetta', 'empanada', 'veggie', 200, true, true, 9),
  ('emp-egg-bacon-cheese', 'Egg, bacon & cheese', null, 'empanada', 'savory', 200, true, true, 10),
  ('emp-apple-pie', 'Apple pie', null, 'empanada', 'sweet', 200, true, false, 11),
  ('emp-sweet-peach', 'Sweet peach', null, 'empanada', 'sweet', 200, true, true, 12),
  ('emp-blueberry-cheese', 'Blueberry cheese', null, 'empanada', 'sweet', 200, true, true, 13),
  ('sauce-chimichurri-8oz', 'Chimichurri', '8 oz jar', 'sauce', 'sauce', 600, false, true, 14);

-- ------------------------------------------------------------------ stores --

create type public.store_status as enum ('pending', 'approved', 'paused');
create type public.store_member_role as enum ('owner', 'staff');

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  legal_name text not null,
  dba text,
  address text not null default '',
  city text not null default '',
  zip text not null default '',
  phone text,
  status public.store_status not null default 'pending',
  rep_id uuid references public.profiles (id) on delete set null,
  area_id text references public.delivery_areas (id),
  -- What the owner allows this store: 'card' = pay at checkout, 'pay_later' = pay on delivery.
  pay_options text[] not null default '{card}'
    check (pay_options <@ array['card', 'pay_later'] and cardinality(pay_options) > 0),
  -- Set by admin until the documents and signatures tables arrive.
  documents_verified_at timestamptz,
  agreements_signed_at timestamptz,
  stripe_customer_id text,
  created_at timestamptz not null default now()
);

create table public.store_members (
  store_id uuid not null references public.stores (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  member_role public.store_member_role not null default 'staff',
  primary key (store_id, user_id)
);
create index store_members_user_idx on public.store_members (user_id);

-- ------------------------------------------------------------------ orders --

create type public.fulfillment as enum ('pickup', 'delivery');
create type public.order_status as enum
  ('placed', 'confirmed', 'ready', 'out_for_delivery', 'completed', 'canceled');
create type public.payment_option as enum ('card', 'pay_later');
create type public.payment_status as enum ('unpaid', 'paid', 'refunded');

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity (start with 1001) unique,
  store_id uuid not null references public.stores (id),
  placed_by uuid references public.profiles (id) on delete set null,
  fulfillment public.fulfillment not null,
  -- The pickup or delivery day.
  fulfill_on date not null,
  area_id text references public.delivery_areas (id),
  pickup_location_id text references public.pickup_locations (id),
  -- 'placed' = waiting for card payment; 'confirmed' = paid or pay on delivery.
  status public.order_status not null default 'placed',
  payment_option public.payment_option not null,
  payment_status public.payment_status not null default 'unpaid',
  empanada_count integer not null,
  subtotal_cents integer not null,
  delivery_fee_cents integer not null default 0,
  tax_cents integer not null default 0,
  total_cents integer not null,
  stripe_payment_intent_id text,
  notes text,
  placed_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((fulfillment = 'delivery') = (area_id is not null)),
  check ((fulfillment = 'pickup') = (pickup_location_id is not null))
);
create index orders_store_idx on public.orders (store_id, fulfill_on desc);
create index orders_day_idx on public.orders (fulfill_on);

create table public.order_items (
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id text not null references public.products (id),
  quantity integer not null check (quantity > 0),
  -- Price at the time of the order, so later price changes don't rewrite it.
  unit_price_cents integer not null check (unit_price_cents >= 0),
  counts_toward_minimum boolean not null,
  primary key (order_id, product_id)
);

-- ------------------------------------------------------- access helpers --
-- In a schema the API doesn't expose. security definer so policies can call
-- them without recursing into each other's row-level security.

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

create function private.is_store_member(p_store_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.store_members where store_id = p_store_id and user_id = auth.uid()
  )
$$;

create function private.is_store_rep(p_store_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.stores where id = p_store_id and rep_id = auth.uid())
$$;

-- --------------------------------------------------------- order rules --

/** Last moment to place, change or cancel an order for `p_day` (48 h before 11 AM). */
create function public.order_deadline(p_day date) returns timestamptz
language sql stable security definer set search_path = '' as $$
  select ((p_day + make_time(s.open_hour, 0, 0)) at time zone s.time_zone)
         - make_interval(hours => s.lead_time_hours)
  from public.settings s
$$;

/** Checks an order and fills in prices; raises a plain-English error if a rule fails. */
create function private.check_order(
  p_store public.stores,
  p_fulfillment public.fulfillment,
  p_day date,
  p_lines jsonb,
  p_check_deadline boolean default true,
  out empanadas integer,
  out subtotal integer
)
language plpgsql stable security definer set search_path = '' as $$
declare
  v_settings public.settings;
  v_weekday smallint;
  v_bad text;
begin
  select * into v_settings from public.settings;

  if p_store.status <> 'approved'
     or p_store.documents_verified_at is null
     or p_store.agreements_signed_at is null then
    raise exception 'This store is not approved for ordering yet.' using errcode = 'P0001';
  end if;

  if p_check_deadline and now() >= public.order_deadline(p_day) then
    raise exception 'Orders for % close % hours before 11 AM that day.',
      to_char(p_day, 'Dy, Mon FMDD'), v_settings.lead_time_hours using errcode = 'P0001';
  end if;

  if p_fulfillment = 'delivery' then
    select route_weekday into v_weekday from public.delivery_areas
      where id = p_store.area_id and active;
    if v_weekday is null then
      raise exception 'This store has no delivery area yet.' using errcode = 'P0001';
    end if;
    if extract(dow from p_day)::smallint <> v_weekday then
      raise exception 'Delivery is only on the store''s route day.' using errcode = 'P0001';
    end if;
  end if;

  if jsonb_typeof(p_lines) is distinct from 'array' or jsonb_array_length(p_lines) = 0 then
    raise exception 'The order has no items.' using errcode = 'P0001';
  end if;

  select string_agg(coalesce(l ->> 'product_id', '?'), ', ') into v_bad
  from jsonb_array_elements(p_lines) l
  left join public.products p on p.id = l ->> 'product_id' and p.active
  where p.id is null or (l ->> 'quantity')::integer is null or (l ->> 'quantity')::integer <= 0;
  if v_bad is not null then
    raise exception 'Not available or bad quantity: %', v_bad using errcode = 'P0001';
  end if;

  if (select count(distinct l ->> 'product_id') <> count(*) from jsonb_array_elements(p_lines) l)
  then
    raise exception 'Each flavor can appear only once.' using errcode = 'P0001';
  end if;

  select
    coalesce(sum((l ->> 'quantity')::integer) filter (where p.counts_toward_minimum), 0),
    coalesce(sum((l ->> 'quantity')::integer * p.price_cents), 0)
  into empanadas, subtotal
  from jsonb_array_elements(p_lines) l
  join public.products p on p.id = l ->> 'product_id';

  if empanadas < v_settings.min_empanadas then
    raise exception 'Orders need at least % empanadas (this one has %).',
      v_settings.min_empanadas, empanadas using errcode = 'P0001';
  end if;
end $$;

create function private.write_lines(p_order_id uuid, p_lines jsonb) returns void
language sql security definer set search_path = '' as $$
  delete from public.order_items where order_id = p_order_id;
  insert into public.order_items (order_id, product_id, quantity, unit_price_cents, counts_toward_minimum)
  select p_order_id, p.id, (l ->> 'quantity')::integer, p.price_cents, p.counts_toward_minimum
  from jsonb_array_elements(p_lines) l
  join public.products p on p.id = l ->> 'product_id';
$$;

/**
 * Places an order for a store the caller belongs to.
 * p_lines: [{"product_id": "emp-beef", "quantity": 36}, ...]
 */
create function public.place_order(
  p_store_id uuid,
  p_fulfillment public.fulfillment,
  p_day date,
  p_lines jsonb,
  p_payment public.payment_option default 'card',
  p_notes text default null
) returns public.orders
language plpgsql security definer set search_path = '' as $$
declare
  v_store public.stores;
  v_check record;
  v_fee integer := 0;
  v_order public.orders;
begin
  if not (private.is_store_member(p_store_id) or private.is_admin()) then
    raise exception 'You can only order for your own store.' using errcode = '42501';
  end if;
  select * into v_store from public.stores where id = p_store_id for update;
  if not found then
    raise exception 'Store not found.' using errcode = 'P0002';
  end if;
  if not (p_payment::text = any (v_store.pay_options)) then
    raise exception 'That payment option is not set up for this store.' using errcode = 'P0001';
  end if;

  select * into v_check from private.check_order(v_store, p_fulfillment, p_day, p_lines);

  if p_fulfillment = 'delivery' then
    select delivery_fee_cents into v_fee from public.delivery_areas where id = v_store.area_id;
  end if;

  insert into public.orders (
    store_id, placed_by, fulfillment, fulfill_on, area_id, pickup_location_id, status,
    payment_option, empanada_count, subtotal_cents, delivery_fee_cents, total_cents, notes
  ) values (
    p_store_id, auth.uid(), p_fulfillment, p_day,
    case when p_fulfillment = 'delivery' then v_store.area_id end,
    case when p_fulfillment = 'pickup' then 'parkway-plaza' end,
    case when p_payment = 'pay_later' then 'confirmed' else 'placed' end::public.order_status,
    p_payment, v_check.empanadas, v_check.subtotal, v_fee, v_check.subtotal + v_fee, p_notes
  ) returning * into v_order;

  perform private.write_lines(v_order.id, p_lines);
  return v_order;
end $$;

/** Replaces an order's items. Store staff until the cutoff; admin any time before it ships. */
create function public.change_order(p_order_id uuid, p_lines jsonb) returns public.orders
language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders;
  v_store public.stores;
  v_check record;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found or not (private.is_store_member(v_order.store_id) or private.is_admin()) then
    raise exception 'Order not found.' using errcode = 'P0002';
  end if;
  if v_order.status not in ('placed', 'confirmed') then
    raise exception 'This order can no longer be changed.' using errcode = 'P0001';
  end if;
  if v_order.payment_status = 'paid' then
    raise exception 'This order is already paid. Ask the office to change it.' using errcode = 'P0001';
  end if;
  select * into v_store from public.stores where id = v_order.store_id;

  -- Admin may change after the cutoff; every other rule still applies.
  select * into v_check from private.check_order(
    v_store, v_order.fulfillment, v_order.fulfill_on, p_lines, not private.is_admin());

  perform private.write_lines(v_order.id, p_lines);
  update public.orders set
    empanada_count = v_check.empanadas,
    subtotal_cents = v_check.subtotal,
    total_cents = v_check.subtotal + delivery_fee_cents + tax_cents,
    updated_at = now()
  where id = p_order_id
  returning * into v_order;
  return v_order;
end $$;

/** Cancels an order. Store staff until the cutoff; after that only admin. */
create function public.cancel_order(p_order_id uuid) returns public.orders
language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found or not (private.is_store_member(v_order.store_id) or private.is_admin()) then
    raise exception 'Order not found.' using errcode = 'P0002';
  end if;
  if v_order.status in ('completed', 'canceled') then
    raise exception 'This order is already %.', v_order.status using errcode = 'P0001';
  end if;
  if not private.is_admin() and now() >= public.order_deadline(v_order.fulfill_on) then
    raise exception 'Changes for this day have closed. Call the office to cancel.'
      using errcode = 'P0001';
  end if;
  update public.orders set status = 'canceled', updated_at = now()
  where id = p_order_id returning * into v_order;
  return v_order;
end $$;

-- --------------------------------------------------- row-level security --

alter table public.settings enable row level security;
alter table public.profiles enable row level security;
alter table public.delivery_areas enable row level security;
alter table public.pickup_locations enable row level security;
alter table public.products enable row level security;
alter table public.stores enable row level security;
alter table public.store_members enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Shared reference data: anyone signed in reads it; only admin changes it.
create policy "signed in can read" on public.settings for select to authenticated using (true);
create policy "admin changes" on public.settings for update to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy "signed in can read" on public.delivery_areas for select to authenticated using (true);
create policy "admin changes" on public.delivery_areas for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy "signed in can read" on public.pickup_locations for select to authenticated using (true);
create policy "admin changes" on public.pickup_locations for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy "signed in can read" on public.products for select to authenticated using (true);
create policy "admin changes" on public.products for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

-- Profiles: yourself, and admin sees everyone. Role changes are admin-only.
create policy "read own or admin" on public.profiles for select to authenticated
  using (id = auth.uid() or private.is_admin());
create policy "admin changes" on public.profiles for update to authenticated
  using (private.is_admin()) with check (private.is_admin());

-- Stores: members see their store, reps see stores assigned to them, admin sees all.
create policy "members, rep or admin read" on public.stores for select to authenticated
  using (private.is_store_member(id) or rep_id = auth.uid() or private.is_admin());
create policy "admin changes" on public.stores for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy "own membership or admin read" on public.store_members for select to authenticated
  using (user_id = auth.uid() or private.is_admin());
create policy "admin changes" on public.store_members for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

-- Orders: read by the store's people, its rep and admin. Stores write only
-- through place_order / change_order / cancel_order; admin can update directly
-- (mark paid, ready, out for delivery, completed).
create policy "store, rep or admin read" on public.orders for select to authenticated
  using (private.is_store_member(store_id) or private.is_store_rep(store_id) or private.is_admin());
create policy "admin updates" on public.orders for update to authenticated
  using (private.is_admin()) with check (private.is_admin());

create policy "store, rep or admin read" on public.order_items for select to authenticated
  using (exists (
    select 1 from public.orders o where o.id = order_id
      and (private.is_store_member(o.store_id) or private.is_store_rep(o.store_id) or private.is_admin())
  ));

-- ------------------------------------------------------------- grants --

revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
revoke all on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated;

revoke all on all tables in schema public from anon;
grant select on all tables in schema public to authenticated;
grant update on public.settings, public.profiles, public.orders to authenticated;
grant insert, update, delete on public.delivery_areas, public.pickup_locations, public.products,
  public.stores, public.store_members to authenticated;

revoke execute on function public.place_order, public.change_order, public.cancel_order,
  public.order_deadline from public, anon;
grant execute on function public.place_order, public.change_order, public.cancel_order,
  public.order_deadline to authenticated;
