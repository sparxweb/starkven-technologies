-- 016_pgcrypto_and_hashed_receipt_tokens.sql
-- 1. Root-cause fix for: "function gen_random_bytes(integer) does not exist"
--    On Supabase PostgreSQL, pgcrypto is installed in the `extensions` schema.
--    Ensure pgcrypto is enabled and `public.generate_unique_billing_id()` resolves `extensions.gen_random_bytes`.
-- 2. Upgrade `public.payment_receipts` to store SHA-256 hashed verification tokens (`verification_token_hash`)
--    and support `/verify-receipt` public verification without exposing raw secrets or customer PII.

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

CREATE OR REPLACE FUNCTION public.generate_unique_billing_id()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_bytes bytea;
  v_code text;
  v_idx integer;
  v_attempt integer := 0;
BEGIN
  LOOP
    v_attempt := v_attempt + 1;
    v_bytes := extensions.gen_random_bytes(6);
    v_code := '';
    FOR v_idx IN 0..5 LOOP
      v_code := v_code || substr(v_chars, (get_byte(v_bytes, v_idx) % length(v_chars)) + 1, 1);
    END LOOP;

    IF NOT EXISTS (SELECT 1 FROM public.invoices WHERE billing_id = v_code) THEN
      RETURN v_code;
    END IF;

    IF v_attempt >= 30 THEN
      RAISE EXCEPTION 'Unable to allocate unique 6-character Billing ID after 30 attempts.';
    END IF;
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION public.generate_unique_billing_id() FROM public, anon, authenticated;

-- Upgrade payment_receipts for hashed verification tokens (only SHA-256 hash stored, never plaintext secret)
ALTER TABLE public.payment_receipts
  ADD COLUMN IF NOT EXISTS verification_token_hash text,
  ADD COLUMN IF NOT EXISTS currency text NOT NULL DEFAULT 'INR';

CREATE UNIQUE INDEX IF NOT EXISTS idx_payment_receipts_token_hash
  ON public.payment_receipts (verification_token_hash)
  WHERE verification_token_hash IS NOT NULL;

-- Secure public lookup RPC by receipt_number + SHA-256 token hash (returns ONLY non-PII fields)
CREATE OR REPLACE FUNCTION public.verify_receipt_by_number_and_hash(
  p_receipt_number text,
  p_token_hash text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.payment_receipts%ROWTYPE;
  v_clean_rcp text := upper(trim(coalesce(p_receipt_number, '')));
  v_clean_hash text := lower(trim(coalesce(p_token_hash, '')));
BEGIN
  IF length(v_clean_rcp) < 10 OR length(v_clean_hash) <> 64 THEN
    RETURN jsonb_build_object('verified', false, 'status', 'NOT_VERIFIED');
  END IF;

  SELECT * INTO v_row
  FROM public.payment_receipts
  WHERE upper(receipt_number) = v_clean_rcp
    AND verification_token_hash = v_clean_hash
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('verified', false, 'status', 'NOT_VERIFIED');
  END IF;

  IF v_row.receipt_status = 'revoked' THEN
    RETURN jsonb_build_object(
      'verified', false,
      'status', 'REVOKED',
      'receipt_number', v_row.receipt_number,
      'issuing_organization', 'STARKVEN Technologies',
      'issue_date', coalesce(v_row.generated_at::date::text, v_row.payment_date),
      'payment_status', coalesce(v_row.payment_status_snapshot, 'REVOKED'),
      'amount_received_inr', v_row.amount_received_inr,
      'currency', v_row.currency
    );
  END IF;

  RETURN jsonb_build_object(
    'verified', true,
    'status', 'VERIFIED',
    'receipt_number', v_row.receipt_number,
    'issuing_organization', 'STARKVEN Technologies',
    'issue_date', coalesce(v_row.generated_at::date::text, v_row.payment_date),
    'payment_status', coalesce(v_row.payment_status_snapshot, 'VERIFIED'),
    'amount_received_inr', v_row.amount_received_inr,
    'currency', v_row.currency
  );
END;
$$;

REVOKE ALL ON FUNCTION public.verify_receipt_by_number_and_hash(text, text) FROM public;
GRANT EXECUTE ON FUNCTION public.verify_receipt_by_number_and_hash(text, text) TO anon, authenticated;
