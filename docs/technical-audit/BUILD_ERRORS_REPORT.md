# STARKVEN Technologies — Build, TypeScript & Lint Errors Report

**Audit Date:** 2026-12-18

---

## Diagnostic Command Results

| Command | Exit Code | Result |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | `1` | **FAILED** — 2 TypeScript errors |
| `npm run build` (`next build`, Next.js 16.4.6 Turbopack) | `1` | **FAILED** — 8 Turbopack errors (2 root causes × 4 bundle targets) |
| `npm run lint` (`eslint`) | `0` | **PASSED** — 0 errors, 0 warnings |

---

## Confirmed Errors

### ERR-01 — Missing Export `getDictionary` in `src/lib/i18n/dictionaries.ts`
- **Classification:** Build-blocking / TypeScript error (`TS2724`)
- **File Path:** `src/lib/health/engine.ts`
- **Line Numbers:** `16` (import), `617`, `618` (usage)
- **Exact Error Message (`tsc`):**
  ```
  src/lib/health/engine.ts(16,10): error TS2724: '"@/lib/i18n/dictionaries"' has no exported member named 'getDictionary'. Did you mean 'Dictionary'?
  ```
- **Exact Error Message (`next build`):**
  ```
  ./src/lib/health/engine.ts:16:1
  Error: Export getDictionary doesn't exist in target module
  The export getDictionary was not found in module [project]/src/lib/i18n/dictionaries.ts [app-client/app-route/app-rsc/app-ssr] (ecmascript).
  ```
- **Root Cause:** `src/lib/i18n/dictionaries.ts` keeps `DICTIONARIES` unexported (`const DICTIONARIES: Partial<Record<SupportedLanguage, Partial<Dictionary>>> = ...`) and only exports `TranslationKey`, `Dictionary`, and `translate(lang, key)`.
- **Impact:** Breaks both `tsc --noEmit` and `next build` across all 4 Turbopack compilation targets (`app-client`, `app-route`, `app-rsc`, `app-ssr`), affecting `/api/cron/health`, `/admin/health`, and `AdminHealthCentreClient.tsx`.
- **Recommended Correction:** Export a typed helper `getDictionary(lang: SupportedLanguage): Partial<Dictionary>` from `src/lib/i18n/dictionaries.ts` (returning `DICTIONARIES[lang] ?? EN`). Note: `FR` is typed as `Partial<Dictionary>`, so verify `A11Y-01` handles partial dictionaries accurately.
- **Dependencies:** Independent; unblocks `npm run typecheck` and `npm run build` together with `ERR-02`.

### ERR-02 — Missing Export `getLocaleDirection` in `src/config/locale.ts`
- **Classification:** Build-blocking / TypeScript error (`TS2305`)
- **File Path:** `src/lib/health/engine.ts`
- **Line Numbers:** `17` (import), `619`, `620`, `628` (usage)
- **Exact Error Message (`tsc`):**
  ```
  src/lib/health/engine.ts(17,10): error TS2305: Module '"@/config/locale"' has no exported member 'getLocaleDirection'.
  ```
- **Exact Error Message (`next build`):**
  ```
  ./src/lib/health/engine.ts:17:1
  Error: Export getLocaleDirection doesn't exist in target module
  The export getLocaleDirection was not found in module [project]/src/config/locale.ts [app-client/app-route/app-rsc/app-ssr] (ecmascript).
  Did you mean to import getLanguageDir?
  ```
- **Root Cause:** The function in `src/config/locale.ts:353` is named `getLanguageDir(lang: SupportedLanguage): "ltr" | "rtl"`, not `getLocaleDirection`.
- **Impact:** Breaks both `tsc --noEmit` and `next build` across all 4 Turbopack targets.
- **Recommended Correction:** Import and call `getLanguageDir` from `@/config/locale` in `src/lib/health/engine.ts` (do not add unnecessary duplicate aliases unless external code needs them).
- **Dependencies:** Independent; unblocks `npm run typecheck` and `npm run build` together with `ERR-01`.

### ERR-03 — Client/Server Module Boundary Violation (Latent Build Risk)
- **Classification:** Architectural / Potential Build-blocking Error after ERR-01 & ERR-02 are resolved
- **File Path:** `src/components/admin/AdminHealthCentreClient.tsx`
- **Line Number:** `16`
- **Exact Evidence:** Turbopack import trace:
  ```
  Client Component Browser:
    ./src/lib/health/engine.ts [Client Component Browser]
    ./src/components/admin/AdminHealthCentreClient.tsx [Client Component Browser]
  ```
  Confirmed by automated scan: `CLIENT_IMPORT_VIOLATION: src\components\admin\AdminHealthCentreClient.tsx -> from "@/lib/health/engine"`
- **Root Cause:** `AdminHealthCentreClient.tsx` (`"use client"`) imports the runtime constant `SCHEDULED_CHECK_CADENCES` from `src/lib/health/engine.ts`, which imports `node:crypto` and `@/lib/supabase/admin`.
- **Impact:** Pulls server-only code (`node:crypto`, admin client helpers) into the browser bundle graph. May fail the production client build once `ERR-01`/`ERR-02` are fixed, and risks leaking server internals.
- **Recommended Correction:** Move `SCHEDULED_CHECK_CADENCES` and shared TypeScript types (`HealthStatus`, `HealthSeverity`, `HealthCategory`, `AuditSuiteScope`, `HealthCheckResult`, `HealthScoreSummary`) into a pure, dependency-free module (e.g., `src/lib/health/types.ts` or `src/lib/health/constants.ts`) and import only from that module inside Client Components.
- **Dependencies:** Should be fixed alongside or immediately after `ERR-01`/`ERR-02` before verifying `npm run build`.

---

## Minor Housekeeping Findings (Non-Blocking)

| ID | Classification | File | Finding |
|---|---|---|---|
| WARN-01 | Dependency | `package.json:17` | `@types/qrcode` is listed in `dependencies` instead of `devDependencies`. |
| WARN-02 | Configuration | `package.json` | No `"test"` script is defined even though 17 test files exist in `tests/`. |
| WARN-03 | Configuration | `.env.example` | `CRON_SECRET` is referenced in `src/app/api/cron/health/route.ts:9` but is missing from `.env.example`. |
