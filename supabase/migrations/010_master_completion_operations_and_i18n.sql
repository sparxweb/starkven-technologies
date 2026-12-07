-- STARKVEN Technologies — Migration 010: Master Completion (Milestones, Leads, Notifications, Gateways & i18n)
-- Strictly additive, idempotent SQL migration. Preserves all existing data, triggers, roles, and RLS policies.
-- Review and execute manually in Supabase SQL Editor during scheduled migration window.

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. EXPAND PROFILES REGIONAL PREFERENCES CONSTRAINTS (29 languages & 23 currencies)
-- ============================================================================
alter table public.profiles
  drop constraint if exists profiles_preferred_language_check;

alter table public.profiles
  add constraint profiles_preferred_language_check
  check (
    preferred_language in (
      'en', 'en-US', 'en-GB', 'fr', 'ar', 'es', 'de', 'ja',
      'pt', 'pt-BR', 'it', 'nl', 'hi', 'ur', 'bn', 'ta', 'te',
      'zh-CN', 'zh-TW', 'ko', 'ru', 'tr', 'id', 'ms', 'th',
      'vi', 'pl', 'uk', 'fa', 'sw'
    )
  );

alter table public.profiles
  drop constraint if exists profiles_preferred_currency_check;

alter table public.profiles
  add constraint profiles_preferred_currency_check
  check (
    preferred_currency in (
      'INR', 'USD', 'AED', 'EUR', 'GBP', 'SAR', 'QAR', 'KWD', 'BHD', 'OMR',
      'CAD', 'AUD', 'SGD', 'MYR', 'JPY', 'CNY', 'CHF', 'NZD', 'ZAR', 'KRW',
      'BDT', 'PKR', 'NPR'
    )
  );

-- ============================================================================
-- 2. CONTACT ENQUIRIES / LEADS TABLE
-- ============================================================================
create table if not exists public.contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references auth.users(id) on delete set null,
  full_name text not null,
  business_name text not null default '',
  email text not null,
  phone text not null default '',
  service text not null,
  estimated_budget text not null default '',
  package_interested text not null default '',
  website_url text not null default '',
  preferred_contact text not null default 'Email',
  message text not null,
  source_page text not null default '/contact',
  preferred_language text not null default 'en',
  status text not null default 'new'
    check (status in ('new', 'contacted', 'qualified', 'converted', 'archived')),
  admin_notes text not null default '',
  dedupe_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_contact_enquiries_status_created
  on public.contact_enquiries(status, created_at desc);
create index if not exists idx_contact_enquiries_email_dedupe
  on public.contact_enquiries(lower(email), dedupe_hash, created_at desc);

drop trigger if exists trg_contact_enquiries_updated_at on public.contact_enquiries;
create trigger trg_contact_enquiries_updated_at
  before update on public.contact_enquiries
  for each row execute function public.set_updated_at();

revoke all on table public.contact_enquiries from public, anon, authenticated;
grant select, update on table public.contact_enquiries to authenticated;

alter table public.contact_enquiries enable row level security;

drop policy if exists "Admins manage contact enquiries" on public.contact_enquiries;
create policy "Admins manage contact enquiries"
  on public.contact_enquiries for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 3. QUOTATION LIFECYCLE EXTENSIONS (Customer Approval / Expiry)
-- ============================================================================
alter table public.quotation_requests
  add column if not exists customer_decision text check (customer_decision in ('approved', 'rejected')),
  add column if not exists customer_decision_note text not null default '',
  add column if not exists customer_decided_at timestamptz;

-- ============================================================================
-- 4. PROJECTS, MILESTONES, CHECKLIST ITEMS & ADMIN-ONLY INTERNAL NOTES
-- ============================================================================
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  project_ref text not null unique,
  quotation_id uuid not null unique references public.quotation_requests(id) on delete restrict,
  customer_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  package_id text,
  package_name text not null default 'Custom Scope Only',
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'under_review', 'completed', 'on_hold', 'cancelled')),
  customer_summary text not null default '',
  start_date date,
  target_end_date date,
  completed_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_customer_created on public.projects(customer_id, created_at desc);
create index if not exists idx_projects_status on public.projects(status);

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

