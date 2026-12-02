# STARKVEN Technologies — Profile Access Security Audit (`PROFILE_ACCESS_SECURITY_AUDIT.md`)

## 1. Confirmed Root Cause
The `/portal/profile` page displays:
`Unable to load profile from Supabase (42501: permission denied for table profiles).`

- PostgreSQL error `42501` (`insufficient_privilege`, message `"permission denied for table profiles"`) occurs **before** Row-Level Security (RLS) policies are evaluated when the caller's PostgreSQL role (`authenticated`) lacks table-level `GRANT` privileges (or schema `USAGE`) on `public.profiles`.
- Inspecting all migrations (`001_phase3_customer_portal.sql`, `002_phase8_regional_preferences.sql`, `003_complete_profiles_and_preferences.sql`) confirmed that **none** of them included `GRANT USAGE ON SCHEMA public TO authenticated` or `GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated`.
- Supabase browser/server clients (`src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/middleware.ts`, `src/lib/supabase/config.ts`) are configured correctly using `@supabase/ssr` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (no `service_role` key in browser or SSR client code).

## 2. Missing or Incorrect Permissions
- **Missing Table-Level Privileges**: `authenticated` lacked `SELECT`, `INSERT`, and `UPDATE` grants on `public.profiles` (and explicit `USAGE` on schema `public`).
- **Anonymous / Public Roles**: Confirmed via live probe (`GET /rest/v1/profiles`) that `anon` receives `401` (`42501: permission denied for table profiles`). `004_profiles_grants_and_rls_fix.sql` explicitly revokes all privileges on `public.profiles` from `public` and `anon`.
- **Direct DB Diagnostic Limitation**: Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` exist in `.env.local` (no `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ACCESS_TOKEN`, `psql`, or `supabase` CLI), so `information_schema.role_table_grants`, `pg_class`, `pg_policies`, and `pg_constraint` could not be queried directly from this workspace.

## 3. Existing and Corrected RLS Policies
**Existing (`003_complete_profiles_and_preferences.sql`):**
- Policies defaulted to `PUBLIC` role (omitting `TO authenticated`), and `"Customers can update own profile"` required `role = 'customer'` in `WITH CHECK` (which would block `admin` users from updating their own profile).

**Corrected (`004_profiles_grants_and_rls_fix.sql`):**
- RLS remains enabled (`alter table public.profiles enable row level security;`).
- Ownership column used: `public.profiles.id` (`uuid primary key references auth.users(id) on delete cascade`).
- Policies scoped explicitly `to authenticated`:
  1. `"Customers can view own profile"` (`SELECT`): `using (auth.uid() = id or public.is_admin())`
  2. `"Customers can insert own customer profile"` (`INSERT`): `with check (auth.uid() = id and role = 'customer')`
  3. `"Customers can update own profile"` (`UPDATE`): `using (auth.uid() = id) with check (auth.uid() = id and (role = 'customer' or public.is_admin()))`
- Role escalation remains blocked by trigger `trg_prevent_profile_role_escalation` (blocks non-`service_role` updates from changing `role`).

## 4. SQL Changes Performed
Created idempotent, non-destructive migration `supabase/migrations/004_profiles_grants_and_rls_fix.sql` (ready to run in Supabase Dashboard SQL Editor):
- `revoke all on table public.profiles from public, anon;`
- `grant usage on schema public to authenticated;`
- `grant select, insert, update on table public.profiles to authenticated;`
- `alter table public.profiles enable row level security;`
- Recreates the three `public.profiles` RLS policies scoped `to authenticated`.

## 5. Application Files Changed
- `supabase/migrations/004_profiles_grants_and_rls_fix.sql` (new): Minimal `GRANT` + `REVOKE` + `TO authenticated` RLS alignment migration.
- `src/app/api/portal/profile/route.ts`:
  - `formatProfileDbError()` now preserves and returns the actual Supabase `42501` error message (`Permission denied for public.profiles (42501: ...)`) and `supabaseError` object instead of assuming every `42501` is an RLS denial.
  - `PATCH` reads existing row first: updates existing rows without touching `role`, and populates all `NOT NULL` columns when inserting a missing profile row.
- `src/app/portal/profile/page.tsx`: Consolidated into a single `.from("profiles")` query using all confirmed columns and displaying the actual Supabase error if loading fails.
- `src/components/providers/PreferencesProvider.tsx`: Syncs client preference state when server-rendered `initialPreferences` changes across refresh/login/logout.

## 6. Security Test Results
- **Anonymous SELECT probe (live)**: `GET <SUPABASE_URL>/rest/v1/profiles?...` with `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` returned `401` (`42501: permission denied for table profiles`).
- **Unit & Validation Tests**: `16/16` passed (`0` failed, `0` skipped) across `tests/preferences-currency.test.ts`, `tests/auth-validation.test.ts`, `tests/portal-configurator.test.ts`, and `tests/contact-validation.test.ts`.
- **TypeScript / ESLint / Build**:
  - `npx tsc --noEmit`: exited `0`.
  - `npm run lint`: exited `0`.
  - `npm run build` (`Next.js 16.4.6 (Turbopack)`): exited `0` (`41/41` static pages).
- **Authenticated Customer A / Customer B / Role-Change / Ownership-ID Tests**: **Not yet executed** — requires `004_profiles_grants_and_rls_fix.sql` to be applied in Supabase SQL Editor and verified user sessions (since `mailer_autoconfirm` is `false` and no test user credentials or service-role key exist in `.env.local`).

## 7. Profile Loading Test Results
- **Not yet verified end-to-end against live `/portal/profile`**: Blocked until `supabase/migrations/004_profiles_grants_and_rls_fix.sql` is executed in **Supabase Dashboard -> SQL Editor**.

## 8. Remaining Problems & Required Manual Action
1. **Run Diagnostic Queries (optional confirmation)** and **Execute `supabase/migrations/004_profiles_grants_and_rls_fix.sql`** in **Supabase Dashboard -> SQL Editor**.
2. After running `004_profiles_grants_and_rls_fix.sql`, reload `/portal/profile` while signed in, save `JP / Japan / ja / JPY / Asia/Tokyo`, refresh, and log out/in to confirm live load and persistence.
