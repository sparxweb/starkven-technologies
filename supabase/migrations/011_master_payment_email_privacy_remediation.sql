-- STARKVEN Technologies — Migration 011: Payment Workflow, Customer Reporting, QR Assets, Email Webhooks & Privacy
-- Strictly additive & backward-compatible with Migrations 001–010.
-- DO NOT execute automatically against production without owner review.

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. EMAIL DELIVERY LOGS: GRANULAR PROVIDER & WEBHOOK STATES
-- ============================================================================
alter table public.email_delivery_logs
  drop constraint if exists email_delivery_logs_status_check;

alter table public.email_delivery_logs
  add constraint email_delivery_logs_status_check
  check (
    status in (
      'queued',
      'sent',
      'delivered',
      'delivery_delayed',
      'bounced',
      'failed',
      'skipped_unconfigured'
    )
  );

alter table public.email_delivery_logs
  add column if not exists provider_event_status text,
  add column if not exists delivered_at timestamptz,
  add column if not exists bounced_at timestamptz,
  add column if not exists last_event_payload jsonb not null default '{}'::jsonb;

create index if not exists idx_email_logs_provider_message
  on public.email_delivery_logs(provider_message_id)
  where provider_message_id is not null;

-- ============================================================================
-- 2. EXPAND QUOTATION & PAYMENT STATE MACHINE (9 STATES + PARTIAL BALANCES)
-- ============================================================================
alter table public.quotation_requests
  drop constraint if exists quotation_requests_payment_status_check;

alter table public.quotation_requests
  add constraint quotation_requests_payment_status_check
  check (
    payment_status in (
      'unpaid',
      'instructions_not_sent',
      'instructions_sent',
      'payment_reported',
      'awaiting_admin_verification',
      'paid',
      'verified_paid',
      'partially_paid',
      'payment_rejected',
      'refunded',
      'cancelled'
    )
  );

alter table public.quotation_requests
  add column if not exists total_verified_paid_inr integer not null default 0 check (total_verified_paid_inr >= 0),
  add column if not exists payment_instructions_draft_json jsonb not null default '{}'::jsonb,
  add column if not exists payment_instruction_version integer not null default 0 check (payment_instruction_version >= 0),
  add column if not exists payment_instructions_versions_json jsonb not null default '[]'::jsonb;