create table if not exists public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  customer_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) >= 2),
  description text not null default '',
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'under_review', 'completed', 'blocked')),
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high', 'critical')),
  start_date date,
  due_date date,
  completed_at timestamptz,
  sort_order integer not null default 0,
  customer_visible_update text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_project_milestones_project on public.project_milestones(project_id, sort_order, created_at);
create index if not exists idx_project_milestones_customer on public.project_milestones(customer_id, due_date);

drop trigger if exists trg_project_milestones_updated_at on public.project_milestones;
create trigger trg_project_milestones_updated_at
  before update on public.project_milestones
  for each row execute function public.set_updated_at();

create table if not exists public.project_milestone_items (
  id uuid primary key default gen_random_uuid(),
  milestone_id uuid not null references public.project_milestones(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  customer_id uuid not null references auth.users(id) on delete cascade,
  label text not null check (char_length(trim(label)) >= 1),
  is_completed boolean not null default false,
  completed_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_milestone_items_milestone on public.project_milestone_items(milestone_id, sort_order, created_at);

drop trigger if exists trg_project_milestone_items_updated_at on public.project_milestone_items;
create trigger trg_project_milestone_items_updated_at
  before update on public.project_milestone_items
  for each row execute function public.set_updated_at();

-- Strictly admin-only internal notes (customers have ZERO access at DB RLS level)
create table if not exists public.project_internal_notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  author_id uuid references auth.users(id) on delete set null,
  note text not null check (char_length(trim(note)) > 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_project_internal_notes_project on public.project_internal_notes(project_id, created_at desc);

-- Immutable project & operational activity history (internal rows hidden from customers via RLS)
create table if not exists public.project_activity_logs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  milestone_id uuid references public.project_milestones(id) on delete set null,
  customer_id uuid not null references auth.users(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  actor_role text not null check (actor_role in ('admin', 'customer', 'system')),
  event_type text not null,
  summary text not null,
  is_internal boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_project_activity_project on public.project_activity_logs(project_id, created_at desc);

-- RLS & Minimal Grants for Project Entities
revoke all on table public.projects from public, anon, authenticated;
revoke all on table public.project_milestones from public, anon, authenticated;
revoke all on table public.project_milestone_items from public, anon, authenticated;
revoke all on table public.project_internal_notes from public, anon, authenticated;
revoke all on table public.project_activity_logs from public, anon, authenticated;

grant select, insert, update, delete on table public.projects to authenticated;
grant select, insert, update, delete on table public.project_milestones to authenticated;
grant select, insert, update, delete on table public.project_milestone_items to authenticated;
grant select, insert, update, delete on table public.project_internal_notes to authenticated;
grant select, insert on table public.project_activity_logs to authenticated;

alter table public.projects enable row level security;
alter table public.project_milestones enable row level security;
alter table public.project_milestone_items enable row level security;
alter table public.project_internal_notes enable row level security;
alter table public.project_activity_logs enable row level security;

drop policy if exists "Customers view own projects or admins view all" on public.projects;
create policy "Customers view own projects or admins view all"
  on public.projects for select
  to authenticated
  using (auth.uid() = customer_id or public.is_admin());

drop policy if exists "Admins manage projects" on public.projects;
create policy "Admins manage projects"
  on public.projects for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Customers view own project milestones or admins view all" on public.project_milestones;
create policy "Customers view own project milestones or admins view all"
  on public.project_milestones for select
  to authenticated
  using (auth.uid() = customer_id or public.is_admin());

drop policy if exists "Admins manage project milestones" on public.project_milestones;
create policy "Admins manage project milestones"
  on public.project_milestones for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Customers view own milestone items or admins view all" on public.project_milestone_items;
create policy "Customers view own milestone items or admins view all"
  on public.project_milestone_items for select
  to authenticated
  using (auth.uid() = customer_id or public.is_admin());

drop policy if exists "Admins manage milestone items" on public.project_milestone_items;
create policy "Admins manage milestone items"
  on public.project_milestone_items for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins manage project internal notes" on public.project_internal_notes;
create policy "Admins manage project internal notes"
  on public.project_internal_notes for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Customers view non-internal activity or admins view all" on public.project_activity_logs;
create policy "Customers view non-internal activity or admins view all"
  on public.project_activity_logs for select
  to authenticated
  using (public.is_admin() or (auth.uid() = customer_id and is_internal = false));

drop policy if exists "Admins insert project activity logs" on public.project_activity_logs;
create policy "Admins insert project activity logs"
  on public.project_activity_logs for insert
  to authenticated
  with check (public.is_admin());

-- ============================================================================
-- 5. CUSTOMER & ADMIN NOTIFICATIONS
-- ============================================================================
alter table public.customer_notifications
  add column if not exists event_type text not null default 'general',
  add column if not exists href text;

create table if not exists public.admin_notifications (
  id uuid primary key default gen_random_uuid(),
  event_type text not null default 'general',
  title text not null,
  body text not null,
  entity_type text,
  entity_id text,
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_notifications_created
  on public.admin_notifications(read_at, created_at desc);

revoke all on table public.admin_notifications from public, anon, authenticated;
grant select, insert, update on table public.admin_notifications to authenticated;

alter table public.admin_notifications enable row level security;

drop policy if exists "Admins manage admin notifications" on public.admin_notifications;
create policy "Admins manage admin notifications"
  on public.admin_notifications for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 6. PAYMENT GATEWAY EVENTS (Verified Signed Webhook Deduplication)
-- ============================================================================
create table if not exists public.payment_gateway_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_event_id text not null unique,
  quotation_id uuid references public.quotation_requests(id) on delete set null,
  customer_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  amount_inr integer check (amount_inr is null or amount_inr >= 0),
  currency text not null default 'INR',
  status text not null check (status in ('received', 'verified', 'ignored', 'failed')),
  payload_summary jsonb not null default '{}'::jsonb,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_payment_gateway_events_quote
  on public.payment_gateway_events(quotation_id, created_at desc);

revoke all on table public.payment_gateway_events from public, anon, authenticated;
grant select on table public.payment_gateway_events to authenticated;

alter table public.payment_gateway_events enable row level security;

drop policy if exists "Admins view payment gateway events" on public.payment_gateway_events;
create policy "Admins view payment gateway events"
  on public.payment_gateway_events for select
  to authenticated
  using (public.is_admin());

-- ============================================================================
-- 7. DYNAMIC CONTENT TRANSLATIONS (Database Localization Without Overwriting Source)
-- ============================================================================
create table if not exists public.content_translations (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_key text not null,
  locale text not null,
  source_locale text not null default 'en',
  source_hash text not null default '',
  source_snapshot jsonb not null default '{}'::jsonb,
  translated_json jsonb not null default '{}'::jsonb,
  status text not null default 'draft'
    check (status in ('complete_reviewed', 'machine_translated_review', 'partial', 'draft')),
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (entity_type, entity_key, locale)
);

create index if not exists idx_content_translations_lookup
  on public.content_translations(entity_type, locale, status);

drop trigger if exists trg_content_translations_updated_at on public.content_translations;
create trigger trg_content_translations_updated_at
  before update on public.content_translations
  for each row execute function public.set_updated_at();

revoke all on table public.content_translations from public, anon, authenticated;
grant select on table public.content_translations to anon, authenticated;
grant insert, update, delete on table public.content_translations to authenticated;

alter table public.content_translations enable row level security;

drop policy if exists "Public reads reviewed content translations" on public.content_translations;
create policy "Public reads reviewed content translations"
  on public.content_translations for select
  to anon, authenticated
  using (
    status in ('complete_reviewed', 'machine_translated_review', 'partial')
    or public.is_admin()
  );

drop policy if exists "Admins manage content translations" on public.content_translations;
create policy "Admins manage content translations"
  on public.content_translations for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 8. SECURE RPCs: CUSTOMER QUOTATION DECISION & ADMIN PROJECT CREATION
-- ============================================================================
create or replace function public.customer_respond_quotation(
  p_quotation_id uuid,
  p_decision text,
  p_note text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_quote public.quotation_requests%rowtype;
  v_prev_status text;
  v_next_status text;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  if p_decision not in ('approved', 'rejected') then
    raise exception 'Decision must be approved or rejected.';
  end if;

  select * into v_quote
  from public.quotation_requests
  where id = p_quotation_id
    and customer_id = v_uid
  for update;

  if not found then
    raise exception 'Quotation not found.';
  end if;

  if v_quote.payment_status in ('paid', 'verified_paid') or v_quote.status = 'paid' then
    raise exception 'Paid quotations cannot be modified.';
  end if;

  if v_quote.status in ('cancelled', 'EXPIRED') then
    raise exception 'Cancelled or expired quotations cannot be updated.';
  end if;

  if v_quote.quote_valid_until is not null and v_quote.quote_valid_until < current_date then
    update public.quotation_requests
    set status = 'EXPIRED', updated_at = now()
    where id = p_quotation_id;
    raise exception 'This quotation has expired.';
  end if;

  v_prev_status := v_quote.status;
  v_next_status := case when p_decision = 'approved' then 'APPROVED' else 'REJECTED' end;

  update public.quotation_requests
  set
    status = v_next_status,
    customer_decision = p_decision,
    customer_decision_note = trim(coalesce(p_note, '')),
    customer_decided_at = now(),
    updated_at = now()
  where id = p_quotation_id
  returning * into v_quote;

  insert into public.quotation_status_history (
    quotation_id, actor_id, actor_role, previous_status, new_status,
    is_internal, note
  )
  values (
    p_quotation_id,
    v_uid,
    'customer',
    v_prev_status,
    v_next_status,
    false,
    case
      when p_decision = 'approved' then 'Customer approved quotation scope.'
      else 'Customer declined quotation: ' || coalesce(nullif(trim(p_note), ''), 'No reason provided.')
    end
  );

  return jsonb_build_object('quotation', to_jsonb(v_quote));
end;
$$;

revoke all on function public.customer_respond_quotation(uuid, text, text) from public, anon;
grant execute on function public.customer_respond_quotation(uuid, text, text) to authenticated;

create or replace function public.admin_create_project_from_quotation(
  p_quotation_id uuid,
  p_title text default null,
  p_start_date date default current_date,
  p_target_end_date date default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_quote public.quotation_requests%rowtype;
  v_existing public.projects%rowtype;
  v_project public.projects%rowtype;
  v_pkg_id text;
  v_pkg_name text;
  v_project_ref text;
begin
  if not public.is_admin() and coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' then
    raise exception 'Admin authorization required.';
  end if;

  select * into v_quote
  from public.quotation_requests
  where id = p_quotation_id
  for update;

  if not found then
    raise exception 'Quotation not found.';
  end if;

  if v_quote.customer_id is null then
    raise exception 'Quotation must belong to a verified registered customer before creating a project.';
  end if;

  if v_quote.status = 'cancelled' or v_quote.status = 'REJECTED' or v_quote.status = 'EXPIRED' then
    raise exception 'Cannot create a project from a cancelled, rejected, or expired quotation.';
  end if;

  if v_quote.payment_status not in ('paid', 'verified_paid') and v_quote.status <> 'paid' then
    raise exception 'Verified payment confirmation is required before creating a delivery project.';
  end if;

  select * into v_existing
  from public.projects
  where quotation_id = p_quotation_id
  limit 1;

  if found then
    return jsonb_build_object('duplicate', true, 'project', to_jsonb(v_existing));
  end if;

  v_pkg_id := nullif(trim(coalesce(v_quote.project_json->>'package_id', '')), '');
  v_pkg_name := coalesce(nullif(trim(v_quote.project_json->>'package_name'), ''), 'Custom Scope Only');
  v_project_ref := 'SVP-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.projects (
    project_ref,
    quotation_id,
    customer_id,
    title,
    package_id,
    package_name,
    status,
    start_date,
    target_end_date,
    created_by
  )
  values (
    v_project_ref,
    p_quotation_id,
    v_quote.customer_id,
    coalesce(nullif(trim(p_title), ''), v_pkg_name || ' — ' || v_quote.quote_ref),
    v_pkg_id,
    v_pkg_name,
    'not_started',
    p_start_date,
    p_target_end_date,
    v_uid
  )
  returning * into v_project;

  insert into public.project_activity_logs (
    project_id, customer_id, actor_id, actor_role, event_type, summary, is_internal
  )
  values (
    v_project.id, v_quote.customer_id, v_uid, coalesce(case when v_uid is null then 'system' else 'admin' end, 'admin'),
    'project_created',
    'Delivery project created from confirmed quotation ' || v_quote.quote_ref || '.',
    false
  );

  return jsonb_build_object('duplicate', false, 'project', to_jsonb(v_project));
end;
$$;

revoke all on function public.admin_create_project_from_quotation(uuid, text, date, date) from public, anon;
grant execute on function public.admin_create_project_from_quotation(uuid, text, date, date) to authenticated;

notify pgrst, 'reload schema';
