# Phase 0 — Technical Audit & Root-Cause Register (STARKVEN Technologies)

**Audit Timestamp:** December 9, 2026  
**Audit Scope:** Full read-only inspection of `src/`, `supabase/migrations/001`–`011`, `supabase/templates/`, `.env.example`, `.env.local` variable keys (zero secret values logged), live non-mutating Supabase REST schema probe, and live Resend Domains API inspection.  
**Safety Compliance:** Zero source files modified prior to completing this audit; zero production database mutations executed; zero fake data or secrets added.

---

## 1. Confirmed Platform & Configuration Baseline

- **Frontend / Server Stack:** Next.js `16.4.6` (App Router + Turbopack, `src/proxy.ts`), React `19`, TypeScript `5.7`, Tailwind CSS v4, `@fontsource/manrope`, `@fontsource/space-grotesk`, `framer-motion`, `lucide-react`, `qrcode`, `pdf-lib`.
- **Backend / Auth / DB:** `@supabase/ssr` (`^0.12.7`) + `@supabase/supabase-js` (`^2.120.0`), PostgreSQL + Supabase Auth + Storage + Row Level Security.
- **Email Provider Layer:** Resend REST API (`https://api.resend.com/emails`, `https://api.resend.com/domains`). No in-app SMTP/nodemailer client exists yet (`.env.example` documents Resend SMTP only for Supabase Dashboard Auth).
- **Live `.env.local` Keys Present (Names Only):** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `RESEND_API_KEY`, `EMAIL_FROM` (`STARKVEN Technologies <onboarding@resend.dev>`), `MANAGER_NOTIFICATION_EMAIL` (`starkventech@gmail.com`), `SUPABASE_SERVICE_ROLE_KEY`. **Missing:** `EMAIL_REPLY_TO`, `EMAIL_TEST_MODE`, `EMAIL_PROVIDER`, `RESEND_WEBHOOK_SECRET`, `NEXT_PUBLIC_SITE_URL` (`localhost` fallback in dev).
- **Live Resend Domains Probe:** `GET https://api.resend.com/domains` returned `{ ok: true, domains: [] }` (**zero verified custom sending domains**).

---

## 2. Remote Supabase Schema & Migration Audit (Phase 3.1)

Live non-mutating PostgREST checks against the configured Supabase project revealed:

| Migration Range | Remote Status | Exact Finding |
|---|---|---|
| `001`–`004` (`profiles`, `project_requests`, `customer_notifications`, role triggers) | **Applied** | `profiles` readable (`count = 3`). `003` has re-run regression hazard if run after `004`/`009`/`010`. |
| `005`–`007` (`quotation_requests`, `quotation_items`, `payment_records`, `email_delivery_logs`, `invoices`, RPCs) | **Applied (Partial Grants Bug)** | Tables exist, **but `service_role` queries fail with HTTP `403` / SQLSTATE `42501` (`permission denied for table ...`)** on `quotation_requests`, `quotation_items`, `payment_records`, `email_delivery_logs`, and `customer_notifications` because `008` only granted `service_role` on `profiles` and `customer_notifications` insert! Additionally, `006` omitted `GRANT UPDATE` on `email_delivery_logs` to `authenticated`. |
| `010_master_completion_operations_and_i18n.sql` | **Case A: Not Applied** | All `010` tables (`contact_enquiries`, `projects`, `project_milestones`, `project_milestone_items`, `project_internal_notes`, `project_activity_logs`, `admin_notifications`, `payment_gateway_events`, `content_translations`) return `404 / PGRST205`. `quotation_requests.customer_decision` and `customer_notifications.event_type` / `.href` return `400 / 42703`. |
| `011_master_payment_email_privacy_remediation.sql` | **Not Applied** | `payment_submissions` and `merchant_qr_codes` return `404 / PGRST205`; `storage.buckets` is `[]` (no `payment-evidence` or `payment-assets` buckets); all `011` columns (`payment_instruction_version`, `delivered_at`, `instruction_version`, etc.) return `400 / 42703`. |

### Potentially Destructive / High-Risk Database Findings (Stopped & Explained Before Applying)
1. **Zero `DROP TABLE` / `TRUNCATE` in Migrations `001`–`011`:** Statements are additive except constraint replacements (`002`/`003`/`010`/`011`), where re-running `002` or `003` after `010` would drop the 30-language/23-currency `profiles` check constraints and fail on existing rows.
2. **Broken `007` Email Log RPC Security:** `public.log_email_delivery_event` (`007:401-448`) is `SECURITY DEFINER`, `GRANT EXECUTE TO authenticated`, and only checks `v_uid is not null` — letting any logged-in customer forge `email_delivery_logs` entries for arbitrary quotations.
3. **Double-Payment & Refund State Bugs in `011`:** `admin_confirm_quotation_payment_v2` (`011:278`) never rejects already-`paid`/`verified_paid` quotations, allowing duplicate ledger rows & receipt emails. `admin_record_refund` (`011:551`) leaves `quotation_requests.status = 'paid'`, skips `amount <= total_verified_paid_inr` bounds checks, and ignores `invoices.status`.
4. **`pgcrypto` Search Path Risk (`007:26-58`):** `generate_unique_billing_id()` sets `search_path = public`, which breaks if `pgcrypto` is installed in schema `extensions` on hosted Supabase.
5. **Production Approval Required:** Neither `010`, `011`, nor our planned `012_master_stabilization_grants_settings_audit.sql` will be executed automatically against the live remote Supabase database. SQL files will be staged with verification queries for manual owner approval/execution.

