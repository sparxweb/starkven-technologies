# DATABASE AUDIT (`DATABASE_AUDIT.md`)

**Date:** 2026-12-13

## Tables & Migrations Audited
- `quotation_requests` (`005`, `006`, `011`, `013`)
- `quotation_items` (`005`)
- `profiles` (`001`–`004`, `008`, `009`, `010`)
- `payment_records` (`006`, `007`, `011`, `013`)
- `payment_submissions` (`011` — historical read-only archive preserved)
- `payment_receipts` (`014` — cryptographic verification ID, HMAC-SHA256, PDF storage path, status)
- `invoices` & `invoice_items` (`006`, `012`)
- `projects` & `project_milestones` (`010`)
- `admin_audit_logs` & `email_delivery_logs` (`006`, `012`)

## Required Forward Migration (`015_manual_google_form_and_receipt_v2.sql`)
1. `quotation_requests`: add `manual_form_sent_at timestamptz`, `manual_form_note text`.
2. `payment_receipts`: add `previously_verified_inr integer not null default 0`, `total_quotation_inr integer not null default 0`, `total_verified_to_date_inr integer not null default 0`, `outstanding_balance_inr integer not null default 0`, `payment_status_snapshot text`.
3. `projects`: expand `projects_status_check` to include `'active'`, add `approved_by uuid`, `approved_at timestamptz`, `approved_amount_inr integer`, `approved_payment_record_id uuid`, `approval_override_reason text`.
4. `verify_payment_receipt_public(p_verification_id)`: return masked `customer_name` (never full name/email/phone/notes) alongside `receipt_number`, `verification_id`, `amount_received_inr`, `currency`, `payment_date`, `receipt_status`.
5. No existing tables, financial rows, or audit logs are dropped.
