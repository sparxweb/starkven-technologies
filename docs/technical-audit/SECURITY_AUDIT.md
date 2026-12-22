# STARKVEN Technologies — Security Audit Report

**Audit Date:** 2026-12-18  
**Mode:** Static code review (no destructive testing; no secret values printed)

---

## 1. Positive Security Controls Observed

- **Admin RBAC (`src/lib/auth/admin.ts`):** All 23 operational `/api/admin/*` routes call `requireAdminContext()`, verifying session cookie, email verification, and `profiles.role === 'admin'`.
- **Bootstrap Lock (`src/lib/auth/bootstrap-server.ts`):** Fails closed (`403`) when `ADMIN_BOOTSTRAP_SECRET` is unset, uses constant-time comparison, restricts target user ID & email, and enforces single-admin lock.
- **Webhook Verification (`src/app/api/webhooks/resend/route.ts`):** Verifies Svix signature via `verifyResendWebhookSignature()`, fails closed (`503`) if `RESEND_WEBHOOK_SECRET` is unset, deduplicates replays via `email_webhook_events`, and preserves monotonic status transitions.
- **Cron Protection (`src/app/api/cron/health/route.ts`):** Uses `timingSafeEqual` on `Authorization: Bearer <CRON_SECRET>` and fails closed (`401`) if unset.
- **Security Headers (`next.config.ts`):** Sets `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`, and conditional `HSTS`.
- **Open Redirect Protection (`src/lib/supabase/config.ts`):** `sanitizeNextPath` strictly validates internal paths against protocol-relative, backslash, and control-character bypasses.
- **Error Sanitization (`src/lib/security/api-guards.ts`):** `sanitizeApiErrorMessage` strips Postgres/PostgREST internals before returning messages to clients.
- **Zero `eval()` / `new Function()` / `innerHTML` hits** across all 220 source files.
- **Secret Isolation:** `.env.local` is gitignored; `SUPABASE_SERVICE_ROLE_KEY` is only read in server-side `src/lib/supabase/admin.ts`.

---

## 2. Security Findings

### SEC-F01 — Missing `verifySameOriginRequest` CSRF Guard on 4 Mutating Routes
- **Severity:** **Medium**
- **Affected Files:**
  - `src/app/api/admin/projects/route.ts` (`POST`)
  - `src/app/api/admin/settings/domain-check/route.ts` (`POST`)
  - `src/app/api/portal/profile/route.ts` (`PATCH`)
  - `src/app/api/admin/bootstrap/route.ts` (`POST`)
- **Impact:** Inconsistent CSRF hardening compared to the other 19+ mutating API routes in the repo. Cookie `SameSite=Lax` mitigates most cross-site POSTs, but adding `verifySameOriginRequest(request)` provides defense-in-depth.
- **Remediation:** Call `verifySameOriginRequest(request)` at the top of each handler, matching `src/app/api/admin/health/run/route.ts`.

### SEC-F02 — Client Component Imports Server-Only Health Engine
- **Severity:** **Medium**
- **Affected File:** `src/components/admin/AdminHealthCentreClient.tsx:16`
- **Evidence:** Imports `SCHEDULED_CHECK_CADENCES` from `src/lib/health/engine.ts`, which imports `node:crypto` and `@/lib/supabase/admin`.
- **Impact:** Violates strict client/server boundary and risks bundling server logic references into client chunks.
- **Remediation:** Extract constants and types into a pure shared file (`src/lib/health/constants.ts`).

### SEC-F03 — `unsafe-inline` in Content-Security-Policy `script-src`
- **Severity:** **Low**
- **Affected File:** `next.config.ts:9`
- **Evidence:** `script-src 'self' 'unsafe-inline'` (necessary currently for inline `THEME_INIT_SCRIPT` and JSON-LD scripts in `src/app/layout.tsx`).
- **Remediation:** Consider nonce-based CSP in `proxy.ts` when hardening further.

### SEC-F04 — Missing Rate Limiting on Public Receipt Verification Endpoint
- **Severity:** **Low**
- **Affected File:** `src/app/api/verify-receipt/route.ts` (`POST`)
- **Impact:** Tokens are 256-bit (brute-force infeasible), but unauthenticated callers can generate unlimited RPC calls to Supabase.
- **Remediation:** Add basic rate limiting (ideally distributed/edge in production).

### SEC-F05 — `HSTS` & `NEXT_PUBLIC_SITE_URL` Not Set in `.env.local`
- **Severity:** **Low / Production Config**
- **Affected File:** `next.config.ts:4-5`, `src/lib/seo.ts:16-22`
- **Impact:** HSTS header is omitted unless `NEXT_PUBLIC_SITE_URL` starts with `https://`.
- **Remediation:** Ensure `NEXT_PUBLIC_SITE_URL=https://starkventechnologies.com` is set in production hosting environment.

### SEC-F06 — In-Memory Rate Limiter in Serverless Context
- **Severity:** **Informational**
- **Affected Files:** `src/app/api/contact/route.ts:18`, `src/app/api/admin/health/run/route.ts:25`
- **Impact:** `Map`-based rate limiters reset per cold start and do not coordinate across horizontal serverless instances.
- **Remediation:** Use Redis/Upstash or edge rate limiting before high-scale launch.

### SEC-F07 — `profile/route.ts` Leaks Raw DB Error Details on 500/403
- **Severity:** **Low**
- **Affected File:** `src/app/api/portal/profile/route.ts:51-69`
- **Evidence:** Returns `${code}: ${error.message}` directly to the client on `42501` and `UPDATE_FAILED`.
- **Remediation:** Use `sanitizeApiErrorMessage()` to avoid exposing raw Postgres/PostgREST error messages.

---

## 3. External Security Checks Required

1. Confirm RLS policies are enabled on all tables in Supabase (`001`–`017`).
2. Confirm `payment-assets` Storage bucket is set to **private**.
3. Confirm `ADMIN_BOOTSTRAP_SECRET` is unset in production.
4. Run `npm audit` in an environment with registry access to check for transitive dependency advisories.
