-- 015_manual_google_form_and_receipt_v2.sql
-- Safe forward migration for manual Google Form tracking, cumulative receipt balances,
-- masked public verification, and explicit project approval metadata.

ALTER TABLE public.quotation_requests
  ADD COLUMN IF NOT EXISTS manual_form_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS manual_form_note text;

ALTER TABLE public.payment_receipts
  ADD COLUMN IF NOT EXISTS previously_verified_inr integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_quotation_inr integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_verified_to_date_inr integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS outstanding_balance_inr integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS payment_status_snapshot text;

ALTER TABLE public.projects
  DROP CONSTRAINT IF EXISTS projects_status_check;

ALTER TABLE public.projects
  ADD CONSTRAINT projects_status_check
  CHECK (status IN ('not_started', 'active', 'in_progress', 'under_review', 'completed', 'on_hold', 'cancelled'));

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS approved_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS approved_at timestamptz,
  ADD COLUMN IF NOT EXISTS approved_amount_inr integer,
  ADD COLUMN IF NOT EXISTS approved_payment_record_id uuid REFERENCES public.payment_records(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS approval_override_reason text;

-- Update public verification RPC to return masked customer name and currency without any PII
CREATE OR REPLACE FUNCTION public.verify_payment_receipt_public(p_verification_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.payment_receipts%ROWTYPE;
  v_clean_id text := upper(trim(coalesce(p_verification_id, '')));
  v_masked_name text := 'C***';
  v_parts text[];
  v_part text;
  v_masked_parts text[] := '{}';
BEGIN
  IF length(v_clean_id) < 12 OR v_clean_id !~ '^STK-PAY-[A-Z0-9-]+$' THEN
    RETURN jsonb_build_object('found', false);
  END IF;

  SELECT * INTO v_row
  FROM public.payment_receipts
  WHERE upper(verification_id) = v_clean_id
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', false);
  END IF;

  IF coalesce(trim(v_row.customer_name), '') <> '' THEN
    v_parts := regexp_split_to_array(trim(v_row.customer_name), '\s+');
    FOREACH v_part IN ARRAY v_parts LOOP
      IF length(v_part) <= 1 THEN
        v_masked_parts := array_append(v_masked_parts, v_part || '***');
      ELSE
        v_masked_parts := array_append(v_masked_parts, left(v_part, 1) || repeat('*', least(4, length(v_part) - 1)));
      END IF;
    END LOOP;
    v_masked_name := array_to_string(v_masked_parts, ' ');
  END IF;

  RETURN jsonb_build_object(
    'found', true,
    'business_name', 'STARKVEN Technologies',
    'receipt_number', v_row.receipt_number,
    'verification_id', v_row.verification_id,
    'amount_received_inr', v_row.amount_received_inr,
    'currency', 'INR',
    'payment_date', v_row.payment_date,
    'receipt_status', v_row.receipt_status,
    'masked_customer_name', v_masked_name
  );
END;
$$;

REVOKE ALL ON FUNCTION public.verify_payment_receipt_public(text) FROM public;
GRANT EXECUTE ON FUNCTION public.verify_payment_receipt_public(text) TO anon, authenticated;
