# STARKVEN Technologies — Security Audit Report

**Audit Date:** December 7, 2026  
**Scope:** Application codebase, Next.js HTTP security headers & CSP, server authorization, webhook cryptography, database RLS/grants (migrations `001`–`010`), secret hygiene, and npm dependencies.

---

## 1. Security Headers & Content Security Policy (`next.config.ts`)

Verified present on live HTTP responses in Playwright Chromium (`HEAD /fr/packages`):
- `Content-Security-Policy`: `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https://*.supabase.co wss://*.supabase.co; frame-ancestors 'self'; base-uri 'self'; form-action 'self' https://checkout.stripe.com; object-src 'none'` (`'unsafe-eval'` included strictly in non-production development builds only).
- `X-Frame-Options`: `SAMEORIGIN`
- `X-Content-Type-Options`: `nosniff`
- `Referrer-Policy`: `strict-origin-when-cross-origin`
- `Permissions-Policy`: `camera=(), microphone=(), geolocation=()`
- `X-DNS-Prefetch-Control`: `on`
- `Strict-Transport-Security`: Automatically emitted (`max-age=31536000; includeSubDomains`) when `NEXT_PUBLIC_SITE_URL` uses `https://` (safely omitted on `http://localhost` development origins).
- Verified zero CSP console violations across `/`, `/fr/packages`, `/ar`, `/ar/packages`, and `/en/contact` in live Playwright Chromium QA.

---

## 2. Authentication, Authorization & Data Isolation Controls

- **Admin Guard (`src/lib/auth/admin.ts` & `src/app/admin/layout.tsx`):** Every `/admin/*` page and `/api/admin/*` handler checks server-side Supabase session (`supabase.auth.getUser()`), verified email (`isEmailVerifiedUser`), and database `profiles.role === "admin"`. Zero reliance on `ADMIN_BOOTSTRAP_SECRET` for login or operations; `ADMIN_BOOTSTRAP_SECRET` remains absent from `.env.local`.
- **Internal Notes Privacy (`project_internal_notes` + `sanitizeCustomerProjectView`):** Admin-only project notes are stored in `project_internal_notes` with `using (public.is_admin()) with check (public.is_admin())` RLS and zero grants/policies for non-admin users, plus explicit server field stripping in `sanitizeCustomerProjectView`.
- **Customer Portal Isolation:** All `/api/portal/*` handlers filter queries strictly by `auth.uid()` and reject unauthenticated requests with HTTP `401` and unverified emails with HTTP `403`. Verified in live Playwright fetch tests:
  - `/api/admin/leads` -> `401`
  - `/api/admin/notifications` -> `401`
  - `/api/admin/payments/export` -> `401`
  - `/api/portal/notifications` -> `401`
  - `/api/portal/payments/initiate` -> `401`
  - `/api/webhooks/payments` (unsigned POST) -> `401`
  - `/admin` and `/portal/milestones` browser navigation -> redirected to `/login`.
- **Payment Webhook Cryptography (`src/lib/payments/gateway.ts` & `src/app/api/webhooks/payments/route.ts`):** Uses HMAC-SHA256 digest comparison with `crypto.timingSafeEqual`, checks Stripe `t=` timestamp tolerance window (`300s` replay protection), validates currency (`INR`) and payable amount, and enforces idempotency via `payment_gateway_events.provider_event_id`.
- **CSV Formula Injection Protection (`src/lib/admin/csv.ts`):** Prefixes cells beginning with `=`, `+`, `-`, `@`, `\t`, or `\r` with `'` prior to RFC-4180 CSV quoting.
- **Anti-Spam & Abuse Mitigation (`POST /api/contact`):** Implements honeypot field validation, per-IP sliding window rate limiting (`5 req / 60s`), and 5-minute duplicate SHA-256 hash suppression. Note: In-memory `ipHits` rate limit map applies per server instance; serverless multi-instance deployments can supplement with edge/WAF throttling.

---

## 3. Secret Exposure & Dependency Audit

- **Secret Scan (`src/**/*.ts, *.tsx`):** Confirmed all privileged credentials (`SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SECRET_KEY`, `RESEND_API_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`) are read exclusively in server-side routes/modules and never referenced with `NEXT_PUBLIC_` prefixes. `.gitignore` excludes `.env*` files.
- **Dependency Audit (`npm audit --json`):** Total `465` dependencies (`43` prod, `385` dev). Result: `0` critical, `0` high, `0` moderate, and `1` low advisory (`minimatch` 11.0.6–11.0.9 prototype pollution in cache-key weighting, restricted strictly to dev dependency `@typescript-eslint/typescript-estree` and not bundled into runtime output).
