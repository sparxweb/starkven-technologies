-- STARKVEN Technologies - Phase 2-6 Service Marketplace & Quotation Management
-- Additive, idempotent migration. Does NOT modify or delete existing profiles,
-- project_requests, project_request_items, customer_notifications, or auth records.
-- Dependencies (already created in 001/003): pgcrypto, public.set_updated_at(), public.is_admin().

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. SERVICE CATEGORIES
-- ============================================================================
create table if not exists public.service_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_service_categories_updated_at on public.service_categories;
create trigger trg_service_categories_updated_at
  before update on public.service_categories
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 2. SERVICE CATALOG (Canonical prices stored in INR)
-- ============================================================================
create table if not exists public.service_catalog (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.service_categories(id) on delete restrict,
  slug text not null unique,
  name text not null,
  description text not null default '',
  billing_type text not null check (billing_type in ('one_time', 'monthly')),
  starting_price_inr integer not null check (starting_price_inr >= 0),
  unit_label text not null default 'project',
  allow_quantity boolean not null default false,
  is_custom_quote_possible boolean not null default true,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_service_catalog_category on public.service_catalog(category_id, sort_order);
create index if not exists idx_service_catalog_active on public.service_catalog(is_active);

drop trigger if exists trg_service_catalog_updated_at on public.service_catalog;
create trigger trg_service_catalog_updated_at
  before update on public.service_catalog
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 3. SERVICE OPTIONS & OPTIONAL EXTRAS
-- ============================================================================
create table if not exists public.service_options (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.service_catalog(id) on delete cascade,
  option_key text not null,
  label text not null,
  field_type text not null check (field_type in ('select', 'number', 'boolean', 'text', 'multiselect')),
  choices_json jsonb not null default '[]'::jsonb,
  price_delta_inr integer not null default 0 check (price_delta_inr >= 0),
  is_optional_extra boolean not null default false,
  is_required boolean not null default false,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (service_id, option_key)
);

create index if not exists idx_service_options_service on public.service_options(service_id, sort_order);

drop trigger if exists trg_service_options_updated_at on public.service_options;
create trigger trg_service_options_updated_at
  before update on public.service_options
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 4. QUOTATION REQUESTS (Canonical INR + Exchange-Rate Snapshot)
-- ============================================================================
create table if not exists public.quotation_requests (
  id uuid primary key default gen_random_uuid(),
  quote_ref text not null unique,
  customer_id uuid references auth.users(id) on delete set null,
  is_guest boolean not null default false,
  status text not null default 'PENDING_REVIEW'
    check (status in ('PENDING_REVIEW', 'UNDER_DISCUSSION', 'QUOTATION_SENT', 'APPROVED', 'REJECTED', 'EXPIRED')),
  currency_code text not null default 'INR',
  exchange_rate numeric(14, 6) not null default 1.000000 check (exchange_rate > 0),
  rate_source text,
  rate_timestamp timestamptz,
  is_rate_available boolean not null default true,
  one_time_subtotal_inr integer not null default 0 check (one_time_subtotal_inr >= 0),
  monthly_subtotal_inr integer not null default 0 check (monthly_subtotal_inr >= 0),
  extras_one_time_inr integer not null default 0 check (extras_one_time_inr >= 0),
  extras_monthly_inr integer not null default 0 check (extras_monthly_inr >= 0),
  discount_inr integer not null default 0 check (discount_inr >= 0),
  tax_inr integer not null default 0 check (tax_inr >= 0),
  first_month_total_inr integer not null default 0 check (first_month_total_inr >= 0),
  ongoing_monthly_total_inr integer not null default 0 check (ongoing_monthly_total_inr >= 0),
  admin_adjusted_one_time_inr integer check (admin_adjusted_one_time_inr is null or admin_adjusted_one_time_inr >= 0),
  admin_adjusted_monthly_inr integer check (admin_adjusted_monthly_inr is null or admin_adjusted_monthly_inr >= 0),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'verified_paid')),
  contact_json jsonb not null default '{}'::jsonb,
  business_json jsonb not null default '{}'::jsonb,
  project_json jsonb not null default '{}'::jsonb,
  budget_json jsonb not null default '{}'::jsonb,
  quote_valid_until date,
  idempotency_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_quotation_owner_or_guest check (customer_id is not null or is_guest = true)
);