-- ============================================================================
-- 3. CUSTOMER PAYMENT SUBMISSIONS (AWAITING VERIFICATION — NEVER AUTO-PAID)
-- ============================================================================
create table if not exists public.payment_submissions (
  id uuid primary key default gen_random_uuid(),
  quotation_id uuid not null references public.quotation_requests(id) on delete cascade,
  customer_id uuid not null references auth.users(id) on delete cascade,
  reported_amount_inr integer not null check (reported_amount_inr > 0),
  currency text not null default 'INR',
  payment_method text not null check (char_length(trim(payment_method)) >= 2),
  payment_date date not null,
  utr_reference text not null check (char_length(trim(utr_reference)) >= 4 and char_length(trim(utr_reference)) <= 160),
  payer_name text not null default '',
  customer_note text not null default '',
  evidence_storage_path text,
  evidence_mime_type text,
  evidence_expires_at timestamptz,
  verification_status text not null default 'awaiting_verification'
    check (verification_status in ('awaiting_verification', 'verified', 'partially_verified', 'rejected')),
  rejection_reason text not null default '',
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payment_submissions_quote
  on public.payment_submissions(quotation_id, created_at desc);
create index if not exists idx_payment_submissions_customer
  on public.payment_submissions(customer_id, created_at desc);
create unique index if not exists idx_payment_submissions_active_utr
  on public.payment_submissions(lower(trim(utr_reference)))
  where verification_status in ('awaiting_verification', 'verified', 'partially_verified');

drop trigger if exists trg_payment_submissions_updated_at on public.payment_submissions;
create trigger trg_payment_submissions_updated_at
  before update on public.payment_submissions
  for each row execute function public.set_updated_at();

revoke all on table public.payment_submissions from public, anon, authenticated;
grant select, insert on table public.payment_submissions to authenticated;
grant update (verification_status, rejection_reason, reviewed_by, reviewed_at, updated_at) on table public.payment_submissions to authenticated;

alter table public.payment_submissions enable row level security;

drop policy if exists "Customers view own submissions or admin views all" on public.payment_submissions;
create policy "Customers view own submissions or admin views all"
  on public.payment_submissions for select
  to authenticated
  using (auth.uid() = customer_id or public.is_admin());

drop policy if exists "Customers insert own unverified payment submission" on public.payment_submissions;
create policy "Customers insert own unverified payment submission"
  on public.payment_submissions for insert
  to authenticated
  with check (
    auth.uid() = customer_id
    and verification_status = 'awaiting_verification'
    and exists (
      select 1 from public.quotation_requests q
      where q.id = quotation_id and q.customer_id = auth.uid()
    )
  );

drop policy if exists "Admins update payment submissions" on public.payment_submissions;
create policy "Admins update payment submissions"
  on public.payment_submissions for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 4. CONTROLLED MERCHANT QR CODES REGISTRY (ADMIN-ONLY UPLOAD)
-- ============================================================================
create table if not exists public.merchant_qr_codes (
  id uuid primary key default gen_random_uuid(),
  label text not null check (char_length(trim(label)) >= 2),
  upi_id text not null check (char_length(trim(upi_id)) >= 3),
  payee_name text not null check (char_length(trim(payee_name)) >= 2),
  storage_path text not null,
  mime_type text not null,
  file_size_bytes integer not null check (file_size_bytes > 0 and file_size_bytes <= 2097152),
  version integer not null default 1 check (version >= 1),
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

revoke all on table public.merchant_qr_codes from public, anon, authenticated;
grant select, insert, update, delete on table public.merchant_qr_codes to authenticated;

alter table public.merchant_qr_codes enable row level security;

drop policy if exists "Admins manage merchant QR codes" on public.merchant_qr_codes;
create policy "Admins manage merchant QR codes"
  on public.merchant_qr_codes for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- 5. EXTEND PAYMENT_RECORDS FOR PARTIAL PAYMENTS, REFUNDS & UTR UNIQUENESS
-- ============================================================================
alter table public.payment_records
  add column if not exists record_type text not null default 'verified_payment'
    check (record_type in ('verified_payment', 'partial_payment', 'refund')),
  add column if not exists currency text not null default 'INR',
  add column if not exists submission_id uuid references public.payment_submissions(id) on delete set null,
  add column if not exists instruction_version integer check (instruction_version is null or instruction_version >= 0);

create unique index if not exists idx_payment_records_unique_reference
  on public.payment_records(lower(trim(payment_reference)))
  where length(trim(payment_reference)) >= 4 and record_type in ('verified_payment', 'partial_payment');

-- ============================================================================
-- 6. PRIVATE CONTROLLED SUPABASE STORAGE BUCKETS (PAYMENT EVIDENCE & QR ASSETS)
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('payment-evidence', 'payment-evidence', false, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'application/pdf']),
  ('payment-assets', 'payment-assets', false, 2097152, array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'])
on conflict (id) do nothing;

drop policy if exists "Customers upload own private payment evidence" on storage.objects;
create policy "Customers upload own private payment evidence"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'payment-evidence'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Customers and admins read authorized private payment evidence" on storage.objects;
create policy "Customers and admins read authorized private payment evidence"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'payment-evidence'
    and (
      public.is_admin()
      or (storage.foldername(name))[1] = auth.uid()::text
    )
  );

drop policy if exists "Admins manage private merchant QR payment assets" on storage.objects;
create policy "Admins manage private merchant QR payment assets"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'payment-assets' and public.is_admin())
  with check (bucket_id = 'payment-assets' and public.is_admin());

-- ============================================================================
-- 7. ATOMIC ADMIN VERIFICATION (FULL / PARTIAL), REJECTION & REFUND RPCs
-- ============================================================================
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
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_quote public.quotation_requests%rowtype;
  v_existing_idem public.payment_records%rowtype;
  v_existing_invoice public.invoices%rowtype;
  v_payment_record public.payment_records%rowtype;
  v_invoice public.invoices%rowtype;
  v_billing_id text;
  v_prev_status text;
  v_new_total_paid integer;
  v_is_partial boolean;
  v_next_status text;
  v_next_payment_status text;
  v_pkg_name text;
