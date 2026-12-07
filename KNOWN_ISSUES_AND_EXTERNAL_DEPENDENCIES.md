# STARKVEN Technologies — Known Issues & External Dependencies

This document transparently records every non-blocking limitation, staged dependency, and external service prerequisite observed at handoff.

---

## 1. Pending Manual Database Migration (`010`)
- **Status:** Written & ready in `supabase/migrations/010_master_completion_operations_and_i18n.sql`; **not yet applied** to Supabase because production schemas must not be mutated without scheduled approval.
- **Behavior Until Applied:** Existing core features (`/`, `/portal`, `/admin/projects`, `/admin/quotations`, `/admin/payments`, `/admin/invoices`, `/admin/email-logs`, `/admin/settings`) continue operating without HTTP 500 errors (`isMissingSchemaError()` degradation). New `010` features (`POST /api/contact`, `/admin/leads`, milestones, notifications, database translation overrides, and expanding DB language choice beyond the `003` list of 19) will report explicit `MIGRATION_REQUIRED` / setup guidance notices until Migration `010` runs.

## 2. Optional Third-Party Credentials Not Provisioned in `.env.local`
- **Online Payment Gateways (`RAZORPAY_*`, `STRIPE_*`):** Not configured locally. `/api/portal/payments/initiate` truthfully returns `GATEWAY_NOT_CONFIGURED` (HTTP `503`) and the customer portal displays verified manual payment instructions cleanly.
- **Automated Translation Provider (`TRANSLATION_PROVIDER_API_KEY`):** Not configured. `/api/admin/translations` truthfully reports manual review mode rather than calling an external machine-translation endpoint or inserting unreviewed copy.
- **Custom Resend Sender Domain (`EMAIL_FROM`):** While `RESEND_API_KEY` and `EMAIL_FROM` are present in `.env.local`, full DNS SPF/DKIM/DMARC verification depends on your authoritative production DNS records and Resend custom domain setup; `/admin/settings` provides a live diagnostic tool to verify status once DNS propagates.

## 3. Translation Coverage Honesty Notice
- Only `en`, `en-US`, `en-GB`, and `fr` have full 100%-reviewed UI & catalog translations (`complete_reviewed`).
- `ar` (RTL), `hi`, `es`, `de`, `ja` have reviewed core navigation/packages/profile strings (`partial`).
- Remaining 21 world language options (`pt`, `ur`, `bn`, `ta`, `te`, `zh-TW`, `ms`, `pl`, `uk`, `fa`, `sw`, etc.) display English fallback copy with an explicit truthful notice banner (`TranslationCoverageBanner`) until reviewed translations are added.

## 4. Authenticated Browser & External Network Observations
- Authenticated `/admin/*` and `/portal/*` UI interactive flows were verified at code, static analysis, API unauthenticated `401` boundary, and pre-existing suite levels; full live authenticated Chrome interactive QA on Migration `010` tables awaits running Migration `010` in Supabase during your maintenance window.
- `npm audit --json` shows `1` low dev-dependency advisory in `@typescript-eslint/typescript-estree -> minimatch` (`11.0.6–11.0.9`) with `0` production runtime vulnerabilities.
- `POST /api/contact` rate limiting uses a per-instance memory `Map`; horizontal/edge deployments should also apply upstream Vercel/Cloudflare rate limiting rules.
