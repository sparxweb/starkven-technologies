# STARKVEN Technologies — Prioritized Fix Plan

**Audit Date:** 2026-12-18  
**Note:** No fixes have been applied yet. Execute phase by phase after approval.

---

## Phase 1 — Critical Build-Blocking Issues (Unblock Build & TypeScript)

| Priority | Task | Target Files | Verification |
|---|---|---|---|
| **1.1** | Fix `ERR-01`: Export `getDictionary(lang)` from `dictionaries.ts` (or update `A11Y-01` in `engine.ts` to use exported helpers). | `src/lib/i18n/dictionaries.ts`, `src/lib/health/engine.ts` | `npm run typecheck` resolves `TS2724` |
| **1.2** | Fix `ERR-02`: Replace `getLocaleDirection` with existing `getLanguageDir`. | `src/lib/health/engine.ts` | `npm run typecheck` exits `0` |
| **1.3** | Fix `ERR-03`: Extract `SCHEDULED_CHECK_CADENCES` and health TypeScript types into a pure shared module so `AdminHealthCentreClient.tsx` never imports `engine.ts`. | New `src/lib/health/constants.ts`, `src/lib/health/engine.ts`, `src/components/admin/AdminHealthCentreClient.tsx` | `npm run build` exits `0` with no server imports in client bundles |

**Depends on:** None. Must be completed before any runtime or browser verification.

---

## Phase 2 — Health Monitoring Reliability

| Priority | Task | Target Files | Verification |
|---|---|---|---|
| **2.1** | Do not auto-resolve `suppressed` incidents when checks recover (`existing.status !== "resolved" && existing.status !== "suppressed"`). | `src/lib/health/engine.ts` | Unit test verifying suppressed incident remains suppressed |
| **2.2** | Log/handle errors from `health_incidents` insert/update and `health_reports` insert instead of silently ignoring them. | `src/lib/health/engine.ts`, `src/app/api/admin/health/reports/route.ts` | Test DB error surfaces in persistence response |
| **2.3** | Add pagination / multi-page support to `renderHealthReportPdf` instead of `if (y < 70) break;`. | `src/lib/health/reports.ts` | PDF renders all checks without truncation |
| **2.4** | Document `CRON_SECRET` in `.env.example` and configure it in production hosting. | `.env.example` | Cron route accepts valid bearer token, rejects invalid with `401` |
| **2.5** | Recalculate `summary` in `AdminHealthCentreClient` after single-check reruns. | `src/components/admin/AdminHealthCentreClient.tsx` | UI score updates after rerunning one check |
| **2.6** | Compute accurate `notTestedCount` in `buildHealthReportPayload` for `UNKNOWN` / skipped checks. | `src/lib/health/reports.ts` | Scoped/skipped reports show exact count |

---

## Phase 3 — Security Hardening

| Priority | Task | Target Files | Verification |
|---|---|---|---|
| **3.1** | Add `verifySameOriginRequest(request)` to the 4 missing mutating API routes. | `src/app/api/admin/projects/route.ts`, `src/app/api/admin/settings/domain-check/route.ts`, `src/app/api/portal/profile/route.ts`, `src/app/api/admin/bootstrap/route.ts` | Cross-origin `Origin` header returns `403 CSRF_ORIGIN_MISMATCH` |
| **3.2** | Replace raw DB error messages in `profile/route.ts` with `sanitizeApiErrorMessage`. | `src/app/api/portal/profile/route.ts` | No raw Postgres codes/messages exposed on `403`/`500` |
| **3.3** | Add rate limiting to `/api/verify-receipt` (`POST`). | `src/app/api/verify-receipt/route.ts` | Excessive requests return `429` |
| **3.4** | Set `NEXT_PUBLIC_SITE_URL`, `RECEIPT_HMAC_SECRET`, and `RESEND_WEBHOOK_SECRET` in production environment. | Production env config | `HSTS` active, webhook returns non-`503` |

---

## Phase 4 — SEO, Performance & Housekeeping

| Priority | Task | Target Files | Verification |
|---|---|---|---|
| **4.1** | Align `INDEXABLE_LOCALES` with `ACTIVE_UI_LANGUAGE_CODES` (`["en", "fr", "ar", "ur"]`). | `src/lib/seo.ts` | `sitemap.xml` includes `ur`, excludes partial locales |
| **4.2** | Expand `robots.ts` disallow list to include auth/verification routes (`/forgot-password`, `/reset-password`, `/verify-email`, `/verify-payment`, `/verify-receipt`). | `src/app/robots.ts` | Verify `/robots.txt` output |
| **4.3** | Move `@types/qrcode` from `dependencies` to `devDependencies` and add a `"test"` script in `package.json`. | `package.json` | `npm test` executes `tests/` suite |
| **4.4** | Evaluate decoupling `headers()`/`cookies()` from `RootLayout` (or splitting marketing vs dynamic layout) to restore static generation (SSG) for public pages. | `src/app/layout.tsx` | `npm run build` route table shows static public pages |

---

## Phase 5 — External Supabase & Production Verification

1. Verify migrations `001`–`017` are applied in Supabase SQL Editor.
2. Verify RLS policies and `payment-assets` bucket privacy.
3. Verify Resend custom sender domain (SPF/DKIM/DMARC) and webhook URL.
4. Run full end-to-end smoke tests after `npm run build` succeeds.
