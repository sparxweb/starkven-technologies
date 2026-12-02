-- STARKVEN Technologies — Minimal GRANT & RLS Alignment for public.profiles
-- Fixes 42501 ("permission denied for table profiles") for authenticated users
-- without weakening RLS or exposing customer profiles to anonymous visitors.
-- Safe and idempotent; does not modify or delete any existing customer records.

-- 1. Ensure anonymous/public roles have zero direct table privileges on public.profiles
revoke all on table public.profiles from public;
revoke all on table public.profiles from anon;

-- 2. Grant minimum required schema & table privileges to authenticated users
grant usage on schema public to authenticated;
grant select, insert, update on table public.profiles to authenticated;

-- 3. Keep Row-Level Security enabled
alter table public.profiles enable row level security;

-- 4. Scope RLS policies explicitly to authenticated using profiles.id = auth.uid()
drop policy if exists "Customers can view own profile" on public.profiles;
create policy "Customers can view own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Customers can insert own customer profile" on public.profiles;
create policy "Customers can insert own customer profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id and role = 'customer');

drop policy if exists "Customers can update own profile" on public.profiles;
create policy "Customers can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id and (role = 'customer' or public.is_admin()));
