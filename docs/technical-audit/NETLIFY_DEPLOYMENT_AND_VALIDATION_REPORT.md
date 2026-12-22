# STARKVEN Technologies — Netlify Deployment & Functional Validation Report

**Date:** 2026-12-23  
**Target Host:** Netlify (Free tier **manual CLI staging deploy** on `*.netlify.app` subdomain; custom domain not purchased yet; **GitHub integration is OPTIONAL and NOT required for staging deployment**)  
**Repository:** `https://github.com/starkven/starkven-technologies` (`starkven`, **`PRIVATE`**)  
**Config Created:** `netlify.toml` (Node.js `24`, `publish = ".next"`, OpenNext auto-detection, no `output: "export"`)

---

## 1. Status Classification Key

- **Code/configuration PASS** — Verified in source code / config / static audit
- **Local runtime PASS** — Executed locally with observed output
- **Live staging deployment PASS** — Executed against the actual deployed `*.netlify.app` URL
- **Live integration PASS** — Executed against real Supabase / Resend / cron services
- **BLOCKED by owner access** — External account/CLI login or secret configuration required
- **NOT TESTED** — Not executed yet

---

## 2. Corrected Separation of Independent Blockers

1. **Manual Netlify Deployment ≠ GitHub Integration:** You do **NOT** need to push to GitHub or connect GitHub in Netlify to deploy staging. Use the official **Netlify CLI** (`npx netlify-cli deploy --build` for preview, `--prod` when ready) — it compiles Next.js 16 via OpenNext with all 36 API routes and Node.js `24` runtime. **Do NOT drag-and-drop a static folder**, which drops server-side API routes and SSR auth.
2. **Supabase Auth Email OTP ≠ Resend Webhook Secret:**
   - **Supabase Auth OTP** (8-digit signup & recovery codes via `confirm-signup.html` / `reset-password.html`) uses **Supabase Auth SMTP** (default or custom Resend SMTP). A missing `RESEND_WEBHOOK_SECRET` does **NOT** block signup/recovery OTP delivery.
   - **CRITICAL CHECK:** Ensure **Supabase Dashboard → Authentication → Email → Email OTP Length** is set to **`8`** (Supabase defaults to `6`, whereas all templates & forms validate **`8` digits**).
   - **Resend Webhook (`RESEND_WEBHOOK_SECRET`)** only affects delivery/bounce callback tracking on `/api/webhooks/resend`.
3. **Existing Active Supabase Project:** Confirmed active. Local `.env.local` has URL, publishable key, and service-role key `[SET]`. Live RLS testing requires owner CLI login (`npx supabase login`) or running SQL in Supabase Dashboard.

---

## 1. Netlify + Next.js 16 Compatibility Matrix

| Requirement | Status | Notes |
|---|---|---|
| Node.js `24` Runtime & Build | **PASS (Supported)** | Confirmed supported by Netlify; pinned in both `.nvmrc` (`24`) and `netlify.toml` (`NODE_VERSION = "24"`). |
| OpenNext Adapter (No Pinned Legacy Plugin) | **PASS (Configured)** | Netlify auto-applies its integrated OpenNext adapter for Next.js App Router, Server Components, and all 36 API route handlers. |
| No Static Export (`output: "export"`) | **PASS** | Server-side auth, API routes, webhooks, `node:crypto`, `pdf-lib`, and `qrcode` remain intact. |
| `src/proxy.ts` (Next.js 16 Proxy Convention) | **NOT TESTED (Verify on Staging)** | Confirm on the first Netlify staging deploy that auth/i18n redirects execute properly through OpenNext. |
| Scheduled Health Cron (`/api/cron/health`) | **BLOCKED (External Scheduler)** | Use a free external scheduler (e.g., cron-job.org) or Netlify Scheduled Function calling `GET https://<SITE>.netlify.app/api/cron/health` with `Authorization: Bearer <CRON_SECRET>`. |
| Local Build Verification | **PASS** | `npm run typecheck` (`0`), `npm run lint` (`0`), `npm test` (`72/72`), `npm run build` (`55/55` pages). |
| Live Netlify Staging Deploy | **BLOCKED** | Requires owner to push private repo to GitHub and connect it in Netlify Dashboard. |

---

## 2. Complete Environment Variable Contract (Discovered From Code)

