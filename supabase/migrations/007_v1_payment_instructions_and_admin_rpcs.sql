-- STARKVEN Technologies — Version 1 Payment Instructions, Email Logging & Admin RPCs
-- Additive, idempotent migration building on 006_v1_quotation_billing_and_invoices.sql.
-- Does NOT modify or delete existing quotations, customers, or 001-006 migrations.

-- ============================================================================
-- 1. ADD PAYMENT INSTRUCTIONS SNAPSHOT TO quotation_requests
-- ============================================================================
alter table public.quotation_requests
  add column if not exists payment_instructions_json jsonb not null default '{}'::jsonb;

-- ============================================================================
-- 2. EXTEND email_delivery_logs FOR SUBJECT, RETRIES & RENDERED CONTENT SNAPSHOT
-- ============================================================================
alter table public.email_delivery_logs
  add column if not exists subject text not null default '';

alter table public.email_delivery_logs
  add column if not exists retry_count integer not null default 0 check (retry_count >= 0);

alter table public.email_delivery_logs
  add column if not exists updated_at timestamptz not null default now();

-- ============================================================================
-- 3. SECURE 6-CHARACTER BILLING ID GENERATOR (Uppercase A-Z, 0-9)
-- ============================================================================
create or replace function public.generate_unique_billing_id()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_chars constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_bytes bytea;
  v_candidate text;
  v_attempt integer := 0;
  i integer;
begin
  loop
    v_attempt := v_attempt + 1;
    if v_attempt > 25 then
      raise exception 'Unable to generate unique 6-character billing ID after 25 attempts.';
    end if;

    v_bytes := gen_random_bytes(6);
    v_candidate := '';
    for i in 0..5 loop
      v_candidate := v_candidate || substr(v_chars, (get_byte(v_bytes, i) % length(v_chars)) + 1, 1);
    end loop;

    if not exists (select 1 from public.invoices where billing_id = v_candidate) then
      return v_candidate;
    end if;
  end loop;
end;
$$;

revoke all on function public.generate_unique_billing_id() from public, anon, authenticated;

-- ============================================================================
-- 4. ADMIN RPC: SEND / SAVE PAYMENT INSTRUCTIONS
-- ============================================================================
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
  v_quote public.quotation_requests%rowtype;
  v_prev_status text;
  v_instructions_json jsonb;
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

  if v_quote.payment_status in ('paid', 'verified_paid') or v_quote.status = 'paid' then
    raise exception 'Cannot send unpaid payment instructions for an already paid quotation.';
  end if;

  if v_quote.status = 'cancelled' then
    raise exception 'Cannot send payment instructions for a cancelled quotation.';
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
    payment_instructions_sent_at = now(),
    payment_instructions_json = v_instructions_json,
    updated_at = now()
  where id = p_quotation_id
  returning * into v_quote;

  insert into public.quotation_status_history (
    quotation_id, actor_id, actor_role, previous_status, new_status,
    is_internal, note
  )
  values (
    p_quotation_id, v_uid, 'admin', v_prev_status, 'payment_instructions_sent',
    false, 'Payment instructions recorded and issued by STARKVEN manager.'
  );

  return jsonb_build_object('quotation', to_jsonb(v_quote));
end;
$$;

revoke all on function public.admin_send_payment_instructions(uuid, text, text, integer, text) from public, anon;
grant execute on function public.admin_send_payment_instructions(uuid, text, text, integer, text) to authenticated;

