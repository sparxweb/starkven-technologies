-- 013_simplify_google_form_payment_workflow.sql
-- Safe forward migration for the simplified Google Forms + Manual Admin Verification workflow.
-- Preserves all historical payment_records, payment_submissions, invoices, and admin_audit_logs.

ALTER TABLE public.quotation_requests
  ADD COLUMN IF NOT EXISTS payment_instructions_json jsonb DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS payment_instructions_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS google_form_url text,
  ADD COLUMN IF NOT EXISTS payment_qr_image_url text,
  ADD COLUMN IF NOT EXISTS agreed_initial_payment_inr integer;

ALTER TABLE public.quotation_requests
  DROP CONSTRAINT IF EXISTS quotation_requests_payment_status_check;

ALTER TABLE public.quotation_requests
  ADD CONSTRAINT quotation_requests_payment_status_check
  CHECK (
    payment_status IN (
      'unpaid',
      'instructions_not_sent',
      'instructions_sent',
      'payment_reported',
      'awaiting_admin_verification',
      'info_required',
      'paid',
      'verified_paid',
      'partially_paid',
      'payment_rejected',
      'refunded',
      'cancelled'
    )
  );

ALTER TABLE public.payment_records
  ADD COLUMN IF NOT EXISTS payer_name text,
  ADD COLUMN IF NOT EXISTS google_form_submission_ref text,
  ADD COLUMN IF NOT EXISTS bank_verified_checked boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS previous_payment_status text,
  ADD COLUMN IF NOT EXISTS new_payment_status text;

-- Ensure authenticated admins (enforced by RLS public.is_admin()) can read and update quotation_requests
GRANT SELECT, UPDATE ON TABLE public.quotation_requests TO authenticated;

-- Ensure payment_records has safe index on payment_reference to help detect duplicate transaction references
CREATE INDEX IF NOT EXISTS idx_payment_records_reference_lower
  ON public.payment_records (lower(payment_reference))
  WHERE payment_reference IS NOT NULL;