begin
  if not public.is_admin() and coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' then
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

  select * into v_quote
  from public.quotation_requests
  where id = p_quotation_id
  for update;

  if not found then
    raise exception 'Quotation not found.';
  end if;

  if v_quote.status = 'cancelled' or v_quote.payment_status = 'refunded' then
    raise exception 'Cannot confirm payment for a cancelled or refunded quotation.';
  end if;

  if p_idempotency_key is not null and trim(p_idempotency_key) <> '' then
    select * into v_existing_idem
    from public.payment_records
    where idempotency_key = trim(p_idempotency_key)
    limit 1;

    if found then
      select * into v_existing_invoice from public.invoices where quotation_id = p_quotation_id limit 1;
      return jsonb_build_object(
        'duplicate', true,
        'payment_record', to_jsonb(v_existing_idem),
        'invoice', to_jsonb(v_existing_invoice),
        'quotation', to_jsonb(v_quote)
      );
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
    quotation_id,
    customer_id,
    amount_received_inr,
    payment_date,
    payment_method,
    payment_reference,
    confirmed_by,
    notes,
    idempotency_key,
    record_type,
    currency,
    submission_id,
    instruction_version
  )
  values (
    p_quotation_id,
    v_quote.customer_id,
    p_amount_received_inr,
    p_payment_date,
    trim(coalesce(p_payment_method, '')),
    trim(coalesce(p_payment_reference, '')),
    v_uid,
    trim(coalesce(p_notes, '')),
    nullif(trim(coalesce(p_idempotency_key, '')), ''),
    case when v_is_partial then 'partial_payment' else 'verified_payment' end,
    'INR',
    p_submission_id,
    coalesce(p_instruction_version, v_quote.payment_instruction_version, 0)
  )
  returning * into v_payment_record;

  if p_submission_id is not null then
    update public.payment_submissions
    set
      verification_status = case when v_is_partial then 'partially_verified' else 'verified' end,
      reviewed_by = v_uid,
      reviewed_at = now(),
      updated_at = now()
    where id = p_submission_id and quotation_id = p_quotation_id;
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
    p_quotation_id, v_uid, 'admin', v_prev_status, v_next_payment_status,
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

revoke all on function public.admin_confirm_quotation_payment_v2(uuid, integer, date, text, text, text, uuid, text, integer) from public, anon;
grant execute on function public.admin_confirm_quotation_payment_v2(uuid, integer, date, text, text, text, uuid, text, integer) to authenticated;

create or replace function public.admin_reject_payment_submission(
  p_submission_id uuid,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_sub public.payment_submissions%rowtype;
  v_quote public.quotation_requests%rowtype;
begin
  if not public.is_admin() and coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' then
    raise exception 'Admin authorization required.';
  end if;

  if length(trim(coalesce(p_reason, ''))) < 3 then
    raise exception 'Rejection reason is required (at least 3 characters).';
  end if;

  select * into v_sub from public.payment_submissions where id = p_submission_id for update;
  if not found then
    raise exception 'Payment submission not found.';
  end if;

  update public.payment_submissions
  set
    verification_status = 'rejected',
    rejection_reason = trim(p_reason),
    reviewed_by = v_uid,
    reviewed_at = now(),
    updated_at = now()
  where id = p_submission_id
  returning * into v_sub;

  update public.quotation_requests
  set
    payment_status = case when total_verified_paid_inr > 0 then 'partially_paid' else 'payment_rejected' end,
    updated_at = now()
  where id = v_sub.quotation_id
  returning * into v_quote;

  insert into public.quotation_status_history (
    quotation_id, actor_id, actor_role, previous_status, new_status, is_internal, note
  ) values (
    v_sub.quotation_id, v_uid, 'admin', v_quote.status, 'payment_rejected', false,
    'Reported payment could not be verified: ' || trim(p_reason)
  );

  return jsonb_build_object('submission', to_jsonb(v_sub), 'quotation', to_jsonb(v_quote));
end;
$$;

revoke all on function public.admin_reject_payment_submission(uuid, text) from public, anon;
grant execute on function public.admin_reject_payment_submission(uuid, text) to authenticated;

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
  v_quote public.quotation_requests%rowtype;
  v_refund public.payment_records%rowtype;
begin
  if not public.is_admin() and coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' then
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
    total_verified_paid_inr = greatest(0, coalesce(total_verified_paid_inr, 0) - p_amount_refunded_inr),
    payment_status = 'refunded',
    updated_at = now()
  where id = p_quotation_id
  returning * into v_quote;

  insert into public.quotation_status_history (
    quotation_id, actor_id, actor_role, previous_status, new_status, is_internal, note
  ) values (
    p_quotation_id, v_uid, 'admin', v_quote.status, 'refunded', false,
    'Refund recorded (' || p_amount_refunded_inr || ' INR): ' || trim(p_reason)
  );

  return jsonb_build_object('refund', to_jsonb(v_refund), 'quotation', to_jsonb(v_quote));
end;
$$;

revoke all on function public.admin_record_refund(uuid, integer, text, text, text) from public, anon;
grant execute on function public.admin_record_refund(uuid, integer, text, text, text) to authenticated;

notify pgrst, 'reload schema';
