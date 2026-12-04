-- =============================================================================
-- booking-storefront-schema.sql  (DEMO · synthetic · Supabase-ready PostgreSQL)
--
-- Backing schema for POC #2 (Booking & Multi-Branch Storefront):
--   studio: services, trainers, bookings, reminder queue/log
--   storefront: branches, products, per-branch stock, orders, low-stock alerts
--   CMS: membership plans, announcement banner, activity log
--
-- Notes
--   * Static file only. Nothing in this portfolio connects to a database.
--   * Run it in a scratch Supabase project first.
--   * Public storefront reads (published products, stock, plans, banner) are
--     allowed to the anon role; every write is staff-only or goes through the
--     service role (n8n / Make / server code). Never ship the service key to a browser.
--   * Public booking creation should happen server-side (service role). The
--     browser only needs available slots, exposed via public.taken_slots(),
--     which returns times and never any personal data.
-- =============================================================================

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- Tenancy ----------------------------------------------------------

create table public.organizations (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 2 and 120),
  created_at timestamptz not null default now()
);

create type public.org_role as enum ('owner', 'manager', 'staff', 'viewer');

create table public.org_members (
  org_id     uuid not null references public.organizations(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  role       public.org_role not null default 'viewer',
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);
create index org_members_user_idx on public.org_members (user_id);

create or replace function public.has_org_role(p_org uuid, p_roles public.org_role[])
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.org_members m
    where m.org_id = p_org and m.user_id = (select auth.uid()) and m.role = any (p_roles)
  );
$$;
create or replace function public.is_org_member(p_org uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.org_members m
    where m.org_id = p_org and m.user_id = (select auth.uid())
  );
$$;
revoke all on function public.has_org_role(uuid, public.org_role[]) from public;
revoke all on function public.is_org_member(uuid) from public;
grant execute on function public.has_org_role(uuid, public.org_role[]) to authenticated;
grant execute on function public.is_org_member(uuid) to authenticated;

-- ---------- Studio: services, trainers, bookings ----------------------------

create table public.services (
  id        uuid primary key default gen_random_uuid(),
  org_id    uuid not null references public.organizations(id) on delete cascade,
  name      text not null,
  minutes   smallint not null check (minutes between 15 and 240),
  price     numeric(8,2) not null default 0 check (price >= 0),
  active    boolean not null default true
);
create index services_org_idx on public.services (org_id);

create table public.trainers (
  id       uuid primary key default gen_random_uuid(),
  org_id   uuid not null references public.organizations(id) on delete cascade,
  name     text not null,
  focus    text,
  active   boolean not null default true
);
create index trainers_org_idx on public.trainers (org_id);

create table public.bookings (
  id             uuid primary key default gen_random_uuid(),
  org_id         uuid not null references public.organizations(id) on delete cascade,
  service_id     uuid not null references public.services(id),
  trainer_id     uuid not null references public.trainers(id),
  starts_at      timestamptz not null,
  ends_at        timestamptz not null,
  customer_name  text not null,
  customer_email text not null,
  customer_phone text not null,
  note           text check (char_length(note) <= 200),
  plan_interest  text,
  status         text not null default 'confirmed' check (status in ('confirmed','cancelled','completed','no_show')),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (ends_at > starts_at)
);
-- One confirmed booking per trainer per start time.
create unique index bookings_trainer_slot_uq on public.bookings (trainer_id, starts_at) where status = 'confirmed';
create index bookings_org_start_idx on public.bookings (org_id, starts_at);

create type public.reminder_kind as enum ('email_24h', 'sms_2h', 'followup');

create table public.booking_reminders (
  id         uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  kind       public.reminder_kind not null,
  send_at    timestamptz not null,
  status     text not null default 'queued' check (status in ('queued','sent','skipped','failed')),
  sent_at    timestamptz,
  unique (booking_id, kind)
);
create index booking_reminders_due_idx on public.booking_reminders (send_at) where status = 'queued';

