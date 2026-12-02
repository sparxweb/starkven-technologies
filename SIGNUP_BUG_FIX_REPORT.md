# STARKVEN Technologies — Signup Bug Fix Report

## Issues Fixed
1. **Business Name Email Autofill Bug (`src/components/auth/SignupForm.tsx`)**:
   - Replaced camelCase `fullName`, `businessName`, `confirmPassword` input names with canonical `id` and `name` attributes:
     - `full_name` (`autoComplete="name"`)
     - `email` (`autoComplete="email"`)
     - `business_name` (`autoComplete="organization"`, optional)
     - `password` (`autoComplete="new-password"`)
     - `confirm_password` (`autoComplete="new-password"`)
   - Ensures browser autofill maps organization/company name strictly to `business_name` rather than leaking the email address.
2. **Publishable Key Support (`src/lib/supabase/config.ts`)**:
   - Added support for `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` alongside `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `NEXT_PUBLIC_SUPABASE_URL` format validation.
3. **Diagnostic Error Banner (`src/components/auth/AuthShell.tsx`)**:
   - Displays exact missing `.env.local` variable names when unconfigured without exposing secrets.
