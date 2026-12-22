# STARKVEN Technologies — Master Stabilization & Production Readiness Report

**Report Date:** December 9, 2026  
**Project:** STARKVEN Technologies (`starkven-technologies@0.1.0`)  
**Scope:** Master Engineering Audit (`PHASE_0_TECHNICAL_AUDIT.md`), Database Stabilization (`012`), Email Provider Modes A–D & Retry/Webhook Hardening, Centralized Bank/UPI Settings SSoT, Dynamic QR/PDF/Portal Parity, Shell & Layout Separation, Admin/Portal Data Accuracy, CSRF/UUID/Redirect Security Hardening, and Full Automated Verification.  
**Live Deployment / Prod DB Execution Status:** **None executed** (application remains undeployed; production Supabase schemas and customer records were not altered).

---

## Final Status Verdict

> ### **`CODE STABILIZED & VERIFIED — EXTERNAL CONFIGURATION & MIGRATION EXECUTION REQUIRED`**
>
> **Reason:** All source-level repairs (`PHASE_0_TECHNICAL_AUDIT.md` issues `#1`–`#20`) are implemented and verified with `npx tsc --noEmit` (`0` errors), `npm run lint` (`0` errors, `0` warnings), **63 / 63** automated unit/integration tests across `14` files, Next.js `16.4.6` Turbopack production build (`54/54` page workers), and live localhost HTTP verification (`25/25` routes, `4/4` edge `307` redirects, `11/11` API guards).  
> Live production readiness still requires owner action on **three external items**:
> 1. **Sequential Supabase Migrations (`010` -> `011` -> `012`):** Live read-only REST probe on December 9, 2026 confirmed `010` and `011` are not yet applied remotely (`404 PGRST205` / `400 42703`) and base tables lack `service_role` privileges (`403 / 42501`), which [`supabase/migrations/012_master_stabilization_grants_settings_audit.sql`](supabase/migrations/012_master_stabilization_grants_settings_audit.sql) resolves.
> 2. **Resend Custom Domain (`EMAIL_FROM`) & Webhook (`RESEND_WEBHOOK_SECRET`):** Live `GET https://api.resend.com/domains` returned `[]` (no verified custom domain) and `.env.local` uses `onboarding@resend.dev` with `RESEND_WEBHOOK_SECRET` unset.
> 3. **Merchant Payment Settings SSoT & Gateway Keys:** Save STARKVEN's verified business Bank Account / IFSC / UPI ID in `/admin/settings` after applying Migration `012` (zero fake defaults are seeded); configure `RAZORPAY_*` / `STRIPE_*` only if enabling online payment checkout.

---

## 1. Stabilization Matrix (`PHASE_0_TECHNICAL_AUDIT.md` Resolution Status)

