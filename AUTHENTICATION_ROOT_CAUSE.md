# STARKVEN Technologies — Authentication Root Cause Diagnosis

## 1. Why Signup Showed "Authentication backend is not configured yet"
1. **Missing `.env.local`**: Repository inspection confirmed only `.env.example` exists at the project root; `.env.local` has not been created with Supabase project credentials.
2. **Publishable Key Architecture Gap (`src/lib/supabase/config.ts`)**: Previously, `getSupabasePublicConfig()` only read `NEXT_PUBLIC_SUPABASE_ANON_KEY` and ignored Supabase's current `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` variable (`https://supabase.com/docs/guides/auth/quickstarts/nextjs`).
3. **Missing Config Diagnostics**: `AuthShell` did not report which exact environment variable(s) were missing or whether `NEXT_PUBLIC_SUPABASE_URL` was malformed.

## 2. Why Business Name Was Populated With Email
- In `src/components/auth/SignupForm.tsx`, camelCase `name="businessName"` without explicit `id="business_name"` sat directly below `type="email"` and above `new-password`, causing browser/password-manager autofill heuristics to treat it as a secondary email/username field.
- Repaired by mapping canonical `id` and `name` attributes: `full_name` (`autoComplete="name"`), `email` (`autoComplete="email"`), `business_name` (`autoComplete="organization"`), `password` (`autoComplete="new-password"`), and `confirm_password` (`autoComplete="new-password"`).

## 3. Resolution Status
- Application code, config diagnostics, field mappings, masked-email OTP display, and SQL migrations are complete.
- Live signup/OTP delivery still requires `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) and Resend custom SMTP in Supabase Dashboard.