-- ============================================================================
-- 5. ADMIN RPC: CONFIRM MANUAL PAYMENT & ISSUE UNIQUE 6-CHAR BILLING ID + INVOICE
-- ============================================================================
create or replace function public.admin_confirm_quotation_payment(
  p_quotation_id uuid,
  p_amount_received_inr integer,
  p_payment_date date,
  p_payment_method text,
  p_payment_reference text,
  p_notes text default '',
  p_idempotency_key text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_quote public.quotation_requests%rowtype;
  v_existing_invoice public.invoices%rowtype;
  v_payment_record public.payment_records%rowtype;
  v_invoice public.invoices%rowtype;
  v_billing_id text;
  v_prev_status text;
  v_pkg_name text;
begin
  if not public.is_admin() and coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' then
    raise exception 'Admin authorization required.';
  end if;

  if p_amount_received_inr is null or p_amount_received_inr < 0 then
    raise exception 'Valid payment amount is required.';
  end if;

  if p_payment_date is null then
    raise exception 'Payment date is required.';
  end if;

  select * into v_quote
  from public.quotation_requests
  where id = p_quotation_id
  for update;

  if not found then
    raise exception 'Quotation not found.';
  end if;

  if v_quote.status = 'cancelled' then
    raise exception 'Cannot confirm payment for a cancelled quotation.';
  end if;

  -- Idempotency: if an invoice already exists for this quotation, return it without duplicating
  select * into v_existing_invoice
  from public.invoices
  where quotation_id = p_quotation_id
  limit 1;

  if found then
    return jsonb_build_object(
      'duplicate', true,
      'invoice', to_jsonb(v_existing_invoice),
      'quotation', to_jsonb(v_quote)
    );
  end if;

  v_prev_status := v_quote.status;
  v_billing_id := public.generate_unique_billing_id();
  v_pkg_name := coalesce(v_quote.project_json->>'package_name', 'STARKVEN Package');

  insert into public.payment_records (
    quotation_id,
    customer_id,
    amount_received_inr,
    payment_date,
    payment_method,
    payment_reference,
    confirmed_by,
    notes,
    idempotency_key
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
    nullif(trim(coalesce(p_idempotency_key, '')), '')
  )
  returning * into v_payment_record;

  insert into public.invoices (
    billing_id,
    quotation_id,
    payment_record_id,
    customer_id,
    quote_ref,
    status,
    amount_received_inr,
    one_time_total_inr,
    recurring_monthly_inr,
    tax_inr,
    payment_date,
    payment_method,
    payment_reference,
    client_snapshot_json
  )
  values (
    v_billing_id,
    p_quotation_id,
    v_payment_record.id,
    v_quote.customer_id,
    v_quote.quote_ref,
    'paid',
    p_amount_received_inr,
    v_quote.one_time_subtotal_inr + v_quote.extras_one_time_inr,
    v_quote.ongoing_monthly_total_inr,
    v_quote.tax_inr,
    p_payment_date,
    trim(coalesce(p_payment_method, '')),
    trim(coalesce(p_payment_reference, '')),
    jsonb_build_object(
      'contact', v_quote.contact_json,
      'business', v_quote.business_json,
      'project', v_quote.project_json,
      'budget', v_quote.budget_json
    )
  )
  returning * into v_invoice;

  -- Snapshot base package setup + month 1 + all quotation_items into invoice_items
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
    v_invoice.id,
    qi.service_name,
    qi.service_description,
    qi.billing_type,
    qi.quantity,
    qi.unit_price_inr,
    qi.line_total_inr
  from public.quotation_items qi
  where qi.quotation_id = p_quotation_id;

  update public.quotation_requests
  set
    status = 'paid',
    payment_status = 'paid',
    updated_at = now()
  where id = p_quotation_id
  returning * into v_quote;

  insert into public.quotation_status_history (
    quotation_id, actor_id, actor_role, previous_status, new_status,
    is_internal, note
  )
  values (
    p_quotation_id, v_uid, 'admin', v_prev_status, 'paid',
    false, 'Payment verified manually (' || trim(coalesce(p_payment_method, 'Manual')) || '). Billing ID: ' || v_billing_id
  );

  return jsonb_build_object(
    'duplicate', false,
    'invoice', to_jsonb(v_invoice),
    'payment_record', to_jsonb(v_payment_record),
    'quotation', to_jsonb(v_quote)
  );
end;
$$;

revoke all on function public.admin_confirm_quotation_payment(uuid, integer, date, text, text, text, text) from public, anon;
grant execute on function public.admin_confirm_quotation_payment(uuid, integer, date, text, text, text, text) to authenticated;

-- ============================================================================
-- 6. ADMIN RPC: CANCEL QUOTATION WITH REASON
-- ============================================================================
create or replace function public.admin_cancel_quotation(
  p_quotation_id uuid,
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
  v_prev_status text;
begin
  if not public.is_admin() and coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' then
    raise exception 'Admin authorization required.';
  end if;

  if length(trim(coalesce(p_reason, ''))) < 3 then
    raise exception 'Cancellation reason is required.';
  end if;

  select * into v_quote
  from public.quotation_requests
  where id = p_quotation_id
  for update;

  if not found then
    raise exception 'Quotation not found.';
  end if;

  if v_quote.payment_status in ('paid', 'verified_paid') or v_quote.status = 'paid' then
    raise exception 'Paid quotations cannot be cancelled here; handle refunds explicitly.';
  end if;

  v_prev_status := v_quote.status;

  update public.quotation_requests
  set
    status = 'cancelled',
    payment_status = 'cancelled',
    cancelled_reason = trim(p_reason),
    cancelled_at = now(),
    updated_at = now()
  where id = p_quotation_id
  returning * into v_quote;

  insert into public.quotation_status_history (
    quotation_id, actor_id, actor_role, previous_status, new_status,
    is_internal, note
  )
  values (
    p_quotation_id, v_uid, 'admin', v_prev_status, 'cancelled',
    false, 'Cancelled by manager: ' || trim(p_reason)
  );

  return jsonb_build_object('quotation', to_jsonb(v_quote));
end;
$$;

revoke all on function public.admin_cancel_quotation(uuid, text) from public, anon;
grant execute on function public.admin_cancel_quotation(uuid, text) to authenticated;

-- ============================================================================
-- 7. SERVER-SIDE EMAIL LOGGING HELPER RPC
-- ============================================================================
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
  v_log_id uuid;
begin
  if v_uid is null and coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' then
    raise exception 'Authentication required.';
  end if;

  insert into public.email_delivery_logs (
    quotation_id,
    recipient_email,
    email_type,
    subject,
    status,
    provider_message_id,
    error_message
  )
  values (
    p_quotation_id,
    lower(trim(coalesce(p_recipient_email, ''))),
    trim(coalesce(p_email_type, '')),
    trim(coalesce(p_subject, '')),
    p_status,
    p_provider_message_id,
    p_error_message
  )
  returning id into v_log_id;

  return v_log_id;
end;
$$;

revoke all on function public.log_email_delivery_event(uuid, text, text, text, text, text, text) from public, anon;
grant execute on function public.log_email_delivery_event(uuid, text, text, text, text, text, text) to authenticated;

notify pgrst, 'reload schema';
