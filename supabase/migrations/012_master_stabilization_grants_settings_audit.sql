-- STARKVEN Technologies — Migration 012: Service Role Grants, Centralized Payment Settings,
-- Email Lifecycle/Retries/Webhook Deduplication, Append-Only Admin Audit Logs & Security Hardening
-- Safe incremental migration designed to run after Migrations 009, 010, and 011.
-- Zero destructive DROP TABLE / TRUNCATE statements. DO NOT auto-execute against production without approval.

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. REPAIR UTILITY SEARCH PATHS & CRYPTO EXTENSION RESOLUTION
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.generate_unique_billing_id()
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_bytes bytea;
  v_code text;
  v_idx integer;
  v_attempt integer := 0;
begin
  loop
    v_attempt := v_attempt + 1;
    v_bytes := gen_random_bytes(6);
    v_code := '';
    for v_idx in 0..5 loop
      v_code := v_code || substr(v_chars, (get_byte(v_bytes, v_idx) % length(v_chars)) + 1, 1);
    end loop;

    if not exists (select 1 from public.invoices where billing_id = v_code) then
      return v_code;
    end if;

    if v_attempt >= 30 then
      raise exception 'Unable to allocate unique 6-character Billing ID after 30 attempts.';
    end if;
  end loop;
end;
$$;

revoke all on function public.generate_unique_billing_id() from public, anon, authenticated;

-- ============================================================================
-- 2. EXPAND EMAIL DELIVERY LOGS STATE MACHINE, GRANT UPDATE & TRACEABILITY
-- ============================================================================
alter table public.email_delivery_logs
  drop constraint if exists email_delivery_logs_status_check;

alter table public.email_delivery_logs
  add constraint email_delivery_logs_status_check
  check (
    status in (
      'queued',
      'sending',
      'sent',
      'delivered',
      'delivery_delayed',
      'bounced',
      'failed',
      'retry_pending',
      'cancelled',
      'skipped_unconfigured'
    )
  );

alter table public.email_delivery_logs
  add column if not exists customer_id uuid references auth.users(id) on delete set null,
  add column if not exists sender_email text,
  add column if not exists reply_to_email text,
  add column if not exists error_code text,
  add column if not exists last_attempt_at timestamptz,
  add column if not exists attempt_history_json jsonb not null default '[]'::jsonb,
  add column if not exists idempotency_key text,
  add column if not exists is_test boolean not null default false,
  add column if not exists superseded_by_log_id uuid references public.email_delivery_logs(id) on delete set null;

create index if not exists idx_email_logs_status_created
  on public.email_delivery_logs(status, created_at desc);

create unique index if not exists idx_email_logs_idempotency_key
  on public.email_delivery_logs(idempotency_key)
  where idempotency_key is not null;

drop trigger if exists trg_email_delivery_logs_updated_at on public.email_delivery_logs;
create trigger trg_email_delivery_logs_updated_at
  before update on public.email_delivery_logs
  for each row execute function public.set_updated_at();

-- Grant UPDATE (restricted by RLS policy "Admins manage email logs") so retry tracking & superseding persist
grant select, insert, update on table public.email_delivery_logs to authenticated;

