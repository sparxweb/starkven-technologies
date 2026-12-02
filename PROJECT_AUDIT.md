# STARKVEN Technologies — Full Project Inventory & Health Audit (`PROJECT_AUDIT.md`)

**Phase:** 1 — Full Project Inventory (Read-Only)  
**Date:** 2026-12-02  
**Framework / Runtime:** Next.js `^16.0.0` (App Router, Turbopack), React `^19.0.0`, TypeScript `^5.7.0`, Tailwind CSS `^4.0.0`  
**Package Manager:** `npm` (`package-lock.json` present)

---

## 1. Existing Architecture & Folder Structure
- `src/app/` — App Router pages (public marketing, auth, `/portal/*` customer portal, `/api/*` route handlers, `sitemap.ts`, `robots.ts`, `icon.svg`).
- `src/proxy.ts` — Next.js 16 request proxy delegating session refresh & `/portal/*` auth gating to `src/lib/supabase/middleware.ts`.
- `src/components/` — Organized into `auth/` (8 files), `layout/` (7 files), `marketing/` (10 files), `portal/` (5 files), `providers/` (`PreferencesProvider.tsx`), `ui/` (10 files).
- `src/config/` — Static domain configs: `site.ts`, `homepage.ts`, `growth.ts`, `packages.ts`, `configurator.ts`, `locale.ts`.
- `src/lib/` — Supabase clients (`client.ts`, `server.ts`, `middleware.ts`, `config.ts`), i18n (`dictionaries.ts`), currency (`exchange-rates.ts`), SEO, validation.
- `supabase/` — 4 SQL migrations (`001`–`004`) + 2 email HTML templates (`confirm-signup.html`, `reset-password.html`).
- `tests/` — 4 TypeScript test files (`auth-validation.test.ts`, `contact-validation.test.ts`, `portal-configurator.test.ts`, `preferences-currency.test.ts`).
- `public/images/` — `projects/` (8 JPGs) and `studio/` (5 JPGs + 1 PNG).
- Non-runtime / artifact directories in repo: `reports/` (`phase-1-*` through `phase-8` screenshot folders), `.playwright-mcp/` (session `.log`/`.yml` artifacts), `design-references/` (`REFERENCE_ANALYSIS.md`, `REFERENCE_GAP_ANALYSIS.md`), `docs/` (`I18N_AUDIT.md`).

---

## 2. Dependency Inventory (`package.json`)

### Production Dependencies
| Package | Version | Usage in `src/` | Status |
| :--- | :--- | :--- | :--- |
| `next` | `^16.0.0` | Core framework | Required |
| `react` / `react-dom` | `^19.0.0` | UI runtime | Required |
| `@supabase/ssr` | `^0.12.7` | 3 files (`client.ts`, `server.ts`, `middleware.ts`) | Required |
| `@supabase/supabase-js` | `^2.120.0` | 1 direct import + peer for `@supabase/ssr` | Required |
| `framer-motion` | `^12.0.0` | 10 files | Used |
| `lucide-react` | `^0.475.0` | 29 files | Used |
| `gsap` | `^3.15.1` | **0 imports in `src/`** | **Candidate for safe removal (Phase 3)** |
| `@gsap/react` | `^2.1.2` | **0 imports in `src/`** | **Candidate for safe removal (Phase 3)** |

### Dev Dependencies
- `@tailwindcss/postcss` (`^4.0.0`), `tailwindcss` (`^4.0.0`), `@types/node` (`^22.0.0`), `@types/react` (`^19.0.0`), `@types/react-dom` (`^19.0.0`), `eslint` (`^9.0.0`), `eslint-config-next` (`^16.0.0`), `typescript` (`^5.7.0`) — all required for build/lint/typecheck.

---

## 3. Markdown-File Inventory (64 Files Found)
1. **Required / Core Project Docs (Preserve)**:
   - `README.md`, `ARCHITECTURE.md`, `AGENTS.md`, `DEVELOPMENT.md`, `DATABASE_SCHEMA.md`, `DATABASE_PROFILE_SETUP.md`, `ENVIRONMENT_SETUP.md`, `ENVIRONMENT_VARIABLES.md`, `SUPABASE_CONFIGURATION.md`, `AUTHENTICATION_SETUP.md`, `EMAIL_OTP_SETUP.md`, `PASSWORD_RECOVERY_SETUP.md`, `RESEND_SMTP_SETUP.md`.
