-- =============================================================================
-- ops-automation-schema.sql  (DEMO · synthetic · Supabase-ready PostgreSQL)
--
-- Backing schema for the Ops & AI Automation Simulator blueprints:
--   site-visit intake -> quote -> CRM/Drive handoff
--   failed membership payment -> retry -> reminder -> recovered / escalated
--   daily ops digest
--
-- Notes
--   * Static file only. Nothing in this portfolio connects to a database.
--   * Run it in a scratch Supabase project first (SQL editor or `supabase db push`).
--   * Automations (n8n / Make) should use the service role key server-side;
--     the service role bypasses RLS. Never ship that key to a browser.
--   * Multi-tenant: every row belongs to an organisation; RLS limits access to
--     members of that organisation.
-- =============================================================================

create extension if not exists pgcrypto;

-- ---------- Helpers ----------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- Tenancy ----------------------------------------------------------

create table public.organizations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 2 and 120),
  created_at  timestamptz not null default now()
);

create type public.org_role as enum ('owner', 'ops', 'sales', 'viewer');

create table public.org_members (
  org_id      uuid not null references public.organizations(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  role        public.org_role not null default 'viewer',
  created_at  timestamptz not null default now(),
  primary key (org_id, user_id)
);
create index org_members_user_idx on public.org_members (user_id);

-- Security-definer helpers so policies do not recurse into org_members' own RLS.
create or replace function public.is_org_member(p_org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.org_members m
    where m.org_id = p_org and m.user_id = (select auth.uid())
  );
$$;

create or replace function public.has_org_role(p_org uuid, p_roles public.org_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.org_members m
    where m.org_id = p_org
      and m.user_id = (select auth.uid())
      and m.role = any (p_roles)
  );
$$;

revoke all on function public.is_org_member(uuid) from public;
revoke all on function public.has_org_role(uuid, public.org_role[]) from public;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.has_org_role(uuid, public.org_role[]) to authenticated;

-- ---------- Site visit -> quote ---------------------------------------------

create table public.site_visits (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references public.organizations(id) on delete cascade,
  business_name text not null,
  contact_name  text not null,
  suburb        text not null,
  state         text not null check (state in ('NSW','VIC','QLD','SA','WA','TAS','ACT','NT')),
  service       text not null check (service in ('solar','fitout','landscape')),
  quantity      numeric(10,2) not null check (quantity > 0),
  urgency       text not null default 'standard' check (urgency in ('standard','priority','emergency')),
  notes         text,
  source        text not null default 'webhook',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index site_visits_org_created_idx on public.site_visits (org_id, created_at desc);

create table public.quotes (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references public.organizations(id) on delete cascade,
  site_visit_id uuid references public.site_visits(id) on delete set null,
  quote_number  text not null,
  subtotal      numeric(12,2) not null check (subtotal >= 0),
  gst           numeric(12,2) not null check (gst >= 0),
  total         numeric(12,2) not null check (total >= 0),
  deposit       numeric(12,2) not null check (deposit >= 0),
  currency      char(3) not null default 'AUD',
  status        text not null default 'sent' check (status in ('draft','sent','accepted','declined','expired')),
  valid_until   date not null,
  crm_deal_ref  text,
  drive_folder  text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (org_id, quote_number)
);
create index quotes_org_created_idx on public.quotes (org_id, created_at desc);
create index quotes_site_visit_idx on public.quotes (site_visit_id);

create table public.quote_line_items (
  id          uuid primary key default gen_random_uuid(),
  quote_id    uuid not null references public.quotes(id) on delete cascade,
  position    smallint not null default 0,
  label       text not null,
  detail      text,
  amount      numeric(12,2) not null
);
create index quote_line_items_quote_idx on public.quote_line_items (quote_id, position);

-- ---------- Membership payments ---------------------------------------------

create table public.members (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.organizations(id) on delete cascade,
  member_ref  text not null,                -- e.g. D-1042 (no PII needed by the automation)
  full_name   text not null,
  plan        text not null,
  email       text,
  created_at  timestamptz not null default now(),
  unique (org_id, member_ref)
);

create table public.payment_failures (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references public.organizations(id) on delete cascade,
  member_id    uuid not null references public.members(id) on delete cascade,
  amount       numeric(10,2) not null check (amount > 0),
  currency     char(3) not null default 'AUD',
  reason       text not null,
  status       text not null default 'failed' check (status in ('failed','recovered','escalated')),
  attempts     smallint not null default 0 check (attempts between 0 and 5),
  next_retry_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index payment_failures_org_status_idx on public.payment_failures (org_id, status);
create index payment_failures_member_idx on public.payment_failures (member_id);

create table public.retry_attempts (
  id                 uuid primary key default gen_random_uuid(),
  payment_failure_id uuid not null references public.payment_failures(id) on delete cascade,
  attempt_no         smallint not null check (attempt_no > 0),
  result             text not null check (result in ('approved','declined','error')),
  detail             text,
  attempted_at       timestamptz not null default now(),
  unique (payment_failure_id, attempt_no)
);

create table public.ops_alerts (
  id                 uuid primary key default gen_random_uuid(),
  org_id             uuid not null references public.organizations(id) on delete cascade,
  payment_failure_id uuid references public.payment_failures(id) on delete set null,
  channel            text not null check (channel in ('slack','email')),
  message            text not null,
  acknowledged_at    timestamptz,
  created_at         timestamptz not null default now()
);
create index ops_alerts_org_created_idx on public.ops_alerts (org_id, created_at desc);

-- ---------- Daily digest -----------------------------------------------------

create table public.daily_digests (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references public.organizations(id) on delete cascade,
  digest_date   date not null,
  quotes_count  integer not null default 0,
  pipeline_value numeric(14,2) not null default 0,
  recovered     integer not null default 0,
  escalated     integer not null default 0,
  body          text not null,
  created_at    timestamptz not null default now(),
  unique (org_id, digest_date)
);

-- ---------- updated_at triggers ---------------------------------------------

create trigger site_visits_updated_at   before update on public.site_visits
  for each row execute function public.set_updated_at();
create trigger quotes_updated_at        before update on public.quotes
  for each row execute function public.set_updated_at();
create trigger payment_failures_updated_at before update on public.payment_failures
  for each row execute function public.set_updated_at();

-- ---------- Row Level Security ----------------------------------------------

alter table public.organizations     enable row level security;
alter table public.org_members       enable row level security;
alter table public.site_visits       enable row level security;
alter table public.quotes            enable row level security;
alter table public.quote_line_items  enable row level security;
alter table public.members           enable row level security;
alter table public.payment_failures  enable row level security;
alter table public.retry_attempts    enable row level security;
alter table public.ops_alerts        enable row level security;
alter table public.daily_digests     enable row level security;

-- organizations: members can read their own orgs; writes go through service role.
create policy "orgs: members read" on public.organizations
  for select to authenticated
  using (public.is_org_member(id));

-- org_members: a user can see memberships of orgs they belong to; owners manage.
create policy "org_members: members read" on public.org_members
  for select to authenticated
  using (public.is_org_member(org_id));
create policy "org_members: owners insert" on public.org_members
  for insert to authenticated
  with check (public.has_org_role(org_id, array['owner']::public.org_role[]));
create policy "org_members: owners update" on public.org_members
  for update to authenticated
  using (public.has_org_role(org_id, array['owner']::public.org_role[]))
  with check (public.has_org_role(org_id, array['owner']::public.org_role[]));
create policy "org_members: owners delete" on public.org_members
  for delete to authenticated
  using (public.has_org_role(org_id, array['owner']::public.org_role[]));

-- site_visits / quotes: all members read; owner, ops, sales write.
create policy "site_visits: members read" on public.site_visits
  for select to authenticated using (public.is_org_member(org_id));
create policy "site_visits: sales insert" on public.site_visits
  for insert to authenticated
  with check (public.has_org_role(org_id, array['owner','ops','sales']::public.org_role[]));
create policy "site_visits: sales update" on public.site_visits
  for update to authenticated
  using (public.has_org_role(org_id, array['owner','ops','sales']::public.org_role[]))
  with check (public.has_org_role(org_id, array['owner','ops','sales']::public.org_role[]));

create policy "quotes: members read" on public.quotes
  for select to authenticated using (public.is_org_member(org_id));
create policy "quotes: sales insert" on public.quotes
  for insert to authenticated
  with check (public.has_org_role(org_id, array['owner','ops','sales']::public.org_role[]));
create policy "quotes: sales update" on public.quotes
  for update to authenticated
  using (public.has_org_role(org_id, array['owner','ops','sales']::public.org_role[]))
  with check (public.has_org_role(org_id, array['owner','ops','sales']::public.org_role[]));

create policy "quote_line_items: members read" on public.quote_line_items
  for select to authenticated
  using (exists (
    select 1 from public.quotes q
    where q.id = quote_id and public.is_org_member(q.org_id)
  ));
create policy "quote_line_items: sales write" on public.quote_line_items
  for all to authenticated
  using (exists (
    select 1 from public.quotes q
    where q.id = quote_id
      and public.has_org_role(q.org_id, array['owner','ops','sales']::public.org_role[])
  ))
  with check (exists (
    select 1 from public.quotes q
    where q.id = quote_id
      and public.has_org_role(q.org_id, array['owner','ops','sales']::public.org_role[])
  ));

-- members / payments: owner + ops only (contains personal data).
create policy "members: ops read" on public.members
  for select to authenticated
  using (public.has_org_role(org_id, array['owner','ops']::public.org_role[]));
create policy "members: ops write" on public.members
  for all to authenticated
  using (public.has_org_role(org_id, array['owner','ops']::public.org_role[]))
  with check (public.has_org_role(org_id, array['owner','ops']::public.org_role[]));

create policy "payment_failures: ops read" on public.payment_failures
  for select to authenticated
  using (public.has_org_role(org_id, array['owner','ops']::public.org_role[]));
create policy "payment_failures: ops write" on public.payment_failures
  for all to authenticated
  using (public.has_org_role(org_id, array['owner','ops']::public.org_role[]))
  with check (public.has_org_role(org_id, array['owner','ops']::public.org_role[]));

create policy "retry_attempts: ops read" on public.retry_attempts
  for select to authenticated
  using (exists (
    select 1 from public.payment_failures p
    where p.id = payment_failure_id
      and public.has_org_role(p.org_id, array['owner','ops']::public.org_role[])
  ));

create policy "ops_alerts: ops read" on public.ops_alerts
  for select to authenticated
  using (public.has_org_role(org_id, array['owner','ops']::public.org_role[]));
create policy "ops_alerts: ops acknowledge" on public.ops_alerts
  for update to authenticated
  using (public.has_org_role(org_id, array['owner','ops']::public.org_role[]))
  with check (public.has_org_role(org_id, array['owner','ops']::public.org_role[]));

create policy "daily_digests: members read" on public.daily_digests
  for select to authenticated using (public.is_org_member(org_id));

-- ---------- Table privileges (defence in depth; RLS still applies) ----------

revoke all on all tables in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
-- retry_attempts, daily_digests and organizations are written by the automation
-- (service role) only; there are intentionally no INSERT policies for them.