---

## 3. Confirmed Application & Code Issues Register

### A. Email Delivery, Retries, Webhooks & Settings (Phase 1)
1. **Testing Sender Not Blocked for External Recipients (`src/lib/email/quotations.ts:204-224`):** `sendViaResend` warns in `config-validator.ts` on `onboarding@resend.dev` (`testing_sender_restricted`) but still fires Resend API calls to customer addresses, guaranteeing failures in email logs.
2. **Missing Multi-Mode Config & Env Support:** Missing `EMAIL_PROVIDER` (Mode A testing / Mode B verified production / Mode C configurable relay/SMTP / Mode D disabled), `EMAIL_REPLY_TO` (auto-attached reply-to), and `EMAIL_TEST_MODE` (safe recipient restriction / `[TEST]` tagging).
3. **Critical Retry Mis-Routing (`src/app/api/admin/email-logs/[id]/retry/route.ts:92-154`):** Every email type except `paid_receipt`, `paid_receipt_resend`, and `quotation_cancelled` falls through to `else` -> **`sendPaymentInstructionsEmail`**, mis-sending payment instructions when retrying failed acknowledgements, manager notifications, milestone updates, rejections, or refunds! Also drops QR attachments, uses stale amount instead of remaining balance, leaves original log row stuck as `failed`/`bounced`, lacks exponential backoff/cooldown, and fails silently when updating `retry_count` due to missing `006` `UPDATE` grant.
4. **Incomplete State Machine (`011:14-25`, `admin/email-logs/page.tsx`):** Missing `SENDING`, `RETRY_PENDING`, and `CANCELLED` lifecycle states, plus `error_code`, `sender_email`, `reply_to_email`, `attempt_history_json`, and `last_attempt_at`.
5. **Webhook Vulnerabilities (`src/app/api/webhooks/resend/route.ts:71-95`, `src/lib/email/resend-webhook.ts:57`):** Accepts unprefixed signature strings without `v1,`, lacks `svix-id` replay deduplication table, allows out-of-order status downgrades (`delivered` -> `sent`), never updates `updated_at`, and currently fails at runtime remotely due to missing `service_role` grant (`42501`) on `email_delivery_logs`.
6. **Email Template Localization & Contact Log Gaps (`src/lib/email/quotations.ts`):** `renderPaymentInstructionsEmailContent` plain-text drops `bankBranch` & Arabic/Urdu; `paymentLinkUrl` lacks `http:`/`https:` check (stored XSS risk in email + preview `dangerouslySetInnerHTML`); non-instruction templates (`acknowledgement`, `paid_receipt`, `cancellation`, `contact`, `milestone`, `rejection`, `refund`) fall back to EN/FR even for `ar`/`ur` users; `sendContactEnquiryEmails` never writes `email_delivery_logs`.
7. **Missing Admin Email Test Action & Settings Controls (`src/app/admin/settings/page.tsx`):** No safe admin-only "Send Test Email" action or display of `EMAIL_REPLY_TO`, last test outcome, or mode badge.

### B. Payment Instructions, Bank Details & Dynamic UPI QR (Phase 2)
8. **Zero Centralized Source of Truth:** Bank account holder, account number, IFSC, bank name, branch, and merchant UPI ID/payee are missing from any DB settings table; `AdminQuotationActions.tsx` relies on per-quotation state or placeholder fallbacks (`"starkven@icici"`, `"STARKVEN Technologies"`).
9. **Missing Bank/UPI/URL Validation (`instructions/route.ts:19-35,146-151`):** Zero validation for IFSC (`^[A-Z]{4}0[A-Z0-9]{6}$`), bank account number format/length, required bank transfer fields per selected method, or `paymentLinkUrl` protocol (`http:`/`https:`).
10. **Unmasked Account & Payment Refs:** Unmasked `bankAccountNumber` in emails (`quotations.ts:605-611`), unmasked `payment_reference` in `admin/invoices/page.tsx:151` & `portal/payments/page.tsx:66`, and raw `utr_reference` returned in `/api/portal/payments/report` JSON (`:277-280`).
11. **Customer Portal & Quotation PDF Drop Bank/UPI/QR Details:** `src/app/portal/requests/[id]/page.tsx`, `src/app/portal/projects/[id]/page.tsx`, `src/app/api/portal/quotations/[id]/pdf/route.ts`, and `src/lib/pdf/documents.ts` omit structured `details` (`upiId`, bank details, reference note) and QR visuals.
12. **QR & State Edge Cases (`AdminQuotationActions.tsx`, `instructions/route.ts`, `qr.ts`, `payment-qr/route.ts`):**
    - Stale QR preview remains shown if `upiId`/`upiPayeeName` are edited after generating; initial load ignores `existingDraft.generate_upi_qr`.
    - Zero delete button for merchant QR assets in `AdminQuotationActions.tsx` despite `DELETE /api/admin/payment-qr`.
    - Instructions/QR allowed on `EXPIRED`, past-`quote_valid_until`, `REJECTED`, and `refunded` quotations.
    - Non-atomic split update in `instructions/route.ts:348-364` clobbers `payment_status` (`partially_paid` / `awaiting_admin_verification` / `payment_rejected`) back to `'instructions_sent'` on resend and silently ignores non-schema update errors (`23514`).
    - Concurrent double-click race in `instructions/route.ts` can fire duplicate `admin_send_payment_instructions` history rows & emails; resends lack recorded reason/actor/diff summary.

