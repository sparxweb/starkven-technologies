-- STARKVEN Technologies — Phase 3 Customer Portal & Authentication Schema
-- Run this migration in your Supabase SQL Editor or via `supabase db push`.

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. PROFILES TABLE (1-to-1 with auth.users)
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  business_name text not null default '',
  phone text not null default '',
  website_url text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role);

-- ============================================================================
-- 2. PROJECT REQUESTS TABLE
-- ============================================================================
create table if not exists public.project_requests (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  package_id text,
  package_name text,
  status text not null default 'submitted'
    check (status in ('draft', 'submitted', 'under_review', 'quoted', 'approved', 'rejected')),
  setup_fee_inr integer not null default 0 check (setup_fee_inr >= 0),
  monthly_fee_inr integer not null default 0 check (monthly_fee_inr >= 0),
  ad_budget_inr integer not null default 0 check (ad_budget_inr >= 0),
  ad_budget_note text not null default '',
  requires_custom_quotation boolean not null default false,
  business_name text not null default '',
  phone text not null default '',
  website_url text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_project_requests_customer_id on public.project_requests(customer_id);
create index if not exists idx_project_requests_status on public.project_requests(status);
create index if not exists idx_project_requests_created_at on public.project_requests(created_at desc);

-- ============================================================================
-- 3. PROJECT REQUEST ITEMS TABLE (Selected custom requirements)
-- ============================================================================
create table if not exists public.project_request_items (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.project_requests(id) on delete cascade,
  customer_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  item_key text not null,
  item_label text not null,
  pricing_status text not null check (pricing_status in ('included', 'requires_quotation')),
  setup_fee_inr integer,
  monthly_fee_inr integer,
  created_at timestamptz not null default now()
);

create index if not exists idx_project_request_items_request_id on public.project_request_items(request_id);
create index if not exists idx_project_request_items_customer_id on public.project_request_items(customer_id);

-- ============================================================================
-- 4. PROJECT REQUEST NOTES TABLE (Customer & STARKVEN communication log)
-- ============================================================================
create table if not exists public.project_request_notes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.project_requests(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  author_role text not null check (author_role in ('customer', 'admin')),
  body text not null check (char_length(trim(body)) > 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_project_request_notes_request_id on public.project_request_notes(request_id);

-- ============================================================================
-- 5. CUSTOMER NOTIFICATIONS TABLE
-- ============================================================================
create table if not exists public.customer_notifications (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_customer_notifications_customer_id
  on public.customer_notifications(customer_id, created_at desc);

-- ============================================================================
-- 6. SECURITY FUNCTIONS & TRIGGERS
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_project_requests_updated_at on public.project_requests;
create trigger trg_project_requests_updated_at
  before update on public.project_requests
  for each row execute function public.set_updated_at();

-- Automatically provision a customer profile on auth.users insert.
-- Role is ALWAYS forced to 'customer' regardless of client metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, business_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'business_name', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Prevent customers from escalating their own role via UPDATE.
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' then
      raise exception 'Role changes are restricted to server-side administration.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_profile_role_escalation on public.profiles;
create trigger trg_prevent_profile_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_profile_role_escalation();

-- Helper for future Admin policies
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ============================================================================
-- 7. ROW-LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.project_requests enable row level security;
alter table public.project_request_items enable row level security;
alter table public.project_request_notes enable row level security;
alter table public.customer_notifications enable row level security;

-- Profiles
drop policy if exists "Customers can view own profile" on public.profiles;
create policy "Customers can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Customers can insert own customer profile" on public.profiles;
create policy "Customers can insert own customer profile"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'customer');

drop policy if exists "Customers can update own profile" on public.profiles;
create policy "Customers can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = 'customer');

-- Project Requests
drop policy if exists "Customers can view own project requests" on public.project_requests;
create policy "Customers can view own project requests"
  on public.project_requests for select
  using (auth.uid() = customer_id or public.is_admin());

drop policy if exists "Customers can create own project requests" on public.project_requests;
create policy "Customers can create own project requests"
  on public.project_requests for insert
  with check (auth.uid() = customer_id and status in ('draft', 'submitted'));

drop policy if exists "Customers can update own draft requests" on public.project_requests;
create policy "Customers can update own draft requests"
  on public.project_requests for update
  using (auth.uid() = customer_id and status = 'draft')
  with check (auth.uid() = customer_id and status in ('draft', 'submitted'));

drop policy if exists "Admins can update project requests" on public.project_requests;
create policy "Admins can update project requests"
  on public.project_requests for update
  using (public.is_admin())
  with check (public.is_admin());

-- Project Request Items
drop policy if exists "Customers can view own request items" on public.project_request_items;
create policy "Customers can view own request items"
  on public.project_request_items for select
  using (auth.uid() = customer_id or public.is_admin());

drop policy if exists "Customers can insert own request items" on public.project_request_items;
create policy "Customers can insert own request items"
  on public.project_request_items for insert
  with check (
    auth.uid() = customer_id
    and exists (
      select 1 from public.project_requests pr
      where pr.id = request_id and pr.customer_id = auth.uid()
    )
  );

-- Project Request Notes
drop policy if exists "Customers can view notes on own requests" on public.project_request_notes;
create policy "Customers can view notes on own requests"
  on public.project_request_notes for select
  using (
    exists (
      select 1 from public.project_requests pr
      where pr.id = request_id and (pr.customer_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "Customers can add notes to own requests" on public.project_request_notes;
create policy "Customers can add notes to own requests"
  on public.project_request_notes for insert
  with check (
    auth.uid() = author_id
    and author_role = 'customer'
    and exists (
      select 1 from public.project_requests pr
      where pr.id = request_id and pr.customer_id = auth.uid()
    )
  );

-- Customer Notifications
drop policy if exists "Customers can view own notifications" on public.customer_notifications;
create policy "Customers can view own notifications"
  on public.customer_notifications for select
  using (auth.uid() = customer_id or public.is_admin());

drop policy if exists "Customers can mark own notifications read" on public.customer_notifications;
create policy "Customers can mark own notifications read"
  on public.customer_notifications for update
  using (auth.uid() = customer_id)
  with check (auth.uid() = customer_id);

-- ============================================================================
-- 8. MINIMAL TABLE GRANTS FOR AUTHENTICATED CUSTOMERS
-- ============================================================================
grant usage on schema public to authenticated;
grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update on table public.project_requests to authenticated;
grant select, insert on table public.project_request_items to authenticated;
grant select, insert on table public.project_request_notes to authenticated;
grant select, update on table public.customer_notifications to authenticated;
