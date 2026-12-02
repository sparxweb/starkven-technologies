# STARKVEN Technologies — Project Maintenance Guide (`docs/PROJECT_MAINTENANCE.md`)

Consolidated maintenance, architecture, security, and operational guide for the **STARKVEN Technologies** Next.js 16 + Supabase application.

---

## 1. Architecture & Stack
- **Framework**: Next.js 16 (App Router, Turbopack), React 19, TypeScript 5, Tailwind CSS 4.
- **Backend / Auth**: Supabase (`@supabase/ssr`, `@supabase/supabase-js`) with cookie-based SSR sessions and `src/proxy.ts` (`src/lib/supabase/middleware.ts`) protecting `/portal/*`.
- **Fonts**: Local `@fontsource/manrope` (400/500/600/700) and `@fontsource/space-grotesk` (500/600/700) loaded via `next/font/local` / CSS variables (`--font-manrope`, `--font-space-grotesk`) so production builds succeed without external Google Fonts network access.
- **Official Public Business Contact**: `starkventech@gmail.com` (`SITE_CONFIG.email` in `src/config/site.ts`).

---

## 2. Core Commands
- `npm run dev` — Start development server.
- `npx tsc --noEmit` — TypeScript type checking.
- `npm run lint` — ESLint check.
- `npm run build` — Production build.
- `npm audit` — Dependency vulnerability check.
- Unit tests (`tests/*.test.ts`): compiled via `tsc` and executed via Node's test runner (`node:test`).

---

## 3. Essential Project Documentation
- `README.md` — Project overview and quick start.
- `AGENTS.md` — Next.js 16 repository agent conventions.
- `ARCHITECTURE.md` — Application structure and routing overview.
- `DEVELOPMENT.md` — Local development workflow.
- `ENVIRONMENT_SETUP.md` & `ENVIRONMENT_VARIABLES.md` — Required `.env.local` variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, optional server email/rate API variables).
- `DATABASE_SCHEMA.md` & `DATABASE_PROFILE_SETUP.md` — PostgreSQL schema & `public.profiles` setup.
- `SUPABASE_CONFIGURATION.md`, `AUTHENTICATION_SETUP.md`, `EMAIL_OTP_SETUP.md`, `PASSWORD_RECOVERY_SETUP.md`, `RESEND_SMTP_SETUP.md` — Auth, OTP, password recovery, and SMTP setup.
- Active audit docs: `PROJECT_AUDIT.md`, `BASELINE_TEST_REPORT.md`, `SECURITY_AUDIT.md`, `RLS_SECURITY_REPORT.md`, `PROFILE_ACCESS_SECURITY_AUDIT.md`, `INTERNATIONALIZATION_AUDIT.md`, `COUNTRY_CURRENCY_TIMEZONE_AUDIT.md`, `TRANSLATION_COVERAGE_REPORT.md`, `PERFORMANCE_AUDIT.md`, `docs/I18N_AUDIT.md`.

---

## 4. Supabase Migrations & Security Rules
Migrations in `supabase/migrations/` (run in order in Supabase Dashboard → SQL Editor; **never** reset or delete customer records):
1. `001_phase3_customer_portal.sql` — Core portal tables (`profiles`, `project_requests`, `project_request_items`, `project_request_notes`, `customer_notifications`), triggers, and RLS.
2. `002_phase8_regional_preferences.sql` — Regional preference columns (`country_code`, `preferred_language`, `preferred_currency`, `timezone`).
3. `003_complete_profiles_and_preferences.sql` — Idempotent `public.profiles` creation/backfill, constraints, triggers, and RLS.
4. `004_profiles_grants_and_rls_fix.sql` — **Pending manual execution**: revokes `public`/`anon` table privileges on `public.profiles`, grants minimal `USAGE` on `public` and `SELECT, INSERT, UPDATE` on `public.profiles` to `authenticated`, and scopes the 3 `public.profiles` RLS policies `to authenticated`.

**Security Rules**:
- Never expose `SUPABASE_SERVICE_ROLE_KEY` or secret keys in browser bundles or `NEXT_PUBLIC_*` vars.
- Never disable RLS or allow customers to modify `profiles.role`.
- Keep canonical pricing in INR; converted display amounts use `open.er-api.com` (1h cache) and fall back to canonical INR when unavailable.