| Area / Issue | Status | Resolution Details |
| :--- | :--- | :--- |
| Supabase `service_role` `42501` grants, `pgcrypto` `search_path`, `010`/`011` schema parity | **PARTIALLY FIXED** *(awaiting SQL run)* | Fixed in [`supabase/migrations/012_master_stabilization_grants_settings_audit.sql`](supabase/migrations/012_master_stabilization_grants_settings_audit.sql) (restores `service_role` grants across all 30 tables + sequences, fixes `extensions` search path, locks down `log_email_delivery_event`, fixes double-pay & refund RPC logic). Requires manual execution `010` -> `011` -> `012` in Supabase SQL Editor. |
| Email Modes A/B/C/D, testing gate (`onboarding@resend.dev`), `EMAIL_REPLY_TO`, test email | **FIXED** *(Resend domain pending)* | Implemented [`src/lib/email/config-validator.ts`](src/lib/email/config-validator.ts), [`src/lib/email/provider.ts`](src/lib/email/provider.ts), `sendAdminTestEmail()`, [`src/app/api/admin/settings/test-email/route.ts`](src/app/api/admin/settings/test-email/route.ts), and [`src/components/admin/AdminEmailSettingsCard.tsx`](src/components/admin/AdminEmailSettingsCard.tsx). Mode A blocks unpermitted external recipients before calling Resend (`TESTING_MODE_RECIPIENT_RESTRICTED`). Custom domain DNS verification in Resend remains **BLOCKED** pending owner DNS records. |
| Retry mis-routing, backoff, attempt history & `/admin/email-logs` pagination/UI | **FIXED** | Fixed [`src/app/api/admin/email-logs/[id]/retry/route.ts`](src/app/api/admin/email-logs/[id]/retry/route.ts) (accurate dispatch across all template types, QR reattachment, remaining balance, exponential backoff, max retry cap, optimistic lock, explicit `confirmResend` copy flow), [`src/components/admin/AdminEmailLogTable.tsx`](src/components/admin/AdminEmailLogTable.tsx) (desktop table + mobile cards + inspect modal), and [`src/app/admin/email-logs/page.tsx`](src/app/admin/email-logs/page.tsx) (server `.range()` pagination, SQL filters, all 10 statuses, error banner). |
| Svix webhook `v1,` prefix, `svix-id` dedup & monotonic state transitions | **FIXED** | Hardened [`src/lib/email/resend-webhook.ts`](src/lib/email/resend-webhook.ts) and [`src/app/api/webhooks/resend/route.ts`](src/app/api/webhooks/resend/route.ts) (`v1,` strict check, `email_webhook_events` replay table, `shouldApplyEmailWebhookStatus`, sanitized errors). Webhook delivery events remain **BLOCKED** externally until `RESEND_WEBHOOK_SECRET` is configured. |
| Email template localization (`en`/`fr`/`ar`/`ur` RTL) & `sanitizeHttpUrl` | **FIXED** | Added AR/UR RTL support, `bankBranch` plain-text rendering, contact enquiry email logging, and `http:`/`https:` URL sanitization in [`src/lib/email/quotations.ts`](src/lib/email/quotations.ts). |
| Centralized Merchant Bank & UPI Settings SSoT & bank/IFSC validation | **FIXED** | Added [`src/lib/payments/validation.ts`](src/lib/payments/validation.ts), [`src/lib/payments/settings.ts`](src/lib/payments/settings.ts), [`src/app/api/admin/settings/payment/route.ts`](src/app/api/admin/settings/payment/route.ts), and [`src/components/admin/AdminPaymentSettingsCard.tsx`](src/components/admin/AdminPaymentSettingsCard.tsx). Real business credentials await owner input in `/admin/settings` (zero dummy defaults). |
| Dynamic UPI QR precision/currency/expiry guards, deactivate UI & instruction atomicity | **FIXED** | Updated [`src/lib/payments/qr.ts`](src/lib/payments/qr.ts) (rejects `<= 0` & non-INR instead of coercing ₹1; 2-decimal paise), [`src/components/admin/AdminQuotationActions.tsx`](src/components/admin/AdminQuotationActions.tsx) (declined/expired/refunded locks, stale QR invalidation, deactivate control, `resendReason`, `<iframe srcDoc>` preview, idempotency), and [`src/app/api/admin/quotations/[id]/instructions/route.ts`](src/app/api/admin/quotations/[id]/instructions/route.ts). |
| Portal & Quotation PDF structured Bank/UPI/QR visibility + masked refs + `v2` webhook RPC | **FIXED** | Added [`src/components/portal/PortalPaymentInstructionsCard.tsx`](src/components/portal/PortalPaymentInstructionsCard.tsx), wired portal pages & [`src/lib/pdf/documents.ts`](src/lib/pdf/documents.ts), masked `payment_reference` in `/admin/invoices` & `/portal/payments`, updated `webhooks/payments` to call `admin_confirm_quotation_payment_v2`, and hardened `/api/portal/payments/initiate` remaining balance checks. |
| Duplicate public `<Navbar />` / nested `<main>` inside `/admin` & Portal mobile nav | **FIXED** | Added [`src/components/layout/RootChrome.tsx`](src/components/layout/RootChrome.tsx) + [`src/lib/layout/chrome-path.ts`](src/lib/layout/chrome-path.ts), updated [`src/app/layout.tsx`](src/app/layout.tsx), [`src/components/admin/AdminShell.tsx`](src/components/admin/AdminShell.tsx) (mobile drawer `role="dialog"`, `Escape`, scroll lock, `<main id="main-content">`), [`src/components/portal/PortalShell.tsx`](src/components/portal/PortalShell.tsx) (removed nested `<main>`, collapsible mobile menu), and added `/admin` & `/portal` `loading.tsx`/`error.tsx`. |
| Broken `/admin/payments` + CSV filters, refund KPI inclusion & false empty states | **FIXED** | Extracted shared filters in [`src/lib/admin/queries.ts`](src/lib/admin/queries.ts), repaired `/admin/payments`, `/admin/invoices`, `/admin/projects` pagination links, `/admin/quotations`, `/admin/clients`, `/admin` KPIs (refunds excluded/netted), and surfaced explicit Supabase error banners across admin & portal pages. |
| Backslash open redirect, SQL error leaks, CSRF `Origin`, UUID validation, audit redaction | **FIXED** | Hardened `sanitizeNextPath` in [`src/lib/supabase/config.ts`](src/lib/supabase/config.ts), added [`src/lib/security/api-guards.ts`](src/lib/security/api-guards.ts) and [`src/lib/audit/admin-audit.ts`](src/lib/audit/admin-audit.ts) across mutating APIs, tightened [`src/lib/supabase/schema-guard.ts`](src/lib/supabase/schema-guard.ts), and checked `evidence_expires_at`. |
| CSP `'unsafe-inline'` in `next.config.ts` & per-instance contact rate limiter | **NOT APPLICABLE** *(Architecture Note)* | CSP keeps `'unsafe-inline'` in `script-src` for Next.js framework inline scripts/theme bootstrap; edge/WAF rate limiting recommended in production alongside in-app guards. |
| Authenticated live Chrome interactive QA on migrated `/admin/*` & `/portal/*` | **BLOCKED** *(Sandbox & Migrations)* | Headless/interactive browser automation inside the offline Windows sandbox awaits owner migration execution (`010 -> 011 -> 012`) and live session verification outside the sandbox. |

