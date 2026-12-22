# STARKVEN Technologies — Final Repair Report

**Project Directory:** `C:\Projects\STARKVEN-TECHNOLOGIES`  
**Date:** 2026-12-18

---

## 1. Before-and-After Verification Results

| Check | Baseline (Before Repairs) | Final (After Repairs) | Status |
|---|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | **FAILED** (Exit `1`, 2 errors) | **PASSED** (Exit `0`, 0 errors) | **PASS** |
| `npm run lint` (`eslint`) | **PASSED** (Exit `0`, 0 errors) | **PASSED** (Exit `0`, 0 errors, 0 warnings) | **PASS** |
| `npm run build` (`next build`, Turbopack) | **FAILED** (Exit `1`, 8 errors) | **PASSED** (Exit `0`, 55/55 pages generated) | **PASS** |
| Client/Server Import Boundary Scan | **1 violation** (`AdminHealthCentreClient.tsx` -> `@/lib/health/engine`) | **0 violations** | **PASS** |
| Automated Test Suite (`tests/*.test.ts`) | No `test` script in `package.json` | Not executed (no TS test runner installed; 17 test files present) | **BLOCKED** |

---

## 2. Confirmed Root Causes & Repairs Completed

### Priority 1 — Build Blockers & Client/Server Boundary
1. **`getDictionary` missing export (`TS2724`)**
   - **Root Cause:** `src/lib/i18n/dictionaries.ts` kept `DICTIONARIES` unexported while `src/lib/health/engine.ts:16` imported `getDictionary`.
   - **Fix:** Exported typed `getDictionary(lang: SupportedLanguage): Partial<Dictionary>` in `src/lib/i18n/dictionaries.ts` returning `DICTIONARIES[lang] ?? EN`.
2. **`getLocaleDirection` missing export (`TS2305`)**
   - **Root Cause:** `src/lib/health/engine.ts:17` imported `getLocaleDirection`, whereas `src/config/locale.ts:353` exports `getLanguageDir`.
   - **Fix:** Updated `src/lib/health/engine.ts` to import and call `getLanguageDir`.
3. **Client Component importing server-only module (`AdminHealthCentreClient.tsx`)**
   - **Root Cause:** `src/components/admin/AdminHealthCentreClient.tsx` (`"use client"`) imported runtime constant `SCHEDULED_CHECK_CADENCES` from `src/lib/health/engine.ts`, which pulls `node:crypto` and `@/lib/supabase/admin` into the browser bundle graph.
   - **Fix:** Created pure, dependency-free `src/lib/health/constants.ts` containing shared health types, `SCHEDULED_CHECK_CADENCES`, and `calculateWeightedHealthScore`. Updated `engine.ts` (re-exporting for backward compatibility), `reports.ts`, and `AdminHealthCentreClient.tsx` to import from `@/lib/health/constants`.

### Priority 2 — Health Monitoring Reliability
4. **Suppressed incident auto-resolve bug:** Fixed `persistHealthRunAndSyncIncidents` (`src/lib/health/engine.ts`) so `HEALTHY` checks no longer auto-resolve `suppressed` incidents.
5. **Silent DB error swallowing:** Updated `persistHealthRunAndSyncIncidents` to capture and return `incidentSyncErrors[]`, and updated `src/app/api/admin/health/reports/route.ts` to log persistence errors instead of swallowing them with `.then(() => null, () => null)`.
6. **PDF truncation & `notTestedCount`:** Updated `src/lib/health/reports.ts` to paginate multi-page PDF reports instead of breaking at `y < 70`, and to compute `notTestedCount` from checks with status `"UNKNOWN"`.
7. **Stale summary on single-check rerun:** Updated `src/components/admin/AdminHealthCentreClient.tsx` to recompute `summary` with `calculateWeightedHealthScore` when rerunning a single check.
8. **Missing `CRON_SECRET` documentation:** Appended `CRON_SECRET=` placeholder documentation to `.env.example` (never touching `.env.local`).

### Priority 3 — Security Hardening
9. **CSRF Guard (`verifySameOriginRequest`):** Added to all 4 previously missing mutating routes:
   - `src/app/api/admin/projects/route.ts` (`POST`)
   - `src/app/api/admin/settings/domain-check/route.ts` (`POST`)
   - `src/app/api/portal/profile/route.ts` (`PATCH`)
   - `src/app/api/admin/bootstrap/route.ts` (`POST`)
10. **DB Error Leakage:** Updated `src/app/api/portal/profile/route.ts` to sanitize `42501`/`UPDATE_FAILED` responses via `sanitizeApiErrorMessage`.
11. **Receipt Verification Rate Limiting:** Added per-IP sliding-window rate limiting (`20 req/min`) to `src/app/api/verify-receipt/route.ts` (`POST`).

### Priority 4 — SEO & Housekeeping
12. **`INDEXABLE_LOCALES` Alignment:** Updated `src/lib/seo.ts` from `["en", "fr", "ar", "es", "de", "hi", "ja"]` to `["en", "fr", "ar", "ur"]` matching `ACTIVE_UI_LANGUAGE_CODES`.
13. **`robots.ts` Coverage:** Expanded disallow list in `src/app/robots.ts` to cover `/forgot-password`, `/reset-password`, `/verify-email`, `/verify-payment`, and `/verify-receipt`.
14. **`package.json` Housekeeping:** Moved `@types/qrcode` from `dependencies` to `devDependencies`.

---

## 3. Files Created / Modified

**Created:**
- `src/lib/health/constants.ts`

**Modified:**
- `src/lib/i18n/dictionaries.ts`
- `src/lib/health/engine.ts`
- `src/lib/health/reports.ts`
- `src/components/admin/AdminHealthCentreClient.tsx`
- `src/app/api/admin/health/reports/route.ts`
- `src/app/api/admin/projects/route.ts`
- `src/app/api/admin/settings/domain-check/route.ts`
- `src/app/api/admin/bootstrap/route.ts`
- `src/app/api/portal/profile/route.ts`
- `src/app/api/verify-receipt/route.ts`
- `src/lib/seo.ts`
- `src/app/robots.ts`
- `package.json`
- `.env.example`

---

## 4. Remaining External Actions / Limitations

- **Supabase Migrations:** Verify migrations `001`–`017` are applied in your live Supabase project (especially `017_website_health_intelligence_centre.sql` for health persistence).
- **Production Environment Variables:** Set `NEXT_PUBLIC_SITE_URL` (HTTPS), `CRON_SECRET`, `RECEIPT_HMAC_SECRET`, `RESEND_WEBHOOK_SECRET`, and `GOOGLE_PAYMENT_FORM_URL` in hosting settings.
- **Automated Tests:** Add a TypeScript test runner (or configure Node `--experimental-strip-types` / path alias resolution) if you want `npm test` to execute the 17 `tests/*.test.ts` files.
- **Dynamic Root Layout:** `src/app/layout.tsx` calls `headers()` and `cookies()`, so marketing pages are dynamically rendered (`ƒ`) rather than statically prerendered (`○`). Left unchanged to avoid altering cookie-based i18n/auth behavior without approval.
