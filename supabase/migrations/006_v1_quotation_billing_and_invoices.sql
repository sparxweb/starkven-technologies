-- STARKVEN Technologies — Version 1 Quotation, Billing & Manual Payment Workflow
-- Additive, idempotent migration. Does NOT delete or rewrite 001-005 or any existing data.
-- Execute manually in Supabase SQL Editor after review.

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. FIX project_request_items CHECK CONSTRAINT & ADD QUANTITY / UNIT PRICE
-- ============================================================================
alter table public.project_request_items
  drop constraint if exists project_request_items_pricing_status_check;

alter table public.project_request_items
  add constraint project_request_items_pricing_status_check
  check (pricing_status in ('included', 'priced', 'requires_quotation'));

alter table public.project_request_items
  add column if not exists quantity integer not null default 1 check (quantity >= 1 and quantity <= 100);

alter table public.project_request_items
  add column if not exists unit_price_inr integer not null default 0 check (unit_price_inr >= 0);

-- ============================================================================
-- 2. EXTEND quotation_requests & quotation_items FOR VERSION 1 WORKFLOW
-- ============================================================================
alter table public.quotation_requests
  drop constraint if exists quotation_requests_status_check;

alter table public.quotation_requests
  add constraint quotation_requests_status_check
  check (
    status in (
      'PENDING_REVIEW',
      'UNDER_DISCUSSION',
      'QUOTATION_SENT',
      'APPROVED',
      'REJECTED',
      'EXPIRED',
      'pending_payment',
      'payment_instructions_sent',
      'paid',
      'cancelled'
    )
  );

alter table public.quotation_requests
  drop constraint if exists quotation_requests_payment_status_check;

alter table public.quotation_requests
  add constraint quotation_requests_payment_status_check
  check (payment_status in ('unpaid', 'paid', 'cancelled', 'verified_paid'));

alter table public.quotation_requests
  add column if not exists payment_instructions_sent_at timestamptz;

alter table public.quotation_requests
  add column if not exists cancelled_reason text not null default '';

alter table public.quotation_requests
  add column if not exists cancelled_at timestamptz;

alter table public.quotation_items
  drop constraint if exists quotation_items_billing_type_check;

alter table public.quotation_items
  add constraint quotation_items_billing_type_check
  check (billing_type in ('one_time', 'monthly', 'per_item', 'custom_quote'));

-- ============================================================================
-- 3. PAYMENT RECORDS TABLE (Manager-verified manual payments)
-- ============================================================================
create table if not exists public.payment_records (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references public.quotation_requests(id) on delete cascade,
  customer_id uuid references auth.users(id) on delete set null,
  amount_received_inr integer not null check (amount_received_inr >= 0),
  payment_date date not null,
  payment_method text not null default '',
  payment_reference text not null default '',
  confirmed_by uuid references auth.users(id) on delete set null,
  notes text not null default '',
  idempotency_key text unique,
  created_at timestamptz not null default now()
);

create index if not exists idx_payment_records_quotation on public.payment_records(quotation_id, created_at desc);
create index if not exists idx_payment_records_customer on public.payment_records(customer_id, created_at desc);

-- ============================================================================
-- 4. INVOICES & INVOICE ITEMS TABLES (Generated ONLY after manager payment confirmation)
-- ============================================================================
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  billing_id text not null unique check (billing_id ~ '^[A-Z0-9]{6}$'),
  quotation_id uuid not null unique references public.quotation_requests(id) on delete restrict,
  payment_record_id uuid references public.payment_records(id) on delete set null,
  customer_id uuid references auth.users(id) on delete set null,
  quote_ref text not null,
  status text not null default 'paid' check (status in ('paid')),
  amount_received_inr integer not null check (amount_received_inr >= 0),
  one_time_total_inr integer not null default 0 check (one_time_total_inr >= 0),
  recurring_monthly_inr integer not null default 0 check (recurring_monthly_inr >= 0),
  tax_inr integer not null default 0 check (tax_inr >= 0),
  payment_date date not null,
  payment_method text not null default '',
  payment_reference text not null default '',
  client_snapshot_json jsonb not null default '{}'::jsonb,
  issued_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_invoices_customer on public.invoices(customer_id, issued_at desc);