### C. Leads, Notifications, Projects, Milestones, Audit History & Admin UI/UX (Phases 4–8, 11)
13. **Duplicate Public Navbar Inside Admin Console (`src/app/layout.tsx:192-199`):** `<Navbar />`, `<Footer />`, and `<IntroPreloader />` render unconditionally around `/admin/*`, causing header overlap with `<AdminShell />`. Also nested `<main>` inside both `AdminShell.tsx:230` and `PortalShell.tsx:113`.
14. **Silent DB Errors / False Empty States Across Admin & Portal:** Almost every page (`admin/page.tsx`, `admin/leads`, `admin/notifications`, `admin/email-logs`, `admin/payments`, `admin/invoices`, `admin/projects`, `admin/clients`, `admin/quotations/[id]`, `portal/page.tsx`, `portal/milestones`, `portal/notifications`, `portal/projects/[id]`) silently falls back to `[]` or `0` when non-schema DB errors occur (and `portal/milestones` / `portal/notifications` even show empty state when `migrationRequired` is true!).
15. **Broken Payment Filters & Refund KPIs (`admin/payments/page.tsx`, `admin/invoices/page.tsx`, `admin/page.tsx`, `api/admin/payments/export`):** Status filter drops `partially_paid`/`awaiting_admin_verification`/`payment_rejected`/`refunded`; method filter compares `"bank_transfer"` against `"Bank Transfer"`; `admin/page.tsx:55` includes `refund` rows inside `Confirmed Payments` total.
16. **Admin Navigation, Search & Pagination Bugs:**
    - `admin/layout.tsx:21` only counts `payment_status = 'unpaid'`.
    - `AdminShell` global search routes to `/admin/projects` (which lists quotes, not dedicated `projects` rows) and mobile drawer lacks `role="dialog"` / `Escape` / scroll trap.
    - `PortalShell` dumps 11 vertical links above mobile content without a toggle drawer.
    - `admin/projects/page.tsx:261,269` pagination drops query filters; `admin/email-logs`, `admin/leads`, `admin/quotations` lack pagination UI; `admin/email-logs/page.tsx` table lacks constrained column widths, mobile cards, error detail drawer, and readable error wrapping; `portal/page.tsx:24-38` shows max `5` count; zero `loading.tsx`/`error.tsx` in `src/app/admin/**` or `src/app/portal/**`; stale `useState` across `router.refresh()` in `AdminQuotationActions` / `AdminMilestonesManager` / `NotificationsClient`.
    - Missing silent `error` checks on `createCustomerNotification` / `createAdminNotification` (`service.ts`), `project_internal_notes` / `project_activity_logs` inserts (`api/admin/projects/[id]/*`, `milestones/[id]`), and `portal/payments/report` `quotation_requests` update.
    - `api/webhooks/payments/route.ts:205` calls legacy `admin_confirm_quotation_payment` instead of `v2`.

### D. Security & Performance Findings (Phases 9 & 11)
17. **[CRITICAL] Backslash Open Redirect:** `sanitizeNextPath` (`src/lib/supabase/config.ts:74-84`) accepts `/\evil.com` -> external redirect via `new URL(..., request.url)`.
18. **[HIGH] Raw DB Error / Object Leakage:** `/api/portal/profile/route.ts:262,329`, `portal/profile/page.tsx:64-65`, and raw `error.message` across `/api/admin/**` and `/api/portal/**`.
19. **[MEDIUM] CSRF `Origin` Check, `[id]` UUID Validation & Evidence Expiry:** Mutating routes lack same-origin checks and strict UUID path parameter validation; `evidence/[id]/route.ts` ignores `evidence_expires_at` expiry; `/api/contact` trusts spoofable `x-forwarded-for` in an in-memory map.
20. **[INFO] Verified Clean:** Zero server secrets (`RESEND_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, etc.) appear in `'use client'` files; CSV formula neutralization is present in `src/lib/admin/csv.ts`.

---

**Next:** Execute safe phased fixes across Database SQL (`012`), Email Layer (Modes A/B/C/D, Retries, Webhooks, Test Email), Payment SSoT/Validation/QR/PDF/Portal, UI/UX/Layouts/Pagination/Error States, Security Hardening, and Automated Tests — without mutating production DB or deploying.
