# STARKVEN Technologies — Authentication Setup Guide

## 1. Architecture Overview
STARKVEN uses `@supabase/supabase-js` and `@supabase/ssr` with Next.js 16 `src/proxy.ts` for cookie-based SSR session management.

### Key Files
- `src/lib/supabase/config.ts`: Reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, plus `sanitizeNextPath()` to block open redirects.
- `src/lib/supabase/client.ts`: Browser client via `createBrowserClient`.
- `src/lib/supabase/server.ts`: Server client via `createServerClient` + Next.js `cookies()`.
- `src/lib/supabase/middleware.ts` & `src/proxy.ts`: Session refresh and `/portal/*` route guard redirecting unauthenticated requests to `/login?next=...`.
- `src/app/auth/callback/route.ts`: Exchanges `code` via `supabase.auth.exchangeCodeForSession(code)` and redirects to `next`.

## 2. Auth Routes Implemented
- `/login`: Email + password sign-in (`signInWithPassword`), forgot-password link, and `next` redirect support.
- `/signup`: Registration (`signUp`) with 12+ character password requirement, email verification prompt, and `emailRedirectTo` pointing to `/auth/callback?next=/portal/request-project`.
- `/forgot-password`: Sends recovery link via `resetPasswordForEmail` redirecting to `/auth/callback?next=/reset-password`.
- `/reset-password`: Updates password via `supabase.auth.updateUser({ password })`.

## 3. Supabase Dashboard Configuration Steps
1. Open **Authentication -> Providers -> Email** in Supabase Dashboard and enable **Confirm email**.
2. Open **Authentication -> URL Configuration**:
   - Set **Site URL** to your production domain (or `http://localhost:3000` in development).
   - Add Redirect URLs:
     - `http://localhost:3000/auth/callback`
     - `https://starkventechnologies.com/auth/callback`
3. Ensure `.env.local` has `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` configured.
