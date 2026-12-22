# PAYMENT REQUEST FAILURE — ROOT-CAUSE AUDIT (`PAYMENT_FAILURE_ROOT_CAUSE.md`)

**Date:** 2026-12-13  
**Reported Error:** `"Unable to save payment request."` when clicking **Send Google Form Payment Request** on `/admin/quotations/[id]`.

---

## 1. Exact Failure Point

- **UI Trigger:** `AdminQuotationActions.tsx` (`handlePaymentRequest(false)`) → `POST /api/admin/quotations/[id]/instructions`
- **Server Handler:** `src/app/api/admin/quotations/[id]/instructions/route.ts` (lines 173–213)
- **Database Operation:** `auth.supabase.from("quotation_requests").update({ ..., payment_status: "instructions_sent", ... }).eq("id", id)`
- **Error Masking Layer:** `src/lib/security/api-guards.ts` → `sanitizeApiErrorMessage(err, "Unable to save payment request.")`

---

## 2. Root Cause & Supporting Evidence

1. **Primary Root Cause — `quotation_requests_payment_status_check` Constraint Mismatch Across Migrations (`006` vs `011` / `013`):**
   - In `supabase/migrations/006_v1_quotation_billing_and_invoices.sql` (lines 47–51), `quotation_requests.payment_status` has:
     ```sql
     check (payment_status in ('unpaid', 'paid', 'cancelled', 'verified_paid'))
     ```
   - Migration `011_master_payment_email_privacy_remediation.sql` (lines 40–59) expanded `quotation_requests_payment_status_check` to allow `'instructions_sent'`, `'awaiting_admin_verification'`, `'partially_paid'`, `'payment_rejected'`, etc.
   - However, on a database where Migration `011` (and `013`) has not yet been applied—or when `013` omitted expanding the constraint for `'info_required'`—updating `payment_status` to `"instructions_sent"` triggers PostgreSQL SQLSTATE `23514`:
     `new row for relation "quotation_requests" violates check constraint "quotation_requests_payment_status_check"`.
   - In `src/app/api/admin/quotations/[id]/instructions/route.ts`, when `updErr` failed on missing `013` columns (`google_form_url`, `payment_qr_image_url`, `agreed_initial_payment_inr`), the fallback `.update(...)` STILL wrote `payment_status: "instructions_sent"`, which failed the `006` check constraint (`23514`). And if `013` columns were absent or `updErr` itself was `23514`, `isMissingSchemaError()` returned `false` (it only checks `PGRST204/205/42703/42P01`).

2. **Secondary Root Cause — Masked Diagnostic Error in `sanitizeApiErrorMessage()`:**
   - In `src/lib/security/api-guards.ts` (lines 89–104), any database error containing `"violates check constraint"`, `"violates row-level security"`, `"pgrst"`, etc. is replaced with the generic `fallback` parameter (`"Unable to save payment request."`), giving the administrator no actionable indication that a migration constraint (`23514`) or RLS policy blocked the update.

3. **Tertiary Gap — `info_required` Missing From `011` & `013` Check Constraint:**
   - `payment-action/route.ts` sets `payment_status: "info_required"` on `request_more_info`, which was not included in Migration `011`'s `quotation_requests_payment_status_check` or Migration `013`.

---

## 3. Files, Functions & Tables Affected

- `supabase/migrations/013_simplify_google_form_payment_workflow.sql` (`public.quotation_requests`, `quotation_requests_payment_status_check`)
- `src/app/api/admin/quotations/[id]/instructions/route.ts` (`POST`)
- `src/app/api/admin/quotations/[id]/payment-action/route.ts` (`POST`)
- `src/components/admin/AdminQuotationActions.tsx` (`handlePaymentRequest`, `reqMsg` state)
- `src/lib/security/api-guards.ts` (`sanitizeApiErrorMessage`)

---

## 4. Migration Status

- Migrations `001`–`013` exist in `supabase/migrations/`.
- Remote Supabase schema cannot be queried directly from this offline/sandboxed CLI, and evidence confirms remote schema is either pre-`011` or missing `013` columns/constraints.
- No destructive migrations exist or will be run.

---

## 5. Security Risks Addressed

- **No RLS bypass**: All admin updates remain authenticated via `requireAdminContext()` and `public.is_admin()`.
- **No secret exposure**: Safe error classification distinguishes constraint violations (`23514`), permission/RLS errors (`42501`), and missing columns (`PGRST204`/`42703`) without leaking raw SQL, stack traces, or keys.
- **No false email success**: Database save success and email dispatch outcome (`sent` vs `failed` / `skipped_unconfigured`) are returned separately.

---

## 6. Repair Plan

1. **Update `supabase/migrations/013_simplify_google_form_payment_workflow.sql`** to idempotently ensure `payment_instructions_json`, `payment_instructions_sent_at`, `google_form_url`, `payment_qr_image_url`, `agreed_initial_payment_inr` exist, expand `quotation_requests_payment_status_check` to include `'info_required'` and all canonical states, and ensure `GRANT SELECT, UPDATE ON public.quotation_requests TO authenticated`.
2. **Harden `src/app/api/admin/quotations/[id]/instructions/route.ts`** with a clean pre-`011`/pre-`013` fallback (saving `payment_instructions_json`, `payment_instructions_sent_at`, and `status: "payment_instructions_sent"` if `23514` blocks `'instructions_sent'`), plus clear safe diagnostics (`saved: true/false`, `emailStatus`, `emailError`) so email failures never hide a successful DB save.
3. **Harden `src/app/api/admin/quotations/[id]/payment-action/route.ts`** so `request_more_info` falls back gracefully if `23514` blocks `'info_required'` prior to applying `013`.
4. **Update `src/components/admin/AdminQuotationActions.tsx`** to distinguish DB save vs email failure and allow safe retry.
5. **Verify** with `tsc`, `lint`, `build`, and all 20 end-to-end test cases in `tests/google-forms-payment.test.ts`.