-- Slots that are already taken, with no personal data. Safe for anon.
create or replace function public.taken_slots(p_trainer uuid, p_from timestamptz, p_to timestamptz)
returns table (starts_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select b.starts_at
  from public.bookings b
  where b.trainer_id = p_trainer
    and b.status = 'confirmed'
    and b.starts_at >= p_from
    and b.starts_at < p_to;
$$;
revoke all on function public.taken_slots(uuid, timestamptz, timestamptz) from public;
grant execute on function public.taken_slots(uuid, timestamptz, timestamptz) to anon, authenticated;

-- ---------- Storefront: branches, products, stock, orders -------------------

create table public.branches (
  id       uuid primary key default gen_random_uuid(),
  org_id   uuid not null references public.organizations(id) on delete cascade,
  name     text not null,
  address  text not null,
  hours    text not null,
  active   boolean not null default true
);
create index branches_org_idx on public.branches (org_id);

create table public.products (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references public.organizations(id) on delete cascade,
  name       text not null check (char_length(name) between 2 and 120),
  category   text not null,
  price      numeric(8,2) not null check (price >= 0),
  visible    boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (org_id, name)
);
create index products_org_visible_idx on public.products (org_id, visible, category);

create table public.branch_stock (
  product_id          uuid not null references public.products(id) on delete cascade,
  branch_id           uuid not null references public.branches(id) on delete cascade,
  quantity            integer not null default 0 check (quantity >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  updated_at          timestamptz not null default now(),
  primary key (product_id, branch_id)
);
create index branch_stock_branch_idx on public.branch_stock (branch_id);

create table public.orders (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.organizations(id) on delete cascade,
  branch_id   uuid not null references public.branches(id),
  customer    text not null,
  fulfilment  text not null check (fulfilment in ('pickup','delivery')),
  subtotal    numeric(10,2) not null check (subtotal >= 0),
  tax         numeric(10,2) not null check (tax >= 0),
  delivery    numeric(10,2) not null default 0 check (delivery >= 0),
  total       numeric(10,2) not null check (total >= 0),
  payment_status text not null default 'not_collected' check (payment_status in ('not_collected','paid','refunded')),
  created_at  timestamptz not null default now()
);
create index orders_org_created_idx on public.orders (org_id, created_at desc);

create table public.order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  product_id  uuid references public.products(id) on delete set null,
  name        text not null,
  qty         integer not null check (qty > 0),
  unit_price  numeric(8,2) not null check (unit_price >= 0)
);
create index order_items_order_idx on public.order_items (order_id);

create table public.low_stock_alerts (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references public.organizations(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  branch_id  uuid references public.branches(id) on delete set null,
  message    text not null,
  created_at timestamptz not null default now()
);
create index low_stock_alerts_org_idx on public.low_stock_alerts (org_id, created_at desc);

-- Rows at or below their threshold (used by the hourly automation).
create view public.low_stock_view with (security_invoker = true) as
select p.org_id, p.id as product_id, p.name as product_name, b.id as branch_id, b.name as branch_name,
       s.quantity, s.low_stock_threshold
from public.branch_stock s
join public.products p on p.id = s.product_id
join public.branches b on b.id = s.branch_id
where p.visible and s.quantity <= s.low_stock_threshold;

-- ---------- CMS content & activity -------------------------------------------

create table public.membership_plans (
  id        uuid primary key default gen_random_uuid(),
  org_id    uuid not null references public.organizations(id) on delete cascade,
  name      text not null check (char_length(name) between 2 and 30),
  price     numeric(8,2) not null check (price >= 0),
  perks     text[] not null default '{}' check (cardinality(perks) <= 6),
  featured  boolean not null default false,
  position  smallint not null default 0
);
create index membership_plans_org_idx on public.membership_plans (org_id, position);

create table public.site_banner (
  org_id    uuid primary key references public.organizations(id) on delete cascade,
  text      text not null default '' check (char_length(text) <= 140),
  visible   boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.activity_log (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references public.organizations(id) on delete cascade,
  actor      uuid references auth.users(id) on delete set null,
  kind       text not null check (kind in ('booking','store','cms','alert','system')),
  message    text not null,
  created_at timestamptz not null default now()
);
create index activity_log_org_idx on public.activity_log (org_id, created_at desc);

-- ---------- updated_at triggers ---------------------------------------------

create trigger bookings_updated_at before update on public.bookings for each row execute function public.set_updated_at();
create trigger products_updated_at before update on public.products for each row execute function public.set_updated_at();
create trigger branch_stock_updated_at before update on public.branch_stock for each row execute function public.set_updated_at();
create trigger site_banner_updated_at before update on public.site_banner for each row execute function public.set_updated_at();

-- ---------- Row Level Security ----------------------------------------------

alter table public.organizations     enable row level security;
alter table public.org_members       enable row level security;
alter table public.services          enable row level security;
alter table public.trainers          enable row level security;
alter table public.bookings          enable row level security;
alter table public.booking_reminders enable row level security;
alter table public.branches          enable row level security;
alter table public.products          enable row level security;
alter table public.branch_stock      enable row level security;
alter table public.orders            enable row level security;
alter table public.order_items       enable row level security;
alter table public.low_stock_alerts  enable row level security;
alter table public.membership_plans  enable row level security;
alter table public.site_banner       enable row level security;
alter table public.activity_log      enable row level security;

create policy "orgs: members read" on public.organizations for select to authenticated using (public.is_org_member(id));
create policy "org_members: members read" on public.org_members for select to authenticated using (public.is_org_member(org_id));
create policy "org_members: owners write" on public.org_members for all to authenticated
  using (public.has_org_role(org_id, array['owner']::public.org_role[]))
  with check (public.has_org_role(org_id, array['owner']::public.org_role[]));

-- Public storefront / landing content: readable by anyone.
create policy "services: public read active" on public.services for select to anon, authenticated using (active);
create policy "trainers: public read active" on public.trainers for select to anon, authenticated using (active);
create policy "branches: public read active" on public.branches for select to anon, authenticated using (active);
create policy "products: public read visible" on public.products for select to anon, authenticated using (visible);
create policy "branch_stock: public read visible" on public.branch_stock for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.visible));
create policy "plans: public read" on public.membership_plans for select to anon, authenticated using (true);
create policy "banner: public read visible" on public.site_banner for select to anon, authenticated using (visible);

-- Staff management of content (owner / manager).
create policy "services: managers write" on public.services for all to authenticated
  using (public.has_org_role(org_id, array['owner','manager']::public.org_role[]))
  with check (public.has_org_role(org_id, array['owner','manager']::public.org_role[]));
create policy "trainers: managers write" on public.trainers for all to authenticated
  using (public.has_org_role(org_id, array['owner','manager']::public.org_role[]))
  with check (public.has_org_role(org_id, array['owner','manager']::public.org_role[]));
create policy "branches: managers write" on public.branches for all to authenticated
  using (public.has_org_role(org_id, array['owner','manager']::public.org_role[]))
  with check (public.has_org_role(org_id, array['owner','manager']::public.org_role[]));
create policy "products: managers write" on public.products for all to authenticated
  using (public.has_org_role(org_id, array['owner','manager']::public.org_role[]))
  with check (public.has_org_role(org_id, array['owner','manager']::public.org_role[]));
create policy "plans: managers write" on public.membership_plans for all to authenticated
  using (public.has_org_role(org_id, array['owner','manager']::public.org_role[]))
  with check (public.has_org_role(org_id, array['owner','manager']::public.org_role[]));
create policy "banner: managers write" on public.site_banner for all to authenticated
  using (public.has_org_role(org_id, array['owner','manager']::public.org_role[]))
  with check (public.has_org_role(org_id, array['owner','manager']::public.org_role[]));
create policy "banner: staff read all" on public.site_banner for select to authenticated using (public.is_org_member(org_id));

create policy "branch_stock: staff update" on public.branch_stock for all to authenticated
  using (exists (select 1 from public.branches b where b.id = branch_id and public.has_org_role(b.org_id, array['owner','manager','staff']::public.org_role[])))
  with check (exists (select 1 from public.branches b where b.id = branch_id and public.has_org_role(b.org_id, array['owner','manager','staff']::public.org_role[])));

-- Personal data: staff only. Bookings/orders are created server-side (service role).
create policy "bookings: staff read" on public.bookings for select to authenticated
  using (public.has_org_role(org_id, array['owner','manager','staff']::public.org_role[]));
create policy "bookings: staff update" on public.bookings for update to authenticated
  using (public.has_org_role(org_id, array['owner','manager','staff']::public.org_role[]))
  with check (public.has_org_role(org_id, array['owner','manager','staff']::public.org_role[]));
create policy "reminders: staff read" on public.booking_reminders for select to authenticated
  using (exists (select 1 from public.bookings b where b.id = booking_id and public.has_org_role(b.org_id, array['owner','manager','staff']::public.org_role[])));
create policy "orders: staff read" on public.orders for select to authenticated
  using (public.has_org_role(org_id, array['owner','manager','staff']::public.org_role[]));
create policy "order_items: staff read" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and public.has_org_role(o.org_id, array['owner','manager','staff']::public.org_role[])));
create policy "alerts: staff read" on public.low_stock_alerts for select to authenticated
  using (public.has_org_role(org_id, array['owner','manager','staff']::public.org_role[]));
create policy "activity: members read" on public.activity_log for select to authenticated using (public.is_org_member(org_id));

-- ---------- Table privileges (defence in depth; RLS still applies) ----------

revoke all on all tables in schema public from anon;
grant select on public.services, public.trainers, public.branches, public.products,
                public.branch_stock, public.membership_plans, public.site_banner to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
-- bookings, booking_reminders, orders, order_items, low_stock_alerts and activity_log
-- have no INSERT policies on purpose: the automation / server code writes them with the service role.