---

## 2. Database Changes (`supabase/migrations/012_master_stabilization_grants_settings_audit.sql`)

Created additive, idempotent [`supabase/migrations/012_master_stabilization_grants_settings_audit.sql`](supabase/migrations/012_master_stabilization_grants_settings_audit.sql) (**not executed against remote DB**):

- Fixes `pgcrypto` `search_path = public, extensions` on `generate_unique_billing_id()` and `set_updated_at()`.
- Grants explicit `ALL` table & sequence privileges to `service_role` across all `30` public tables (`quotation_requests`, `payment_records`, `email_delivery_logs`, `customer_notifications`, `quotation_items`, `merchant_payment_settings`, `admin_audit_logs`, `email_webhook_events`, etc.) and grants `UPDATE` on `email_delivery_logs` to `authenticated`.
- Tightens `public.log_email_delivery_event` RPC against unauthorized customer spoofing.
- Expands `email_delivery_logs` status constraint (`queued`, `sending`, `sent`, `delivered`, `delivery_delayed`, `bounced`, `failed`, `retry_pending`, `cancelled`, `skipped_unconfigured`) + adds tracing columns (`customer_id`, `sender_email`, `reply_to_email`, `error_code`, `last_attempt_at`, `attempt_history_json`, `idempotency_key`, `is_test`, `superseded_by_log_id`).
- Creates RLS-protected `public.email_webhook_events` (`svix_id` unique index), `public.merchant_payment_settings` (centralized SSoT, zero dummy defaults), and append-only `public.admin_audit_logs`.
- Updates `customer_respond_quotation`, `admin_send_payment_instructions`, `admin_confirm_quotation_payment_v2`, and `admin_record_refund` to reject duplicate overpayments, validate `p_submission_id`, cap refunds to `total_verified_paid_inr`, and sync `invoices.status`.