2. **Active Security / Audit Docs (Preserve / Consolidate)**:
   - `SECURITY_AUDIT.md`, `RLS_SECURITY_REPORT.md`, `PROFILE_ACCESS_SECURITY_AUDIT.md`, `INTERNATIONALIZATION_AUDIT.md`, `COUNTRY_CURRENCY_TIMEZONE_AUDIT.md`, `TRANSLATION_COVERAGE_REPORT.md`, `PERFORMANCE_AUDIT.md`, `docs/I18N_AUDIT.md`.
3. **Old Phase / AI-Generated Historical Reports & Plans (Candidates for Phase 4 Cleanup after approval)**:
   - `PHASE_1_MASTER_REPORT.md`, `PHASE_1_PUBLIC_WEBSITE_REPORT.md`, `PHASE_1_REDESIGN_REPORT.md`, `PHASE_1_REDESIGN_V2_REPORT.md`, `PHASE_1_REFERENCE_REDESIGN_REPORT.md`, `PHASE_1_REPORT.md`, `PHASE_1_VERMILION_REPORT.md`, `PHASE_2_AUDIT.md`, `PHASE_2_IMPLEMENTATION_PLAN.md`, `PHASE_2C_AUDIT.md`, `PHASE_2C_C_AUDIT.md`, `PHASE_2C_COMPLETION_REPORT.md`, `PHASE_2C_TEST_REPORT.md`, `PHASE_3_IMPLEMENTATION_REPORT.md`, `PHASE_3_TEST_REPORT.md`, `PHASE_4_COMPLETION_REPORT.md`, `PHASE_4_IMPLEMENTATION_REPORT.md`, `PHASE_4_TEST_REPORT.md`, `CURRENT_WEBSITE_AUDIT.md`, `REDESIGN_PLAN.md`, `REFERENCE_ANALYSIS.md`, `design-references/REFERENCE_ANALYSIS.md`, `design-references/REFERENCE_GAP_ANALYSIS.md`, `PRICING_CALCULATION_TESTS.md`, `PRICING_ESTIMATOR_IMPLEMENTATION.md`, `PRICING_ESTIMATOR_IMPLEMENTATION_PLAN.md`, `PRICING_ESTIMATOR_PLAN.md`, `BUSINESS_EMAIL_AUDIT.md`, `BUSINESS_EMAIL_UPDATE_REPORT.md`, `CONTACT_FORM_IMPLEMENTATION.md`, `CONTACT_FORM_PLAN.md`, `AUTHENTICATION_FLOW.md`, `AUTHENTICATION_ROOT_CAUSE.md`, `AUTH_NAVIGATION_ROOT_CAUSE.md`, `SIGNUP_BUG_FIX_REPORT.md`, `EMAIL_VERIFICATION_REPORT.md`, `PROFILE_PREFERENCES_FIX_REPORT.md`, `PROJECT_IMAGE_MAPPING.md`, `PUBLIC_ROUTE_AUDIT.md`, `SEO_AUDIT.md`, `SECURITY_TEST_REPORT.md`, `SUPABASE_CONFIGURATION_REPORT.md`, `CUSTOMER_PROJECT_CONFIGURATOR.md`, `DESIGN_TOKENS.md`.
4. **Generated / Scratch Artifacts (Candidates for Phase 4 Cleanup after approval)**:
   - `.playwright-mcp/` (console logs & page YAML snapshots)
   - `reports/phase-*` (historical screenshot folders)

---

## 4. Detected Problems (Summary)
- **Unused Dependencies**: `gsap` and `@gsap/react` are installed but never imported.
- **Root Clutter**: ~44 historical phase/plan/fix Markdown files, `.playwright-mcp/`, and `reports/phase-*` folders clutter the repository.
- **Build Network Dependency**: `next/font/google` (`Manrope`, `Space_Grotesk`) fails `npm run build` whenever `fonts.googleapis.com` is unreachable.
- **Live Supabase Migration Pending**: `supabase/migrations/004_profiles_grants_and_rls_fix.sql` must be executed in Supabase SQL Editor to resolve `42501: permission denied for table profiles` for `authenticated` users.
- **Partial i18n**: Only 41 keys and 4 client components are translated; `10` of `19` listed languages have 0% translations.