create index if not exists idx_quotation_requests_customer on public.quotation_requests(customer_id, created_at desc);
create index if not exists idx_quotation_requests_status on public.quotation_requests(status, created_at desc);

-- Separate table for guest access token hashes (zero anon/authenticated access)
create table if not exists public.quotation_guest_tokens (
  quotation_id uuid primary key references public.quotation_requests(id) on delete cascade,
  token_hash text not null unique check (char_length(token_hash) = 64),
  created_at timestamptz not null default now()
);

drop trigger if exists trg_quotation_requests_updated_at on public.quotation_requests;
create trigger trg_quotation_requests_updated_at
  before update on public.quotation_requests
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 5. QUOTATION ITEMS (Immutable Snapshot of Selected Service & Price)
-- ============================================================================
create table if not exists public.quotation_items (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references public.quotation_requests(id) on delete cascade,
  service_id uuid references public.service_catalog(id) on delete set null,
  service_slug_snapshot text not null,
  service_name text not null,
  service_description text not null default '',
  billing_type text not null check (billing_type in ('one_time', 'monthly')),
  quantity integer not null default 1 check (quantity >= 1 and quantity <= 100),
  unit_price_inr integer not null check (unit_price_inr >= 0),
  extras_total_inr integer not null default 0 check (extras_total_inr >= 0),
  line_total_inr integer not null check (line_total_inr >= 0),
  configuration_json jsonb not null default '{}'::jsonb,
  extras_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_quotation_items_quotation on public.quotation_items(quotation_id);

-- ============================================================================
-- 6. QUOTATION STATUS & PRICE AUDIT HISTORY
-- ============================================================================
create table if not exists public.quotation_status_history (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references public.quotation_requests(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  actor_role text not null check (actor_role in ('customer', 'admin', 'system')),
  previous_status text,
  new_status text not null,
  previous_one_time_inr integer,
  new_one_time_inr integer,
  previous_monthly_inr integer,
  new_monthly_inr integer,
  is_internal boolean not null default false,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_quotation_history_quotation on public.quotation_status_history(quotation_id, created_at desc);

-- ============================================================================
-- 7. MINIMAL GRANTS & ROW-LEVEL SECURITY (RLS)
-- ============================================================================
grant usage on schema public to anon, authenticated;

-- Public catalog read-only; admin-only writes
revoke all on table public.service_categories from public, anon, authenticated;
revoke all on table public.service_catalog from public, anon, authenticated;
revoke all on table public.service_options from public, anon, authenticated;

grant select on table public.service_categories to anon, authenticated;
grant select on table public.service_catalog to anon, authenticated;
grant select on table public.service_options to anon, authenticated;

grant insert, update, delete on table public.service_categories to authenticated;
grant insert, update, delete on table public.service_catalog to authenticated;
grant insert, update, delete on table public.service_options to authenticated;

-- Quotations: zero direct anon access; authenticated customers have SELECT-only access to own rows
-- (All quotation inserts/calculations go through server-verified API routes so clients cannot tamper with prices.)
revoke all on table public.quotation_requests from public, anon, authenticated;
revoke all on table public.quotation_guest_tokens from public, anon, authenticated;
revoke all on table public.quotation_items from public, anon, authenticated;
revoke all on table public.quotation_status_history from public, anon, authenticated;

grant select on table public.quotation_requests to authenticated;
grant select on table public.quotation_items to authenticated;
grant select on table public.quotation_status_history to authenticated;

-- Admins may update/insert via RLS-protected admin sessions as well
grant update on table public.quotation_requests to authenticated;
grant insert on table public.quotation_status_history to authenticated;

alter table public.service_categories enable row level security;
alter table public.service_catalog enable row level security;
alter table public.service_options enable row level security;
alter table public.quotation_requests enable row level security;
alter table public.quotation_guest_tokens enable row level security;
alter table public.quotation_items enable row level security;
alter table public.quotation_status_history enable row level security;

-- Catalog policies
drop policy if exists "Public can view active service categories" on public.service_categories;
create policy "Public can view active service categories"
  on public.service_categories for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists "Admins manage service categories" on public.service_categories;
create policy "Admins manage service categories"
  on public.service_categories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public can view active service catalog" on public.service_catalog;
create policy "Public can view active service catalog"
  on public.service_catalog for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists "Admins manage service catalog" on public.service_catalog;
create policy "Admins manage service catalog"
  on public.service_catalog for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Public can view active service options" on public.service_options;
create policy "Public can view active service options"
  on public.service_options for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists "Admins manage service options" on public.service_options;
create policy "Admins manage service options"
  on public.service_options for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Quotation policies
drop policy if exists "Customers view own quotations or admin views all" on public.quotation_requests;
create policy "Customers view own quotations or admin views all"
  on public.quotation_requests for select
  to authenticated
  using (auth.uid() = customer_id or public.is_admin());

drop policy if exists "Customers insert own pending quotations" on public.quotation_requests;

drop policy if exists "Admins update quotations" on public.quotation_requests;
create policy "Admins update quotations"
  on public.quotation_requests for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Customers view own quotation items or admin views all" on public.quotation_items;
create policy "Customers view own quotation items or admin views all"
  on public.quotation_items for select
  to authenticated
  using (
    exists (
      select 1 from public.quotation_requests qr
      where qr.id = quotation_id
      and (qr.customer_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "Customers insert items for own pending quotations" on public.quotation_items;

drop policy if exists "Customers view non-internal quote history or admin views all" on public.quotation_status_history;
create policy "Customers view non-internal quote history or admin views all"
  on public.quotation_status_history for select
  to authenticated
  using (
    public.is_admin()
    or (
      is_internal = false
      and exists (
        select 1 from public.quotation_requests qr
        where qr.id = quotation_id and qr.customer_id = auth.uid()
      )
    )
  );

drop policy if exists "Admins insert quote history" on public.quotation_status_history;
create policy "Admins insert quote history"
  on public.quotation_status_history for insert
  to authenticated
  with check (public.is_admin());

-- ============================================================================
-- 8. SEED INITIAL SERVICE CATEGORIES & CATALOG (Idempotent)
-- ============================================================================
insert into public.service_categories (slug, name, description, sort_order)
values
  ('web-digital-presence', 'Web & Digital Presence', 'Landing pages, business websites, redesigns, maintenance, and conversion integrations.', 1),
  ('digital-marketing-social-media', 'Digital Marketing & Social Media', 'Social media design packs, short-form reel edits, account setup, organic management, and Instagram ads.', 2),
  ('ai-business-automation', 'AI & Business Automation', 'Lead capture, Google Sheets + email alerts, routing, booking workflows, and AI agents.', 3),
  ('data-business-intelligence', 'Data & Business Intelligence', 'Excel cleaning, Excel dashboards, Power BI dashboards, monthly reporting, and analysis.', 4)
on conflict (slug) do nothing;

insert into public.service_catalog (category_id, slug, name, description, billing_type, starting_price_inr, unit_label, allow_quantity, sort_order)
select c.id, v.slug, v.name, v.description, v.billing_type, v.starting_price_inr, v.unit_label, v.allow_quantity, v.sort_order
from (
  values
    ('web-digital-presence', 'landing-page-development', 'Landing Page Development', 'Single high-converting landing page with responsive layout and enquiry CTA.', 'one_time', 3000, 'page', false, 1),
    ('web-digital-presence', 'basic-business-website-5', 'Basic Business Website (Up to 5 Pages)', 'Complete 5-page company website with mobile optimization and contact capture.', 'one_time', 8000, 'website', false, 2),
    ('web-digital-presence', 'business-website-8', 'Business Website (Up to 8 Pages)', 'Expanded 8-page business website with structured service and portfolio sections.', 'one_time', 15000, 'website', false, 3),
    ('web-digital-presence', 'website-redesign', 'Website Redesign', 'Modern UI/UX refresh, speed optimization, and layout cleanup for an existing site.', 'one_time', 5000, 'website', false, 4),
    ('web-digital-presence', 'website-maintenance', 'Website Maintenance', 'Monthly updates, uptime checks, backups, and minor content edits.', 'monthly', 1000, 'month', false, 5),
    ('web-digital-presence', 'whatsapp-enquiry-integration', 'WhatsApp Enquiry Integration', 'Direct WhatsApp click-to-chat and pre-filled enquiry routing.', 'one_time', 1000, 'integration', false, 6),
    ('web-digital-presence', 'contact-form-integration', 'Contact Form Integration', 'Validated enquiry form with spam protection and email delivery.', 'one_time', 500, 'form', false, 7),
    ('web-digital-presence', 'basic-technical-seo-setup', 'Basic Technical SEO Setup', 'Meta tags, Open Graph, sitemap, robots.txt, and search console readiness.', 'one_time', 1500, 'setup', false, 8),
    ('web-digital-presence', 'additional-website-page', 'Additional Website Page', 'Extra custom page matching the client website design system.', 'one_time', 1000, 'page', true, 9)
) as v(cat_slug, slug, name, description, billing_type, starting_price_inr, unit_label, allow_quantity, sort_order)
join public.service_categories c on c.slug = v.cat_slug
on conflict (slug) do nothing;

insert into public.service_catalog (category_id, slug, name, description, billing_type, starting_price_inr, unit_label, allow_quantity, sort_order)
select c.id, v.slug, v.name, v.description, v.billing_type, v.starting_price_inr, v.unit_label, v.allow_quantity, v.sort_order
from (
  values
    ('digital-marketing-social-media', 'social-media-designs-5', '5 Social Media Designs', 'Pack of 5 branded social media post creatives.', 'one_time', 1000, 'pack', true, 1),
    ('digital-marketing-social-media', 'social-media-designs-10', '10 Social Media Designs', 'Pack of 10 branded social media post creatives.', 'one_time', 1800, 'pack', true, 2),
    ('digital-marketing-social-media', 'social-media-designs-30', '30 Social Media Designs', 'Full monthly pack of 30 branded social media creatives.', 'one_time', 4500, 'pack', true, 3),
    ('digital-marketing-social-media', 'reel-edit-1', '1 Short-Form Reel Edit', 'Single edited short-form vertical reel with captions and pacing.', 'one_time', 500, 'reel', true, 4),
    ('digital-marketing-social-media', 'reel-edits-5', '5 Reel Edits', 'Pack of 5 edited short-form reels.', 'one_time', 2000, 'pack', true, 5),
    ('digital-marketing-social-media', 'reel-edits-10', '10 Reel Edits', 'Pack of 10 edited short-form reels.', 'one_time', 3500, 'pack', true, 6),
    ('digital-marketing-social-media', 'social-media-account-setup', 'Social Media Account Setup', 'Profile optimization, bio, highlights, and brand visual alignment.', 'one_time', 1000, 'setup', false, 7),
    ('digital-marketing-social-media', 'organic-social-media-management', 'Organic Social Media Management', 'Monthly scheduling, captions, hashtags, and publishing workflow.', 'monthly', 3000, 'month', false, 8),
    ('digital-marketing-social-media', 'instagram-ad-campaign-setup', 'Instagram Advertising Campaign Setup', 'Campaign structure, audience setup, and tracking configuration (ad spend separate).', 'one_time', 1500, 'setup', false, 9),
    ('digital-marketing-social-media', 'instagram-ads-management', 'Instagram Ads Management', 'Ongoing monthly campaign monitoring and creative/audience optimization (ad spend separate).', 'monthly', 2500, 'month', false, 10)
) as v(cat_slug, slug, name, description, billing_type, starting_price_inr, unit_label, allow_quantity, sort_order)
join public.service_categories c on c.slug = v.cat_slug
on conflict (slug) do nothing;

insert into public.service_catalog (category_id, slug, name, description, billing_type, starting_price_inr, unit_label, allow_quantity, sort_order)
select c.id, v.slug, v.name, v.description, v.billing_type, v.starting_price_inr, v.unit_label, v.allow_quantity, v.sort_order
from (
  values
    ('ai-business-automation', 'basic-lead-capture-automation', 'Basic Lead Capture Automation', 'Capture website/form leads and route them through a structured workflow.', 'one_time', 2000, 'workflow', false, 1),
    ('ai-business-automation', 'google-sheets-email-notification', 'Google Sheets + Email Notification', 'Log every enquiry automatically to Google Sheets with instant email alerts.', 'one_time', 1500, 'workflow', false, 2),
    ('ai-business-automation', 'enquiry-routing-workflow', 'Enquiry Routing Workflow', 'Route incoming leads by service, region, or priority to the right team member.', 'one_time', 2500, 'workflow', false, 3),
    ('ai-business-automation', 'appointment-booking-workflow', 'Appointment Booking Workflow', 'Automated slot booking, confirmation, and reminder workflow.', 'one_time', 3000, 'workflow', false, 4),
    ('ai-business-automation', 'ai-powered-workflow', 'AI-Powered Workflow', 'Custom AI classification, drafting, or qualification workflow (third-party API fees separate).', 'one_time', 5000, 'workflow', false, 5),
    ('ai-business-automation', 'automation-maintenance', 'Automation Maintenance', 'Monthly workflow monitoring, error handling, and minor adjustments.', 'monthly', 1000, 'month', false, 6)
) as v(cat_slug, slug, name, description, billing_type, starting_price_inr, unit_label, allow_quantity, sort_order)
join public.service_categories c on c.slug = v.cat_slug
on conflict (slug) do nothing;

insert into public.service_catalog (category_id, slug, name, description, billing_type, starting_price_inr, unit_label, allow_quantity, sort_order)
select c.id, v.slug, v.name, v.description, v.billing_type, v.starting_price_inr, v.unit_label, v.allow_quantity, v.sort_order
from (
  values
    ('data-business-intelligence', 'excel-data-cleaning', 'Excel Data Cleaning', 'Deduplication, formatting standardization, and formula cleanup.', 'one_time', 1000, 'dataset', true, 1),
    ('data-business-intelligence', 'excel-dashboard', 'Excel Dashboard', 'Interactive Excel KPI dashboard with pivot tables and charts.', 'one_time', 2000, 'dashboard', true, 2),
    ('data-business-intelligence', 'basic-power-bi-dashboard', 'Basic Power BI Dashboard', 'Clean single-source Power BI dashboard with core business metrics.', 'one_time', 3000, 'dashboard', true, 3),
    ('data-business-intelligence', 'advanced-power-bi-dashboard', 'Advanced Power BI Dashboard', 'Multi-table data model, DAX measures, and executive drill-down views.', 'one_time', 6000, 'dashboard', true, 4),
    ('data-business-intelligence', 'monthly-reporting', 'Monthly Reporting', 'Recurring monthly KPI report generation and executive summary.', 'monthly', 2000, 'month', false, 5),
    ('data-business-intelligence', 'data-analysis-report', 'Data Analysis Report', 'Structured insights report answering specific business questions using client datasets.', 'one_time', 2500, 'report', true, 6)
) as v(cat_slug, slug, name, description, billing_type, starting_price_inr, unit_label, allow_quantity, sort_order)
join public.service_categories c on c.slug = v.cat_slug
on conflict (slug) do nothing;