create index if not exists idx_invoices_billing_id on public.invoices(billing_id);

create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  item_name text not null,
  item_description text not null default '',
  billing_type text not null check (billing_type in ('one_time', 'monthly', 'per_item', 'custom_quote')),
  quantity integer not null default 1 check (quantity >= 1),
  unit_price_inr integer not null default 0 check (unit_price_inr >= 0),
  line_total_inr integer not null default 0 check (line_total_inr >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_invoice_items_invoice on public.invoice_items(invoice_id);

-- ============================================================================
-- 5. EMAIL DELIVERY LOGS (Server/Admin audit trail)
-- ============================================================================
create table if not exists public.email_delivery_logs (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid references public.quotation_requests(id) on delete set null,
  recipient_email text not null,
  email_type text not null,
  status text not null check (status in ('sent', 'failed', 'skipped_unconfigured')),
  provider_message_id text,
  error_message text,
  created_at timestamptz not null default now()
);

create index if not exists idx_email_logs_quotation on public.email_delivery_logs(quotation_id, created_at desc);

-- ============================================================================
-- 6. ROW-LEVEL SECURITY & MINIMAL GRANTS
-- ============================================================================
revoke all on table public.payment_records from public, anon, authenticated;
revoke all on table public.invoices from public, anon, authenticated;
revoke all on table public.invoice_items from public, anon, authenticated;
revoke all on table public.email_delivery_logs from public, anon, authenticated;

grant select on table public.payment_records to authenticated;
grant select on table public.invoices to authenticated;
grant select on table public.invoice_items to authenticated;

grant insert on table public.payment_records to authenticated;
grant insert on table public.invoices to authenticated;
grant insert on table public.invoice_items to authenticated;
grant select, insert on table public.email_delivery_logs to authenticated;

alter table public.payment_records enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.email_delivery_logs enable row level security;

-- Customers view own payment records; admins manage all
drop policy if exists "Customers view own payment records or admin views all" on public.payment_records;
create policy "Customers view own payment records or admin views all"
  on public.payment_records for select
  to authenticated
  using (auth.uid() = customer_id or public.is_admin());

drop policy if exists "Admins insert payment records" on public.payment_records;
create policy "Admins insert payment records"
  on public.payment_records for insert
  to authenticated
  with check (public.is_admin());

-- Customers view own invoices; admins manage all
drop policy if exists "Customers view own invoices or admin views all" on public.invoices;
create policy "Customers view own invoices or admin views all"
  on public.invoices for select
  to authenticated
  using (auth.uid() = customer_id or public.is_admin());

drop policy if exists "Admins insert invoices" on public.invoices;
create policy "Admins insert invoices"
  on public.invoices for insert
  to authenticated
  with check (public.is_admin());

-- Customers view own invoice items; admins manage all
drop policy if exists "Customers view own invoice items or admin views all" on public.invoice_items;
create policy "Customers view own invoice items or admin views all"
  on public.invoice_items for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.invoices inv
      where inv.id = invoice_id and inv.customer_id = auth.uid()
    )
  );

drop policy if exists "Admins insert invoice items" on public.invoice_items;
create policy "Admins insert invoice items"
  on public.invoice_items for insert
  to authenticated
  with check (public.is_admin());

-- Email logs: admin only
drop policy if exists "Admins manage email logs" on public.email_delivery_logs;
create policy "Admins manage email logs"
  on public.email_delivery_logs for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 7. ATOMIC QUOTATION & PROJECT REQUEST CREATION RPC
