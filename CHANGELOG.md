# Changelog — STARKVEN Technologies Master Completion

All notable implementation work added on top of checkpoint commit `be9b828` (`December 7, 2026`).

---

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
