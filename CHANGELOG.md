# Changelog — STARKVEN Technologies Master Completion

All notable implementation work added on top of checkpoint commit `be9b828` (`December 7, 2026`).

---

## Master Engineering Audit, Stabilization, Email Modes & Payment SSoT (`December 9, 2026`)
- **Database Stabilization (`supabase/migrations/012_master_stabilization_grants_settings_audit.sql`):**
  - Restored explicit `service_role` table/sequence privileges across all 30 tables, fixed `pgcrypto` `extensions` search path, locked down `log_email_delivery_event`, and added `email_webhook_events` (`svix-id` dedup), `merchant_payment_settings` (centralized SSoT without dummy bank defaults), append-only `admin_audit_logs`, and refund/payment validation fixes.
- **Email Modes A–D, Provider Abstraction, Retries & Webhooks:**
  - Added `src/lib/email/provider.ts`, `EMAIL_PROVIDER` (`resend`/`relay`/`disabled`), `EMAIL_REPLY_TO`, `EMAIL_TEST_MODE`, `EMAIL_MAX_RETRIES`, `sendAdminTestEmail()`, and Mode A pre-dispatch test recipient gate.
  - Upgraded `/api/webhooks/resend` with strict `v1,` Svix prefix verification, `svix-id` idempotency, and monotonic `shouldApplyEmailWebhookStatus()` transitions.
  - Overhauled `/api/admin/email-logs/[id]/retry`, `AdminEmailLogTable`, and `admin/email-logs/page.tsx` with server-side SQL filtering/pagination, exponential backoff, full template routing, attempt history modal, and explicit force-resend controls for stuck `sent` rows.
  - Added `/api/admin/settings/test-email`, `AdminEmailSettingsCard`, and RTL (`ar`/`ur`) transactional email localization.
- **Payment SSoT, Bank/IFSC/QR Validation, Portal & Admin Ledger Repair:**
  - Added `src/lib/payments/validation.ts`, `src/lib/payments/settings.ts`, `/api/admin/settings/payment`, `AdminPaymentSettingsCard`, and `PortalPaymentInstructionsCard`.
  - Fixed strict INR 2-decimal QR generation (removed zero-amount fallback coercion), quotation PDF bank/UPI details, portal remaining-balance initiation check, `/admin/payments` & CSV export filters (`src/lib/admin/queries.ts`), masked references across `/admin/invoices` & `/portal/payments`, and refund exclusions on `/admin` KPIs.
- **Shell Separation, Route Boundaries, Error Surface & API Hardening:**
  - Separated public vs admin layout chrome (`src/components/layout/RootChrome.tsx`, `src/lib/layout/chrome-path.ts`), added accessible mobile drawer Escape/scroll lock and `<main id="main-content">` in `AdminShell`, collapsible mobile nav and removed nested `<main>` in `PortalShell`, and added `/admin/*` & `/portal/*` `loading.tsx` / `error.tsx` boundaries.
  - Hardened mutating admin/portal APIs with `verifySameOriginRequest()`, `isValidUuid()`, sanitized error messages (`src/lib/security/api-guards.ts`), and backslash open-redirect prevention in `sanitizeNextPath()`.
  - Added `tests/stabilization.test.ts` covering all stabilization repairs.

---

## Production Readiness Remediation & Full 4-Language i18n (`December 8, 2026`)
- **Resolved Missing Module & Provider Alignment:** Switched `AdminQuotationActions` and `CustomerPaymentReportForm` to canonical `usePreferences()` (`src/components/providers/PreferencesProvider.tsx`) with valid `TranslationKey` keys and `next/image` QR rendering.
- **Payment, QR & Email Webhook Architecture (`supabase/migrations/011_master_payment_email_privacy_remediation.sql`):**
  - Added versioned merchant QR registry (`merchant_qr_codes`), customer UTR reporting (`payment_submissions`), private evidence storage (`payment-evidence`, `payment-assets`), `payment_instruction_version` snapshots, `admin_confirm_quotation_payment_v2`, `admin_reject_payment_submission`, and `admin_record_refund`.
  - Added `src/lib/email/config-validator.ts`, `src/lib/email/resend-webhook.ts`, `POST /api/webhooks/resend` (Svix HMAC-SHA256 verification), `src/lib/payments/qr.ts`, `src/lib/payments/state-machine.ts`, `/api/admin/payment-qr`, `/api/admin/quotations/[id]/payment-action`, `/api/portal/payments/report`, and `/api/portal/payments/evidence/[id]`.
  - Enhanced `src/lib/email/quotations.ts` with pre-send recipient validation, inline CID QR PNG attachments, full `en`/`fr`/`ar` (RTL)/`ur` (RTL) email templates, and masked UTR display in receipts.
