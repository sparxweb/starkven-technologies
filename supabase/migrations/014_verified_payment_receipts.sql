-- 014_verified_payment_receipts.sql
-- Automated Verified Payment Receipt & Document Authenticity System.
-- Preserves all historical payment_records, invoices, and quotation_requests.

CREATE TABLE IF NOT EXISTS public.payment_receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_record_id uuid NOT NULL UNIQUE REFERENCES public.payment_records(id) ON DELETE CASCADE,
  quotation_id uuid NOT NULL REFERENCES public.quotation_requests(id) ON DELETE CASCADE,
  invoice_id uuid REFERENCES public.invoices(id) ON DELETE SET NULL,
  customer_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  receipt_number text NOT NULL UNIQUE,
  verification_id text NOT NULL UNIQUE,
  hmac_signature text NOT NULL,
  amount_received_inr integer NOT NULL CHECK (amount_received_inr > 0),
  payment_date text NOT NULL,
  payment_method text NOT NULL,
  payment_reference text,
  payer_name text,
  quote_ref text NOT NULL,
  package_name text,
  customer_name text NOT NULL,
  customer_email text,
  business_name text,
  pdf_storage_path text,
  pdf_status text NOT NULL DEFAULT 'pending' CHECK (pdf_status IN ('pending', 'generated', 'failed')),
  pdf_error text,
  receipt_status text NOT NULL DEFAULT 'verified' CHECK (receipt_status IN ('verified', 'revoked')),
  revoked_reason text,
  revoked_at timestamptz,
  revoked_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  version integer NOT NULL DEFAULT 1,
  verified_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  verified_at timestamptz NOT NULL DEFAULT now(),
  generated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payment_receipts_quotation
  ON public.payment_receipts (quotation_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_payment_receipts_verification_id
  ON public.payment_receipts (verification_id);

REVOKE ALL ON TABLE public.payment_receipts FROM public, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.payment_receipts TO authenticated;

ALTER TABLE public.payment_receipts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage payment receipts" ON public.payment_receipts;
CREATE POLICY "Admins manage payment receipts"
  ON public.payment_receipts
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Customers view own verified payment receipts" ON public.payment_receipts;
CREATE POLICY "Customers view own verified payment receipts"
  ON public.payment_receipts
  FOR SELECT
  TO authenticated
  USING (auth.uid() = customer_id AND receipt_status = 'verified');

-- Public verification RPC returning strictly limited non-PII receipt authenticity fields.
CREATE OR REPLACE FUNCTION public.verify_payment_receipt_public(p_verification_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.payment_receipts%ROWTYPE;
  v_clean_id text := upper(trim(coalesce(p_verification_id, '')));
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

  RETURN jsonb_build_object(
    'found', true,
    'business_name', 'STARKVEN Technologies',
    'receipt_number', v_row.receipt_number,
    'verification_id', v_row.verification_id,
    'amount_received_inr', v_row.amount_received_inr,
    'payment_date', v_row.payment_date,
    'receipt_status', v_row.receipt_status,
    'hmac_signature', v_row.hmac_signature,
    'quote_ref', v_row.quote_ref
  );
END;
$$;

REVOKE ALL ON FUNCTION public.verify_payment_receipt_public(text) FROM public;
GRANT EXECUTE ON FUNCTION public.verify_payment_receipt_public(text) TO anon, authenticated;
