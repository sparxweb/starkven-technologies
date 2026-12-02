-- STARKVEN Technologies — Phase 8 Regional & Display Preferences
-- Safely extends existing public.profiles table without modifying existing customer records.

alter table public.profiles
  add column if not exists country_code text not null default 'IN',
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

create index if not exists idx_profiles_country_code on public.profiles(country_code);
create index if not exists idx_profiles_preferred_currency on public.profiles(preferred_currency);
