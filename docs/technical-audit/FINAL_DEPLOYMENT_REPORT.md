# STARKVEN Technologies — Final Deployment Report

**Date:** 2026-12-22  
**Status:** **`BLOCKED`** (Application builds cleanly for Node.js server hosting, but no hosting provider, production domain, or remote secrets are connected yet)

---

## 1. Hosting Architecture Requirements

STARKVEN Technologies **requires server-side Next.js runtime support** (do **NOT** use `output: "export"` static hosting):
- App Router SSR & dynamic routes (`src/proxy.ts`, `/portal/*`, `/admin/*`)
- 36 server API route handlers (`/api/admin/*`, `/api/portal/*`, `/api/webhooks/resend`, `/api/cron/health`, `/api/verify-receipt`, `/api/contact`)
- Node.js runtime (`>=22.18.0`; `.nvmrc` pinned to `24`) for `node:crypto`, `pdf-lib`, and `qrcode`

## 2. Recommended Deployment Options

1. **Vercel** (best Next.js 16 compatibility, built-in HTTPS/HSTS, Cron Jobs for `/api/cron/health`, secret manager).
2. **Self-hosted Node.js / Docker / Railway / Render** running `npm ci && npm run build && npm run start` behind HTTPS reverse proxy + external cron scheduler.

## 3. Pre-Deployment Checklist

- [x] `npm run typecheck` — **PASS** (0 errors)
- [x] `npm run lint` — **PASS** (0 errors, 0 warnings)
- [x] `npm test` — **PASS** (72/72 passed)
- [x] `npm run build` — **PASS** (55/55 pages generated)
- [x] `.github/workflows/ci.yml` — **PASS** (created locally; remote run pending push)
- [ ] Unstage 4 temporary diagnostic dump files (`build-errors.txt`, `dictionaries.txt`, `health-engine.txt`, `locale.txt`) before committing
- [ ] Push to private `https://github.com/starkven/starkven-technologies` as `starkven`
- [ ] Configure production secrets (`NEXT_PUBLIC_SITE_URL`, `CRON_SECRET`, `RECEIPT_HMAC_SECRET`, `RESEND_WEBHOOK_SECRET`, `GOOGLE_PAYMENT_FORM_URL`, Supabase keys, `RESEND_API_KEY`, `EMAIL_FROM`, `MANAGER_NOTIFICATION_EMAIL`)
- [ ] Verify live Supabase (`001`–`017`, RLS, `payment-assets` private bucket) & Resend custom domain/webhook
- [ ] Configure scheduler calling `GET /api/cron/health` with `Authorization: Bearer <CRON_SECRET>`
- [ ] Run Playwright E2E smoke tests against staging before promoting traffic