- **Complete 4-Language Internationalization (`en`, `fr`, `ar` RTL, `ur` RTL):**
  - Created `src/lib/i18n/dict-ar.ts`, `src/lib/i18n/dict-ur.ts`, `src/lib/i18n/catalog-ar.ts`, and `src/lib/i18n/catalog-ur.ts` with 100% key parity across UI, catalogs, legal pages (`/privacy`, `/terms`), App Router boundaries (`not-found.tsx`, `error.tsx`, `global-error.tsx`, `loading.tsx`), and dynamic `openGraph.locale` in `src/app/layout.tsx`.
  - Restricted `ACTIVE_UI_LANGUAGES` in public navigation switchers to `en`, `fr`, `ar`, and `ur` to eliminate partial English fallback traps.

## Added
- **Database Migration (`supabase/migrations/010_master_completion_operations_and_i18n.sql`):**
  - Expanded `profiles_preferred_language_check` (30 languages) and `profiles_preferred_currency_check` (23 currencies).
  - Created `contact_enquiries`, `projects`, `project_milestones`, `project_milestone_items`, admin-only `project_internal_notes`, `project_activity_logs`, `admin_notifications`, `payment_gateway_events`, and `content_translations`.
  - Extended `quotation_requests` with `customer_decision`, `customer_decision_note`, `customer_decided_at`, and `customer_notifications` with `event_type`, `href`.
  - Added `customer_respond_quotation` and `admin_create_project_from_quotation` `SECURITY DEFINER` PostgreSQL RPCs.
- **Backend Libraries:**
  - `src/lib/supabase/schema-guard.ts`, `src/lib/projects/milestones.ts`, `src/lib/admin/csv.ts`, `src/lib/admin/domain-verification.ts`, `src/lib/payments/gateway.ts`, `src/lib/notifications/service.ts`, `src/lib/i18n/locale-routing.ts`, `src/lib/i18n/dynamic-content.ts`.
- **API Endpoints:**
  - `GET /api/admin/leads`, `PATCH /api/admin/leads/[id]`
  - `GET/POST /api/admin/projects`, `PATCH /api/admin/projects/[id]`, `POST /api/admin/projects/[id]/milestones`, `PATCH/DELETE /api/admin/milestones/[id]`
  - `GET /api/admin/payments/export`, `POST /api/admin/invoices/[id]/resend-receipt`, `GET/POST /api/admin/settings/domain-check`
  - `GET/PUT /api/admin/translations`, `GET/PATCH /api/admin/notifications`
  - `POST /api/portal/quotations/[id]/decision`, `GET/PATCH /api/portal/notifications`, `GET/POST /api/portal/payments/initiate`, `POST /api/webhooks/payments`
- **Admin & Customer Pages & UI:**
  - Pages: `/admin/leads`, `/admin/notifications`, `/portal/milestones`, `/portal/notifications`, `/portal/support`
  - Components: `AdminMilestonesManager`, `AdminResendReceiptButton`, `AdminDomainVerificationCard`, `AdminTranslationsPanel`, `AdminLeadsClient`, `CustomerMilestonesView`, `QuotationDecisionPanel`, `NotificationsClient`, `ContactForm`, `TranslationCoverageBanner`
- **Tests:** `tests/master-features.test.ts` + updates to `tests/i18n-french.test.ts` and `tests/preferences-currency.test.ts` (`47` total passing unit/integration tests).

## Changed
- `src/app/api/contact/route.ts`: Replaced `503` placeholder with persistent `contact_enquiries` lead capture, honeypot/rate-limit/deduplication guards, emails, and admin notifications.
- `src/app/api/portal/requests/route.ts` & admin quotation actions (`instructions`, `confirm-payment`, `cancel`, `email-logs/[id]/retry`): Added preferred-language lookup (`en`/`fr`), notification triggers, and automatic project creation upon confirmed payment.
- `src/config/locale.ts`, `src/lib/i18n/dictionaries.ts`, `src/lib/i18n/locale-helpers.ts`, `src/lib/i18n/server.ts`, `src/lib/supabase/middleware.ts`, `src/components/providers/PreferencesProvider.tsx`: Expanded to 30 languages with truthful coverage levels, RTL direction (`ar`/`ur`/`fa`), logical CSS utilities, and clean URL locale prefix rewriting.
- `src/lib/seo.ts`, `src/app/sitemap.ts`, and all public marketing pages: Added localized `generateMetadata`, canonical alternates, `hreflang` links, and multilingual sitemap alternates.
- `next.config.ts` & `.env.example`: Added strict Content Security Policy + security headers (`HSTS` on HTTPS origins) and documented optional gateway/translation env placeholders.