-- ============================================================================
create or replace function public.create_v1_quotation_atomic(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_status text := coalesce(nullif(trim(p_payload->>'status'), ''), 'submitted');
  v_idempotency_key text := nullif(trim(p_payload->>'idempotency_key'), '');
  v_quote_ref text := nullif(trim(p_payload->>'quote_ref'), '');
  v_existing_quote public.quotation_requests%rowtype;
  v_project_request public.project_requests%rowtype;
  v_quote_request public.quotation_requests%rowtype;
  v_item jsonb;
  v_items_json jsonb := coalesce(p_payload->'items', '[]'::jsonb);
  v_saved_items jsonb := '[]'::jsonb;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  if v_status not in ('draft', 'submitted') then
    raise exception 'Invalid request status.';
  end if;

  -- Idempotency check for submitted quotations
  if v_idempotency_key is not null then
    select * into v_existing_quote
    from public.quotation_requests
    where idempotency_key = v_idempotency_key
      and customer_id = v_uid
    limit 1;

    if found then
      select coalesce(jsonb_agg(to_jsonb(qi) order by qi.created_at asc), '[]'::jsonb)
      into v_saved_items
      from public.quotation_items qi
      where qi.quotation_id = v_existing_quote.id;

      return jsonb_build_object(
        'duplicate', true,
        'quotation', to_jsonb(v_existing_quote),
        'items', v_saved_items
      );
    end if;
  end if;

  -- 1. Insert project_requests (backward-compatible customer portal request)
  insert into public.project_requests (
    customer_id,
    package_id,
    package_name,
    status,
    setup_fee_inr,
    monthly_fee_inr,
    ad_budget_inr,
    ad_budget_note,
    requires_custom_quotation,
    business_name,
    phone,
    website_url,
    notes
  )
  values (
    v_uid,
    nullif(trim(p_payload->>'package_id'), ''),
    coalesce(nullif(trim(p_payload->>'package_name'), ''), 'Custom Scope Only'),
    v_status,
    coalesce((p_payload->>'setup_fee_inr')::integer, 0),
    coalesce((p_payload->>'monthly_fee_inr')::integer, 0),
    coalesce((p_payload->>'ad_budget_inr')::integer, 0),
    coalesce(p_payload->>'ad_budget_note', ''),
    coalesce((p_payload->>'requires_custom_quotation')::boolean, false),
    coalesce(p_payload->>'business_name', ''),
    coalesce(p_payload->>'phone', ''),
    coalesce(p_payload->>'website_url', ''),
    coalesce(p_payload->>'notes', '')
  )
  returning * into v_project_request;

  -- 2. Insert project_request_items
  for v_item in select * from jsonb_array_elements(v_items_json)
  loop
    insert into public.project_request_items (
      request_id,
      customer_id,
      category,
      item_key,
      item_label,
      pricing_status,
      setup_fee_inr,
      monthly_fee_inr,
      quantity,
      unit_price_inr
    )
    values (
      v_project_request.id,
      v_uid,
      coalesce(v_item->>'category', 'content'),
      coalesce(v_item->>'item_key', ''),
      coalesce(v_item->>'item_label', ''),
      coalesce(v_item->>'pricing_status', 'priced'),
      coalesce((v_item->>'setup_fee_inr')::integer, 0),
      coalesce((v_item->>'monthly_fee_inr')::integer, 0),
      greatest(1, coalesce((v_item->>'quantity')::integer, 1)),
      coalesce((v_item->>'unit_price_inr')::integer, 0)
    );
  end loop;

  -- 3. For submitted requests, create formal unpaid quotation_requests + quotation_items
  if v_status = 'submitted' then
    if v_quote_ref is null then
      v_quote_ref := 'SVQ-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    end if;

    insert into public.quotation_requests (
      quote_ref,
      customer_id,
      is_guest,
      status,
      currency_code,
      exchange_rate,
      is_rate_available,
      one_time_subtotal_inr,
      monthly_subtotal_inr,
      extras_one_time_inr,
      extras_monthly_inr,
      discount_inr,
      tax_inr,
      first_month_total_inr,
      ongoing_monthly_total_inr,
      payment_status,
      contact_json,
      business_json,
      project_json,
      budget_json,
      idempotency_key
    )
    values (
      v_quote_ref,
      v_uid,
      false,
      'pending_payment',
      'INR',
      1.000000,
      true,
      coalesce((p_payload->>'package_setup_fee_inr')::integer, 0),
      coalesce((p_payload->>'package_monthly_fee_inr')::integer, 0),
      coalesce((p_payload->>'addons_one_time_inr')::integer, 0),
      coalesce((p_payload->>'addons_monthly_inr')::integer, 0),
      0,
      0,
      coalesce((p_payload->>'first_payment_total_inr')::integer, 0),
      coalesce((p_payload->>'recurring_monthly_total_inr')::integer, 0),
      'unpaid',
      coalesce(p_payload->'contact_json', '{}'::jsonb),
      coalesce(p_payload->'business_json', '{}'::jsonb),
      coalesce(p_payload->'project_json', '{}'::jsonb),
      coalesce(p_payload->'budget_json', '{}'::jsonb),
      v_idempotency_key
    )
    returning * into v_quote_request;

    -- Insert quotation_items snapshot for each add-on
    for v_item in select * from jsonb_array_elements(v_items_json)
    loop
      insert into public.quotation_items (
        quotation_id,
        service_id,
        service_slug_snapshot,
        service_name,
        service_description,
        billing_type,
        quantity,
        unit_price_inr,
        extras_total_inr,
        line_total_inr,
        configuration_json
      )
      values (
        v_quote_request.id,
        null,
        coalesce(v_item->>'item_key', ''),
        coalesce(v_item->>'service_name', v_item->>'item_label', ''),
        coalesce(v_item->>'service_description', ''),
        coalesce(v_item->>'billing_type', 'one_time'),
        greatest(1, coalesce((v_item->>'quantity')::integer, 1)),
        coalesce((v_item->>'unit_price_inr')::integer, 0),
        0,
        coalesce((v_item->>'line_total_inr')::integer, 0),
        jsonb_build_object(
          'pricing_status', coalesce(v_item->>'pricing_status', 'priced'),
          'category', coalesce(v_item->>'category', 'content')
        )
      );
    end loop;

    -- Record initial audit history
    insert into public.quotation_status_history (
      quotation_id,
      actor_id,
      actor_role,
      previous_status,
      new_status,
      previous_one_time_inr,
      new_one_time_inr,
      previous_monthly_inr,
      new_monthly_inr,
      is_internal,
      note
    )
    values (
      v_quote_request.id,
      v_uid,
      'customer',
      null,
      'pending_payment',
      null,
      v_quote_request.first_month_total_inr,
      null,
      v_quote_request.ongoing_monthly_total_inr,
      false,
      'Unpaid quotation request submitted by customer.'
    );

    select coalesce(jsonb_agg(to_jsonb(qi) order by qi.created_at asc), '[]'::jsonb)
    into v_saved_items
    from public.quotation_items qi
    where qi.quotation_id = v_quote_request.id;

    return jsonb_build_object(
      'duplicate', false,
      'request', to_jsonb(v_project_request),
      'quotation', to_jsonb(v_quote_request),
      'items', v_saved_items
    );
  end if;

  return jsonb_build_object(
    'duplicate', false,
    'request', to_jsonb(v_project_request),
    'quotation', null,
    'items', '[]'::jsonb
  );
end;
$$;

revoke all on function public.create_v1_quotation_atomic(jsonb) from public, anon;
grant execute on function public.create_v1_quotation_atomic(jsonb) to authenticated;

-- Reload PostgREST schema cache so the new RPC and tables are immediately visible
notify pgrst, 'reload schema';
