# STARKVEN Technologies — Profile Preferences Fix Report (`PROFILE_PREFERENCES_FIX_REPORT.md`)

## 1. Root Cause & Alignment Findings
1. **Initial Live Schema State**: Probing `<SUPABASE_URL>/rest/v1/profiles` previously returned `404 PGRST205` (`Could not find the table 'public.profiles' in the schema cache`). After executing `supabase/migrations/003_complete_profiles_and_preferences.sql`, probing `public.profiles` with the anon/publishable key returns `401 42501` (`permission denied for table profiles`), confirming the table exists and anonymous access is blocked.
2. **Non-Idempotent / Role-Overwriting `PATCH` Handler (`src/app/api/portal/profile/route.ts`)**:
   - Previously, `PATCH /api/portal/profile` unconditionally called `.upsert({ id: user.id, email: user.email ?? "", role: "customer", ...updatePayload }, { onConflict: "id" })`.
   - For existing `admin` users, passing `role: "customer"` triggered `prevent_profile_role_escalation()`.
   - For new users without a `public.profiles` row yet, partial `PATCH` payloads omitted some `NOT NULL` columns.
   - `formatProfileDbError()` previously hid Supabase error details outside `NODE_ENV === "development"`.
3. **Profile Load & Client Sync**:
   - `src/app/portal/profile/page.tsx` ran two separate `profiles` queries and silently ignored DB errors.
   - `src/components/providers/PreferencesProvider.tsx` initialized state from `initialPreferences` once on mount without syncing when server-rendered `initialPreferences` changed on `router.refresh()` or login/logout.

## 2. Files Changed
- `src/app/api/portal/profile/route.ts`:
  - `PATCH` now checks if `public.profiles` already has a row for `user.id` (`eq("id", user.id)`).
  - If an existing row is found, it runs `.update(updatePayload).eq("id", user.id)` — preserving `role` and all untouched columns.
  - If no row exists yet, it populates all `NOT NULL` columns (`id`, `email`, `full_name`, `business_name`, `phone`, `website_url`, `country_code`, `country_name`, `preferred_language`, `preferred_currency`, `timezone`, `role`) with valid defaults merged with `updatePayload` and upserts on `id`.
  - Returns actual Supabase error code/message (`supabaseError` and error detail in `message`) if a database operation fails.
- `src/app/portal/profile/page.tsx`:
  - Consolidated into a single `.from("profiles")` query using all confirmed column names (`id, email, full_name, business_name, phone, website_url, country_code, country_name, preferred_language, preferred_currency, timezone, role`) and surfaces an explicit error banner if loading fails.
- `src/components/providers/PreferencesProvider.tsx`:
  - Syncs `prefs` when server-provided `initialPreferences` changes across refresh/login/logout without triggering React 19 `set-state-in-effect` lint errors.

## 3. RLS & Schema Verification
Verified in `supabase/migrations/003_complete_profiles_and_preferences.sql`:
- **Primary / Foreign Key**: `id uuid primary key references auth.users(id) on delete cascade` (unique PK on `id`, matching `onConflict: "id"`).
- **Three RLS Policies on `public.profiles`** (RLS enabled):
  1. `"Customers can view own profile"` (`SELECT`): `using (auth.uid() = id or public.is_admin())`
  2. `"Customers can insert own customer profile"` (`INSERT`): `with check (auth.uid() = id and role = 'customer')`
  3. `"Customers can update own profile"` (`UPDATE`): `using (auth.uid() = id) with check (auth.uid() = id and role = 'customer')`
- **Role Escalation Trigger**: `trg_prevent_profile_role_escalation` blocks non-`service_role` updates from altering `role`.
- **Live Anon Probe**: `GET /rest/v1/profiles` with anon/publishable key returned `401` (`42501: permission denied for table profiles`).

## 4. Check & Test Results
- **Unit Tests**: `16/16` passed (`0` failed, `0` skipped) across `tests/preferences-currency.test.ts`, `tests/auth-validation.test.ts`, `tests/portal-configurator.test.ts`, and `tests/contact-validation.test.ts`.
- **TypeScript**: `npx tsc --noEmit` exited with code `0`.
- **ESLint**: `npm run lint` exited with code `0`.
- **Production Build**: `npm run build` (`Next.js 16.4.6 (Turbopack)`) exited with code `0` (`41/41` static pages generated).
- **Live Authenticated Save / Persistence / Cross-User RLS Test**: **Pending authenticated test session** — `mailer_autoconfirm` is `false` on the live Supabase project and no test user credentials or service-role key are configured in `.env.local` to mint verified sessions autonomously.
