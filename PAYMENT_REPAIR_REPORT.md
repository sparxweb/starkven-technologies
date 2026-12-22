# PAYMENT REQUEST FAILURE — REPAIR REPORT (`PAYMENT_REPAIR_REPORT.md`)

**Date:** 2026-12-13  
**Status:** Repaired & Verified Locally (Not Deployed)

---

## 1. Root Cause Summary

Clicking **Send Google Form Payment Request** on `/admin/quotations/[id]` displayed `"Unable to save payment request."` because:

1. `POST /api/admin/quotations/[id]/instructions` updated `quotation_requests.payment_status` to `"instructions_sent"`.
2. On databases where Migration `011` (and `013`) has not yet been applied, `quotation_requests_payment_status_check` (from Migration `006`) only permits `'unpaid' | 'paid' | 'cancelled' | 'verified_paid'`, causing PostgreSQL SQLSTATE `23514` (`violates check constraint "quotation_requests_payment_status_check"`).
3. In `src/lib/security/api-guards.ts`, `sanitizeApiErrorMessage()` matched `"violates check constraint"` and returned the generic fallback `"Unable to save payment request."` instead of an actionable non-secret diagnostic message.
4. Additionally, `'info_required'` (used by `request_more_info` in `payment-action/route.ts`) had not yet been added to `quotation_requests_payment_status_check` in Migration `013`.

Full root-cause evidence is recorded in `PAYMENT_FAILURE_ROOT_CAUSE.md`.

---

## 2. Changes Made

1. **Migration `013_simplify_google_form_payment_workflow.sql`**:
   - Ensures `payment_instructions_json`, `payment_instructions_sent_at`, `google_form_url`, `payment_qr_image_url`, and `agreed_initial_payment_inr` exist on `public.quotation_requests`.
   - Expands `quotation_requests_payment_status_check` to include `'info_required'` alongside all canonical payment statuses.
   - Ensures `GRANT SELECT, UPDATE ON TABLE public.quotation_requests TO authenticated;`.
2. **Pre-`011`/`013` Resilient Save + Clear Email Diagnostics (`src/app/api/admin/quotations/[id]/instructions/route.ts`)**:
   - Attempts full `013` update; falls back cleanly to core columns if `013` columns are missing (`isMissingSchemaError`), and falls back safely to `status: "payment_instructions_sent"` + `payment_instructions_json` + `payment_instructions_sent_at` if `23514` check constraint blocks `'instructions_sent'` on a pre-`011` database.
   - Separates database save (`saved: true`) from email delivery (`emailStatus`, `emailError`) so email failures never hide a successful DB save and allow safe retry.
3. **Resilient `request_more_info` (`src/app/api/admin/quotations/[id]/payment-action/route.ts`)**:
   - Handles `23514` check constraint gracefully if `013` has not yet been applied on remote Supabase.
4. **Safe Error Diagnostics (`src/lib/security/api-guards.ts`)**:
   - `sanitizeApiErrorMessage()` now returns specific, non-secret messages for `violates check constraint` and `violates row-level security` rather than opaque fallbacks.
5. **UI Truthfulness (`src/components/admin/AdminQuotationActions.tsx`)**:
   - Shows warning styling (`ok: false`) whenever `saved: true` but `emailStatus !== "sent"`, preventing misleading green success banners when Resend is unconfigured or in testing mode.

---

## 3. Files Changed

- `PAYMENT_FAILURE_ROOT_CAUSE.md` (created)
- `PAYMENT_REPAIR_REPORT.md` (created)
- `supabase/migrations/013_simplify_google_form_payment_workflow.sql` (updated)
- `src/app/api/admin/quotations/[id]/instructions/route.ts` (updated)
- `src/app/api/admin/quotations/[id]/payment-action/route.ts` (updated)
- `src/lib/security/api-guards.ts` (updated)
- `src/components/admin/AdminQuotationActions.tsx` (updated)
- `tests/google-forms-payment.test.ts` (updated)

---

## 4. Migrations Status

- **`supabase/migrations/013_simplify_google_form_payment_workflow.sql`**: Created/updated in repository.
- **Remote Application Status**: **Not applied** to remote Supabase (code now works both before and after applying `011`–`013`).

---

## 5. Tests & Build Results (Executed After Final Edit)

| Check | Result |
|---|---|
| `npx tsc --noEmit` | **Passed** (0 errors) |
| `npm run lint` | **Passed** (0 errors, 0 warnings) |
| Unit & Integration Suite (`tests/*.test.ts`) | **73/73 Passed** (0 failed, 0 skipped) |
| `npm run build` | **Passed** (50 routes compiled cleanly) |

---

## 6. Exact Manual Steps Required in Supabase & Resend

1. **Apply Migrations in Supabase SQL Editor** (if not yet applied on remote):
   - Verify whether `011_master_payment_email_privacy_remediation.sql` and `012_master_stabilization_grants_settings_audit.sql` are applied, then execute `supabase/migrations/013_simplify_google_form_payment_workflow.sql` in **Supabase Dashboard → SQL Editor**.
2. **Configure Resend for External Client Emails** (if still using `onboarding@resend.dev`):
   - Verify your custom domain in **Resend Dashboard → Domains** (add SPF/DKIM DNS records).
   - Set `EMAIL_FROM` to an address on that verified domain (e.g. `STARKVEN Technologies <billing@yourdomain.com>`) and `EMAIL_TEST_MODE=false` in `.env.local` / hosting environment variables.
3. **Configure Google Form URL**:
   - Set `GOOGLE_PAYMENT_FORM_URL` in environment variables or paste it directly per quotation in `/admin/quotations/[id]`.