---

## 3. Verification Results (Re-Run After Final Code & Test Edits)

| Check | Command | Exit Code | Observed Output |
| :--- | :--- | :---: | :--- |
| TypeScript Check | `npx tsc --noEmit` | `0` | **`0` errors** across workspace |
| ESLint Check | `npm run lint` | `0` | **`0` errors, `0` warnings** (`eslint-config-next`) |
| Test Compilation | `npx tsc -p scratch/tsconfig.test.json` | `0` | Compiled all `14` test files + source dependencies cleanly |
| Automated Test Suite | `node -r scratch/alias.cjs --test` (`14` test files) | `0` | **`63 / 63` passed, `0` failed, `0` skipped** (`duration_ms: 2304.4`) |
| Production Build | `npm run build` (`Next.js 16.4.6` Turbopack) | `0` | Compiled cleanly (`6.6s`), TS finished (`4.9s`), **`54/54` static/page workers** (`641ms`) |
| Local Server E2E Probe | `node scratch/e2e-verify.cjs` (`next start -H 127.0.0.1:3001`) | `0` | **`25/25` routes passed**, **`4/4` edge `307` redirects** (`/admin`, `/portal`, `/admin/quotations`, `/portal/requests`), **`11/11` API guards** (`401` on `10` admin/portal routes, `503` on unconfigured `/api/webhooks/resend`), all security headers present (`csp: true`, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) |

**Automated Test Files Covered (`14` files, `63` passing cases):**
`admin-access.test.ts`, `admin-bootstrap.test.ts`, `admin-phase2.test.ts`, `auth-validation.test.ts`, `contact-validation.test.ts`, `email-quotations.test.ts`, `i18n-french.test.ts`, `master-features.test.ts`, `password-recovery.test.ts`, `payment-remediation.test.ts`, `pdf-documents.test.ts`, `portal-configurator.test.ts`, `preferences-currency.test.ts`, **`stabilization.test.ts`** (8 new test suites covering shell separation, backslash open redirects, error sanitization/audit redaction, Email Modes A–D & test recipient gating, Svix `v1,` + monotonic webhook transitions, IFSC/bank/URL/QR precision rules, admin payment filters/refunds, and EN/FR/AR/UR email rendering).

---

## 4. Prioritized Manual Owner Actions Required Before Live Launch

1. **Execute SQL Migrations in Supabase SQL Editor (Strictly In Order):**
   - Back up Supabase first, then execute `010` -> `011` -> `012` sequentially using [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) and run the verification SQL queries at the bottom of Phase A1/A2/A3.
2. **Configure Verified Sender Domain & Webhook in Resend + `.env.local` / Hosting:**
   - Add your custom domain in Resend Dashboard, publish SPF, DKIM, and DMARC DNS records until status is `verified`.
   - Set `EMAIL_PROVIDER=resend`, `EMAIL_FROM="STARKVEN Technologies <billing@yourdomain.com>"`, `EMAIL_REPLY_TO="starkventech@gmail.com"`, `EMAIL_TEST_MODE=false`, and `RESEND_WEBHOOK_SECRET="whsec_..."` (after registering `https://<your-domain>/api/webhooks/resend`).
   - Optionally set `NEXT_PUBLIC_SITE_URL="https://<your-domain>"` in production hosting.
3. **Save Merchant Payment Settings in `/admin/settings`:**
   - Log in to `/admin/settings`, enter STARKVEN's verified Bank Account Holder Name, Account Number, IFSC, Bank Name, Branch, and Merchant UPI ID / Payee Name, and click **Send Test Email** to confirm live delivery.
4. **Post-Migration Authenticated Browser Verification & Online Audit:**
   - Run `npm audit` from an online machine.
   - Verify authenticated `/admin/*` and `/portal/*` flows in Chrome against the migrated Supabase instance, plus Google Lighthouse against your staging `https://` origin.