| Variable | Scope | Requirement | Where Configured |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | **Required** | Local + Netlify (all contexts) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | **Required** (`NEXT_PUBLIC_SUPABASE_ANON_KEY` legacy fallback) | Local + Netlify (all contexts) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Secret | **Required** (`SUPABASE_SECRET_KEY` alias supported) | Local + Netlify secret env |
| `NEXT_PUBLIC_SITE_URL` | Public | **Required in Staging/Prod** (`https://<site>.netlify.app` initially) | Netlify env (activates HSTS & canonical URLs) |
| `RESEND_API_KEY` | Server-only Secret | **Required for Email** | Local + Netlify secret env |
| `EMAIL_FROM` | Server Config | **Required for Email** (verified custom domain for external recipients) | Local + Netlify env |
| `MANAGER_NOTIFICATION_EMAIL` | Server Config | **Required for Admin Alerts** | Local + Netlify env |
| `RESEND_WEBHOOK_SECRET` | Server-only Secret | **Required for Webhook** (`/api/webhooks/resend` returns `503` without it) | Resend Dashboard → Netlify secret env |
| `CRON_SECRET` | Server-only Secret | **Required for Cron** (`/api/cron/health` returns `401` without it) | Generate locally → Netlify secret env |
| `RECEIPT_HMAC_SECRET` | Server-only Secret | **Recommended / Prod Required** (independent random secret) | Generate locally → Netlify secret env |
| `GOOGLE_PAYMENT_FORM_URL` | Server Config | **Required for Payment Instructions** | Owner-supplied Google Form URL → Netlify env |
| `GOOGLE_PAYMENT_FORM_ENTRY_*` (`AMOUNT`, `BUSINESS`, `EMAIL`, `NAME`, `QUOTE_REF`) | Server Config | Optional prefill entry IDs | Netlify env |
| `EMAIL_PROVIDER`, `EMAIL_REPLY_TO`, `EMAIL_TEST_MODE`, `EMAIL_MAX_RETRIES`, `EMAIL_TEST_ALLOWLIST`, `EMAIL_RELAY_URL` | Server Config | Optional email mode controls (`config-validator.ts`) | Netlify env |
| `EXCHANGE_RATE_API_URL`, `TRANSLATION_PROVIDER_API_KEY` | Server Config | Optional | Netlify env |
| `ADMIN_BOOTSTRAP_SECRET` | Server-only Secret | **KEEP UNSET in Production** (bootstrap lock) | Leave unset |

---

## 4. Exact Functional & External Test Status

| Area | Status | Evidence / Reason |
|---|---|---|
| TypeScript, ESLint, 72 Unit Tests, 55-Page Build | **Local runtime PASS** | `typecheck`: `0`, `lint`: `0`, `npm test`: `72/72`, `npm run build`: `55/55` pages |
| Production Dependency Audit (`npm audit --omit=dev`) | **Code/configuration PASS** | `found 0 vulnerabilities` |
| Client/Server Import Boundaries & Git Secret Scan | **Code/configuration PASS** | `0` violations, `0` hardcoded secrets |
| `VerifyEmailForm.tsx` OTP Error Localization | **Code/configuration PASS** | Fixed missing `language` arg passed to `mapSupabaseAuthError` |
| Playwright Browser E2E (Desktop + Mobile) | **Local runtime PASS** | **50/50 passed** against local production build (initial 45/50 + 8/8 after `form [role="alert"]` & `networkidle` fix) |
| Live Supabase RLS / Multi-Account Isolation (Customer A, B, Admin) | **BLOCKED by owner access** | Project is **ACTIVE**; requires `npx supabase login` or SQL Editor verification |
| Live Supabase Auth Email OTP Delivery | **BLOCKED by owner access** | Independent of `RESEND_WEBHOOK_SECRET`; verify **Email OTP Length = `8`** in Supabase Dashboard |
| Live Resend Webhook Callback (`/api/webhooks/resend`) | **BLOCKED by owner access** | Requires `RESEND_WEBHOOK_SECRET` + verified custom sending domain |
| Live `payment-assets` Storage Privacy Check | **BLOCKED by owner access** | Requires Supabase Storage Dashboard check |
| Live Netlify Manual Staging Deploy (`*.netlify.app`) | **NOT TESTED** | Share your deployed `*.netlify.app` URL to run live staging verification, or deploy via `npx netlify-cli deploy --build` (GitHub integration NOT required) |

---

## 5. Manual Netlify CLI Staging Workflow (No GitHub Required)

> GitHub stays **`PRIVATE`** and optional. To deploy manually with full Next.js 16 SSR & all 36 API route handlers:

```powershell
# 1. Authenticate with Netlify CLI (one-time)
npx netlify-cli login

# 2. Link to your existing Netlify site (or create a new staging site)
npx netlify-cli link

# 3. Deploy a staging preview build using netlify.toml (NODE_VERSION=24, OpenNext)
npx netlify-cli deploy --build

# 4. Run live Playwright checks against the real staging URL
$env:E2E_BASE_URL = "https://<YOUR-STAGING-SITE>.netlify.app"
npm run test:e2e
```
*(Remember to configure staging env vars in Netlify Site Settings and add `https://<YOUR-STAGING-SITE>.netlify.app/**` to Supabase → Authentication → URL Configuration → Redirect URLs.)*
