# STARKVEN Technologies — Security Audit (`SECURITY_AUDIT.md`)

**Phase:** 0 — Investigation  
**Date:** 2026-12-02  
**Inspected Files:** `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/middleware.ts`, `src/lib/supabase/config.ts`, `src/app/api/portal/profile/route.ts`, `supabase/migrations/001_phase3_customer_portal.sql`, `supabase/migrations/003_complete_profiles_and_preferences.sql`, `supabase/migrations/004_profiles_grants_and_rls_fix.sql`

---

## 1. Authentication & Client Configuration
- **Browser Client (`src/lib/supabase/client.ts`)**: Uses `createBrowserClient` from `@supabase/ssr` with `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. No `service_role` or secret keys are exposed.
- **Server Client (`src/lib/supabase/server.ts`)**: Uses `createServerClient` from `@supabase/ssr` with Next.js `cookies()`.
- **Middleware (`src/proxy.ts` → `src/lib/supabase/middleware.ts`)**: Refreshes session via `supabase.auth.getUser()`, redirects unauthenticated `/portal/*` traffic to `/login`, redirects unverified users to `/verify-email`, and sanitizes `next` redirects via `sanitizeNextPath()`.

---

## 2. Database & `42501: permission denied for table profiles` Root Cause
- **Root Cause**: In PostgreSQL, table-level `GRANT` privileges are evaluated before RLS policies. Migrations `001_phase3_customer_portal.sql` and `003_complete_profiles_and_preferences.sql` enabled RLS and created policies, but omitted `GRANT USAGE ON SCHEMA public TO authenticated` and `GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated`.
- **Live Anon Probe**: `GET <SUPABASE_URL>/rest/v1/profiles?...` with `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` returned HTTP `401` (`42501: permission denied for table profiles`), confirming anonymous access is blocked.
- **Prepared Fix (`supabase/migrations/004_profiles_grants_and_rls_fix.sql`)**:
  - Revokes all privileges on `public.profiles` from `public` and `anon`.
  - Grants minimal `USAGE` on `public` and `SELECT, INSERT, UPDATE` on `public.profiles` to `authenticated`.
  - Scopes all 3 RLS policies `to authenticated` using `profiles.id = auth.uid()` while preserving `trg_prevent_profile_role_escalation` so customers cannot promote themselves to `admin` or modify another user's profile.
  - **Status**: Requires manual execution in **Supabase Dashboard → SQL Editor** (no `DATABASE_URL` or `SUPABASE_SERVICE_ROLE_KEY` is configured in `.env.local`).

---

## 3. Input Validation & Allowlists
- `PATCH /api/portal/profile` validates `countryCode`, `preferredLanguage`, `preferredCurrency`, and `timezone` server-side before writing to PostgreSQL.
- When expanding currencies, languages, countries, states, and cities in Phases 1–4, server-side allowlists and database `CHECK` constraints must stay synchronized via a safe additive SQL migration.
