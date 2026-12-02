-- STARKVEN Technologies — Idempotent Complete Profiles & Regional Preferences Migration
-- Safe to run on a fresh database or an existing database without losing any user records.

create extension if not exists "pgcrypto";

-- 1. Create public.profiles if it does not exist yet
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  business_name text not null default '',
  phone text not null default '',
  website_url text not null default '',
  country_code text not null default 'IN',
  country_name text not null default 'India',
  preferred_language text not null default 'en',
  preferred_currency text not null default 'INR',
  timezone text not null default 'Asia/Kolkata',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Ensure all regional columns exist if public.profiles was created earlier
alter table public.profiles
  add column if not exists country_code text not null default 'IN',
  add column if not exists country_name text not null default 'India',
  add column if not exists preferred_language text not null default 'en',
  add column if not exists preferred_currency text not null default 'INR',
  add column if not exists timezone text not null default 'Asia/Kolkata';

alter table public.profiles
  drop constraint if exists profiles_preferred_language_check;

alter table public.profiles
  add constraint profiles_preferred_language_check
  check (
    preferred_language in (
      'en', 'hi', 'ar', 'fr', 'es', 'de', 'ja',
      'en-US', 'en-GB', 'pt-BR', 'zh-CN', 'ko',
      'it', 'nl', 'ru', 'tr', 'id', 'vi', 'th'
    )
  );

alter table public.profiles
  drop constraint if exists profiles_preferred_currency_check;

alter table public.profiles
  add constraint profiles_preferred_currency_check
  check (
    preferred_currency in ('INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'CAD', 'AUD', 'JPY')
  );

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_country_code on public.profiles(country_code);
create index if not exists idx_profiles_preferred_currency on public.profiles(preferred_currency);

-- 3. Backfill existing auth.users rows idempotently so pre-migration users have a profile
insert into public.profiles (id, email, full_name, business_name, role)
select
  u.id,
  coalesce(u.email, ''),
  coalesce(u.raw_user_meta_data ->> 'full_name', ''),
  coalesce(u.raw_user_meta_data ->> 'business_name', ''),
  'customer'
from auth.users u
on conflict (id) do nothing;

-- 4. Security triggers & RLS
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

alter table public.profiles enable row level security;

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
