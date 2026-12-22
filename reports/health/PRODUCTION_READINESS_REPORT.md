# PRODUCTION READINESS REPORT (`reports/health/PRODUCTION_READINESS_REPORT.md`)

**Date:** 2026-12-13  
**Readiness Gate:** **NOT READY FOR PRODUCTION** (until pending remote Supabase migrations `010`–`017` and production environment variables are applied)

## Verified Working in Codebase & Local Build
1. **Manual Google Form Payment Workflow**: Default URL `https://forms.gle/uCW4Q1tmTW7t1zAV8`, Copy Link / Copy Email Text / Mark Manually Sent, zero Resend warning in payment UI.
2. **Payment Verification & Receipt Authenticity**: Overpayment guard, duplicate UTR guard, 256-bit CSPRNG secret verification token + SHA-256 hash (`016`), non-secret QR URL (`/verify-receipt?ref=...`), cumulative partial/full PDF receipts.
3. **Security & Isolation**: Server-side `requireAdminContext()`, `public.is_admin()` RLS, cross-customer isolation (`403`), CSP headers in `next.config.ts` (Stripe `form-action` removed).
4. **Website Health & Intelligence Centre**: `/admin/health`, `/admin/health/reports` (30 report types in PDF/CSV/JSON/HTML), `/api/cron/health`, deduplicated `health_incidents`.

## Remaining Blockers Before Production Go-Live
1. Apply Supabase SQL migrations `010` through `017` in chronological order in **Supabase Dashboard → SQL Editor**.
2. Set `RECEIPT_HMAC_SECRET`, `NEXT_PUBLIC_SITE_URL=https://starkventechnologies.com`, and optional `CRON_SECRET` in production environment variables.
3. Verify custom domain in **Resend Dashboard → Domains** (SPF + DKIM) before enabling external automated emails.