-- Harden email log RPC: only verified admin, service_role, or owner of linked quotation can insert log rows
create or replace function public.log_email_delivery_event(
  p_quotation_id uuid,
  p_recipient_email text,
  p_email_type text,
  p_subject text,
  p_status text,
  p_provider_message_id text default null,
  p_error_message text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_is_service boolean :=
    current_user = 'service_role'
    or coalesce(current_setting('request.jwt.claim.role', true), '') = 'service_role';
  v_owns_quote boolean := false;
  v_log_id uuid;
begin
  if not v_is_service and not public.is_admin() then
    if v_uid is null or p_quotation_id is null then
      raise exception 'Authorized admin or owning quotation context required.';
    end if;
    select exists (
      select 1 from public.quotation_requests q
      where q.id = p_quotation_id and q.customer_id = v_uid
    ) into v_owns_quote;

    if not v_owns_quote then
      raise exception 'Authorized admin or owning quotation context required.';
    end if;
  end if;

  insert into public.email_delivery_logs (
    quotation_id,
    recipient_email,
    email_type,
    subject,
    status,
    provider_message_id,
    error_message,
    last_attempt_at
  )
  values (
    p_quotation_id,
    lower(trim(coalesce(p_recipient_email, ''))),
    trim(coalesce(p_email_type, '')),
    trim(coalesce(p_subject, '')),
    p_status,
    p_provider_message_id,
    p_error_message,
    now()
  )
  returning id into v_log_id;

  return v_log_id;
end;
$$;

revoke all on function public.log_email_delivery_event(uuid, text, text, text, text, text, text) from public, anon;
grant execute on function public.log_email_delivery_event(uuid, text, text, text, text, text, text) to authenticated, service_role;

-- ============================================================================
-- 3. EMAIL WEBHOOK EVENT REPLAY DEDUPLICATION
-- ============================================================================
create table if not exists public.email_webhook_events (
  svix_event_id text primary key,
  provider text not null default 'resend',
  event_type text not null,
  provider_message_id text,
  payload_summary jsonb not null default '{}'::jsonb,
  processed_at timestamptz not null default now()
);

revoke all on table public.email_webhook_events from public, anon, authenticated;
grant select on table public.email_webhook_events to authenticated;
alter table public.email_webhook_events enable row level security;

drop policy if exists "Admins read email webhook events" on public.email_webhook_events;
create policy "Admins read email webhook events"
  on public.email_webhook_events for select
  to authenticated
  using (public.is_admin());

-- ============================================================================
-- 4. CENTRALIZED MERCHANT PAYMENT SETTINGS (SINGLE SOURCE OF TRUTH, NO DEFAULTS INVENTED)
-- ============================================================================
create table if not exists public.merchant_payment_settings (
  id text primary key default 'default' check (id = 'default'),
  beneficiary_account_holder text not null default '',
  bank_name text not null default '',
  bank_branch text not null default '',
  bank_account_number text not null default '',
  bank_ifsc_code text not null default '',
  upi_id text not null default '',
  upi_payee_name text not null default '',
  payment_link_url text not null default '',
  default_payment_deadline_days integer not null default 7 check (default_payment_deadline_days between 1 and 90),
  accepted_methods text[] not null default array['UPI', 'Bank Transfer'],
  instructions_template text not null default '',
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_merchant_payment_settings_updated_at on public.merchant_payment_settings;
create trigger trg_merchant_payment_settings_updated_at
  before update on public.merchant_payment_settings
  for each row execute function public.set_updated_at();

revoke all on table public.merchant_payment_settings from public, anon, authenticated;
grant select, insert, update on table public.merchant_payment_settings to authenticated;
alter table public.merchant_payment_settings enable row level security;

drop policy if exists "Admins manage merchant payment settings" on public.merchant_payment_settings;
create policy "Admins manage merchant payment settings"
  on public.merchant_payment_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 5. APPEND-ONLY ADMIN AUDIT LOGS (IMMUTABLE TRACEABILITY)
-- ============================================================================
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  idempotency_key text,
  actor_id uuid references auth.users(id) on delete set null,
  actor_role text not null default 'admin',
  event_type text not null check (char_length(trim(event_type)) >= 3),
  resource_type text not null check (char_length(trim(resource_type)) >= 2),
  resource_id text not null default '',
  action_status text not null check (action_status in ('attempted', 'accepted', 'completed', 'failed')),
  summary text not null default '',
  before_json jsonb,
  after_json jsonb,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_audit_logs_created
  on public.admin_audit_logs(created_at desc);

create index if not exists idx_admin_audit_logs_resource
  on public.admin_audit_logs(resource_type, resource_id, created_at desc);

create unique index if not exists idx_admin_audit_logs_idem
  on public.admin_audit_logs(idempotency_key)
  where idempotency_key is not null;

revoke all on table public.admin_audit_logs from public, anon, authenticated;
grant select, insert on table public.admin_audit_logs to authenticated;
alter table public.admin_audit_logs enable row level security;

drop policy if exists "Admins view audit logs" on public.admin_audit_logs;
create policy "Admins view audit logs"
  on public.admin_audit_logs for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins append audit logs" on public.admin_audit_logs;
create policy "Admins append audit logs"
  on public.admin_audit_logs for insert
  to authenticated
  with check (public.is_admin());

-- ============================================================================
-- 6. HARDENED TRANSACTIONAL RPCs (DOUBLE-PAY, REFUND BOUNDS, EXPIRY & QUOTE DECISION)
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

  if v_quote.payment_status in ('paid', 'verified_paid', 'partially_paid', 'awaiting_admin_verification', 'payment_reported', 'refunded')
     or v_quote.status in ('paid', 'payment_instructions_sent') then
    raise exception 'Quotations with issued payment instructions, reported payments, or settlements cannot change decision.';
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
    p_quotation_id, v_uid, 'customer', v_prev_status, v_next_status,
    false,
    case
      when p_decision = 'approved' then 'Customer approved quotation scope.'
      else 'Customer declined quotation: ' || coalesce(nullif(trim(p_note), ''), 'No reason provided.')
    end
  );

  return jsonb_build_object('quotation', to_jsonb(v_quote));
end;
$$;

create or replace function public.admin_send_payment_instructions(
  p_quotation_id uuid,
  p_method text,
  p_instructions text,
  p_amount_payable_inr integer,
  p_deadline text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_is_service boolean :=
    current_user = 'service_role'
    or coalesce(current_setting('request.jwt.claim.role', true), '') = 'service_role';
  v_quote public.quotation_requests%rowtype;
  v_prev_status text;
  v_instructions_json jsonb;
begin
  if not public.is_admin() and not v_is_service then
    raise exception 'Admin authorization required.';
  end if;

  select * into v_quote
  from public.quotation_requests
  where id = p_quotation_id
  for update;

  if not found then
    raise exception 'Quotation not found.';
  end if;

  if v_quote.payment_status in ('paid', 'verified_paid', 'refunded') or v_quote.status = 'paid' then
    raise exception 'Cannot issue unpaid payment instructions for an already paid or refunded quotation.';
  end if;

  if v_quote.status in ('cancelled', 'EXPIRED', 'REJECTED') then
    raise exception 'Cannot issue payment instructions for a cancelled, expired, or declined quotation.';
  end if;

  if v_quote.quote_valid_until is not null and v_quote.quote_valid_until < current_date then
    update public.quotation_requests set status = 'EXPIRED', updated_at = now() where id = p_quotation_id;
    raise exception 'Quotation validity date has expired.';
  end if;

  v_prev_status := v_quote.status;
  v_instructions_json := jsonb_build_object(
    'method', trim(coalesce(p_method, '')),
    'instructions', trim(coalesce(p_instructions, '')),
    'amount_payable_inr', greatest(0, coalesce(p_amount_payable_inr, v_quote.first_month_total_inr)),
    'deadline', nullif(trim(coalesce(p_deadline, '')), ''),
    'updated_at', now(),
    'updated_by', v_uid
  );

  update public.quotation_requests
  set
    status = 'payment_instructions_sent',
    payment_status = case
      when v_quote.payment_status in ('partially_paid', 'awaiting_admin_verification', 'payment_reported', 'payment_rejected')
        then v_quote.payment_status
      else 'instructions_sent'
    end,
    payment_instructions_sent_at = now(),
    payment_instructions_json = v_instructions_json,
    updated_at = now()
  where id = p_quotation_id
  returning * into v_quote;

  return jsonb_build_object('quotation', to_jsonb(v_quote), 'previous_status', v_prev_status);
end;
$$;

revoke all on function public.admin_send_payment_instructions(uuid, text, text, integer, text) from public, anon;
grant execute on function public.admin_send_payment_instructions(uuid, text, text, integer, text) to authenticated, service_role;

create or replace function public.admin_confirm_quotation_payment_v2(
  p_quotation_id uuid,
  p_amount_received_inr integer,
  p_payment_date date,
  p_payment_method text,
  p_payment_reference text,
  p_notes text default '',
  p_submission_id uuid default null,
  p_idempotency_key text default null,
  p_instruction_version integer default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_is_service boolean :=
    current_user = 'service_role'
    or coalesce(current_setting('request.jwt.claim.role', true), '') = 'service_role';
  v_quote public.quotation_requests%rowtype;
  v_existing_idem public.payment_records%rowtype;
  v_existing_invoice public.invoices%rowtype;
  v_payment_record public.payment_records%rowtype;
  v_invoice public.invoices%rowtype;
  v_submission public.payment_submissions%rowtype;
  v_billing_id text;
  v_prev_status text;
  v_new_total_paid integer;
  v_is_partial boolean;
  v_next_status text;
  v_next_payment_status text;
  v_pkg_name text;
begin
  if not public.is_admin() and not v_is_service then
    raise exception 'Admin authorization required.';
  end if;

  if p_amount_received_inr is null or p_amount_received_inr <= 0 then
    raise exception 'Verified amount received must be greater than zero.';
  end if;

  if p_payment_date is null then
    raise exception 'Payment date is required.';
  end if;

  if length(trim(coalesce(p_payment_reference, ''))) < 4 then
    raise exception 'Transaction / UTR reference (at least 4 characters) is required.';
  end if;

  if p_idempotency_key is not null and trim(p_idempotency_key) <> '' then
    select * into v_existing_idem
    from public.payment_records
    where idempotency_key = trim(p_idempotency_key)
    limit 1;

    if found then
      select * into v_quote from public.quotation_requests where id = p_quotation_id limit 1;
      select * into v_existing_invoice from public.invoices where quotation_id = p_quotation_id limit 1;
      return jsonb_build_object(
        'duplicate', true,
        'payment_record', to_jsonb(v_existing_idem),
        'invoice', to_jsonb(v_existing_invoice),
        'quotation', to_jsonb(v_quote)
      );
    end if;
  end if;

  select * into v_quote
  from public.quotation_requests
  where id = p_quotation_id
  for update;

  if not found then
    raise exception 'Quotation not found.';
  end if;

  if v_quote.status in ('cancelled', 'EXPIRED', 'REJECTED') or v_quote.payment_status in ('refunded', 'cancelled') then
    raise exception 'Cannot confirm payment for a cancelled, declined, expired, or refunded quotation.';
  end if;

  if (v_quote.payment_status in ('paid', 'verified_paid') or v_quote.status = 'paid')
     and coalesce(v_quote.total_verified_paid_inr, 0) >= greatest(0, coalesce(v_quote.first_month_total_inr, 0)) then
    raise exception 'Quotation is already fully paid.';
  end if;

  if p_submission_id is not null then
    select * into v_submission
    from public.payment_submissions
    where id = p_submission_id and quotation_id = p_quotation_id
    for update;
    if not found then
      raise exception 'Linked customer payment submission not found.';
    end if;
    if v_submission.verification_status <> 'awaiting_verification' then
      raise exception 'This customer payment submission has already been reviewed.';
    end if;
  end if;

  if exists (
    select 1 from public.payment_records
    where lower(trim(payment_reference)) = lower(trim(p_payment_reference))
      and record_type in ('verified_payment', 'partial_payment')
  ) then
    raise exception 'Duplicate transaction / UTR reference already recorded on another verified payment.';
  end if;

  v_prev_status := v_quote.status;
  v_new_total_paid := coalesce(v_quote.total_verified_paid_inr, 0) + p_amount_received_inr;
  v_is_partial := v_quote.first_month_total_inr > 0 and v_new_total_paid < v_quote.first_month_total_inr;
  v_next_payment_status := case when v_is_partial then 'partially_paid' else 'paid' end;
  v_next_status := case when v_is_partial then 'payment_instructions_sent' else 'paid' end;

  insert into public.payment_records (
    quotation_id, customer_id, amount_received_inr, payment_date, payment_method,
    payment_reference, confirmed_by, notes, idempotency_key, record_type, currency,
    submission_id, instruction_version
  )
  values (
    p_quotation_id, v_quote.customer_id, p_amount_received_inr, p_payment_date,
    trim(coalesce(p_payment_method, '')), trim(coalesce(p_payment_reference, '')),
    v_uid, trim(coalesce(p_notes, '')), nullif(trim(coalesce(p_idempotency_key, '')), ''),
    case when v_is_partial then 'partial_payment' else 'verified_payment' end, 'INR',
    p_submission_id, coalesce(p_instruction_version, v_quote.payment_instruction_version, 0)
  )
  returning * into v_payment_record;

  if p_submission_id is not null then
    update public.payment_submissions
    set
      verification_status = case when v_is_partial then 'partially_verified' else 'verified' end,
      reviewed_by = v_uid,
      reviewed_at = now(),
      updated_at = now()
    where id = p_submission_id;
  end if;

  update public.quotation_requests
  set
    total_verified_paid_inr = v_new_total_paid,
    status = v_next_status,
    payment_status = v_next_payment_status,
    updated_at = now()
  where id = p_quotation_id
  returning * into v_quote;

  select * into v_existing_invoice
  from public.invoices
  where quotation_id = p_quotation_id
  limit 1;

  if not v_is_partial and not found then
    v_billing_id := public.generate_unique_billing_id();
    v_pkg_name := coalesce(v_quote.project_json->>'package_name', 'STARKVEN Package');

    insert into public.invoices (
      billing_id, quotation_id, payment_record_id, customer_id, quote_ref,
      status, amount_received_inr, one_time_total_inr, recurring_monthly_inr, tax_inr,
      payment_date, payment_method, payment_reference, client_snapshot_json
    )
    values (
      v_billing_id, p_quotation_id, v_payment_record.id, v_quote.customer_id, v_quote.quote_ref,
      'paid', v_new_total_paid, v_quote.one_time_subtotal_inr + v_quote.extras_one_time_inr,
      v_quote.ongoing_monthly_total_inr, v_quote.tax_inr, p_payment_date,
      trim(coalesce(p_payment_method, '')), trim(coalesce(p_payment_reference, '')),
      jsonb_build_object(
        'contact', v_quote.contact_json,
        'business', v_quote.business_json,
        'project', v_quote.project_json,
        'budget', v_quote.budget_json
      )
    )
    returning * into v_invoice;

    if v_quote.one_time_subtotal_inr > 0 then
      insert into public.invoice_items (
        invoice_id, item_name, item_description, billing_type, quantity, unit_price_inr, line_total_inr
      ) values (
        v_invoice.id, v_pkg_name || ' — Setup Fee', 'One-time website & onboarding setup',
        'one_time', 1, v_quote.one_time_subtotal_inr, v_quote.one_time_subtotal_inr
      );
    end if;

    if v_quote.monthly_subtotal_inr > 0 then
      insert into public.invoice_items (
        invoice_id, item_name, item_description, billing_type, quantity, unit_price_inr, line_total_inr
      ) values (
        v_invoice.id, v_pkg_name || ' — Month 1 Retainer', 'First month agency service charge',
        'monthly', 1, v_quote.monthly_subtotal_inr, v_quote.monthly_subtotal_inr
      );
    end if;

    insert into public.invoice_items (
      invoice_id, item_name, item_description, billing_type, quantity, unit_price_inr, line_total_inr
    )
    select
      v_invoice.id, qi.service_name, qi.service_description, qi.billing_type,
      qi.quantity, qi.unit_price_inr, qi.line_total_inr
    from public.quotation_items qi
    where qi.quotation_id = p_quotation_id;
  else
    v_invoice := v_existing_invoice;
  end if;

  insert into public.quotation_status_history (
    quotation_id, actor_id, actor_role, previous_status, new_status,
    is_internal, note
  )
  values (
    p_quotation_id, v_uid, 'admin', v_prev_status, v_next_status,
    false,
    case
      when v_is_partial then
        'Partial payment verified (' || p_amount_received_inr || ' INR; total received ' || v_new_total_paid || ' INR of ' || v_quote.first_month_total_inr || ' INR).'
      else
        'First payment independently verified and credited (' || trim(coalesce(p_payment_method, 'Manual')) || '). Billing ID: ' || coalesce(v_invoice.billing_id, 'EXISTING')
    end
  );

  return jsonb_build_object(
    'duplicate', false,
    'is_partial', v_is_partial,
    'invoice', to_jsonb(v_invoice),
    'payment_record', to_jsonb(v_payment_record),
    'quotation', to_jsonb(v_quote)
  );
end;
$$;

create or replace function public.admin_record_refund(
  p_quotation_id uuid,
  p_amount_refunded_inr integer,
  p_method text,
  p_reference text,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_is_service boolean :=
    current_user = 'service_role'
    or coalesce(current_setting('request.jwt.claim.role', true), '') = 'service_role';
  v_quote public.quotation_requests%rowtype;
  v_prev_status text;
  v_remaining integer;
  v_refund public.payment_records%rowtype;
begin
  if not public.is_admin() and not v_is_service then
    raise exception 'Admin authorization required.';
  end if;

  if p_amount_refunded_inr is null or p_amount_refunded_inr <= 0 then
    raise exception 'Refund amount must be positive.';
  end if;

  if length(trim(coalesce(p_reason, ''))) < 3 then
    raise exception 'Refund reason is required.';
  end if;

  select * into v_quote from public.quotation_requests where id = p_quotation_id for update;
  if not found then
    raise exception 'Quotation not found.';
  end if;

  if p_amount_refunded_inr > coalesce(v_quote.total_verified_paid_inr, 0) then
    raise exception 'Refund amount cannot exceed total verified paid balance.';
  end if;

  v_prev_status := v_quote.status;
  v_remaining := greatest(0, coalesce(v_quote.total_verified_paid_inr, 0) - p_amount_refunded_inr);

  insert into public.payment_records (
    quotation_id, customer_id, amount_received_inr, payment_date,
    payment_method, payment_reference, confirmed_by, notes, record_type, currency, instruction_version
  ) values (
    p_quotation_id, v_quote.customer_id, p_amount_refunded_inr, current_date,
    trim(coalesce(p_method, 'Manual Refund')), trim(coalesce(p_reference, '')),
    v_uid, trim(p_reason), 'refund', 'INR', coalesce(v_quote.payment_instruction_version, 0)
  ) returning * into v_refund;

  update public.quotation_requests
  set
    total_verified_paid_inr = v_remaining,
    status = case when v_remaining = 0 then 'cancelled' else status end,
    payment_status = 'refunded',
    updated_at = now()
  where id = p_quotation_id
  returning * into v_quote;

  update public.invoices
  set status = 'cancelled'
  where quotation_id = p_quotation_id and v_remaining = 0;

  insert into public.quotation_status_history (
    quotation_id, actor_id, actor_role, previous_status, new_status, is_internal, note
  ) values (
    p_quotation_id, v_uid, 'admin', v_prev_status, v_quote.status, false,
    'Refund recorded (' || p_amount_refunded_inr || ' INR): ' || trim(p_reason)
  );

  return jsonb_build_object('refund', to_jsonb(v_refund), 'quotation', to_jsonb(v_quote));
end;
$$;

-- ============================================================================
-- 7. LEAST-PRIVILEGE AUTHENTICATED + SERVICE_ROLE GRANTS & RLS PARITY (FIXES 42501 ERRORS)
-- ============================================================================
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

grant usage on schema public to authenticated;
revoke all on table public.quotation_requests from public, anon;
grant select, update on table public.quotation_requests to authenticated;
revoke all on table public.quotation_status_history from public, anon;
grant select, insert on table public.quotation_status_history to authenticated;
grant insert on table public.customer_notifications to authenticated;

drop policy if exists "Admins insert customer notifications" on public.customer_notifications;
create policy "Admins insert customer notifications"
  on public.customer_notifications for insert
  to authenticated
  with check (public.is_admin());

do $$
declare
  v_tbl text;
  v_tables text[] := array[
    'profiles',
    'project_requests',
    'project_request_items',
    'project_request_notes',
    'customer_notifications',
    'service_categories',
    'service_catalog',
    'service_options',
    'quotation_requests',
    'quotation_guest_tokens',
    'quotation_items',
    'quotation_status_history',
    'payment_records',
    'invoices',
    'invoice_items',
    'email_delivery_logs',
    'contact_enquiries',
    'projects',
    'project_milestones',
    'project_milestone_items',
    'project_internal_notes',
    'project_activity_logs',
    'admin_notifications',
    'payment_gateway_events',
    'content_translations',
    'payment_submissions',
    'merchant_qr_codes',
    'email_webhook_events',
    'merchant_payment_settings',
    'admin_audit_logs'
  ];
begin
  grant usage on schema public to service_role;
  foreach v_tbl in array v_tables loop
    if to_regclass('public.' || v_tbl) is not null then
      execute format('grant all privileges on table public.%I to service_role', v_tbl);
    end if;
  end loop;
  grant usage, select on all sequences in schema public to service_role;
end $$;

notify pgrst, 'reload schema';
