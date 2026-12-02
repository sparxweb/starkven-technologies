# STARKVEN Technologies — Supabase Configuration Report

## 1. Environment Variables (`src/lib/supabase/config.ts` & `.env.example`)
- `NEXT_PUBLIC_SUPABASE_URL`: Required valid `https://` Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: Primary publishable client key (current Supabase Next.js Quickstart standard).
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Optional legacy fallback when `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is unset.
- `SUPABASE_SERVICE_ROLE_KEY`: Server-only secret key (never exposed to `NEXT_PUBLIC_*` or browser code).

## 2. SSR & Next.js 16 Proxy Architecture
- Browser client: `src/lib/supabase/client.ts` (`createBrowserClient` from `@supabase/ssr`).
- Server client: `src/lib/supabase/server.ts` (`createServerClient` with Next.js 16 `await cookies()`).
- Session refresh & route protection: `src/proxy.ts` + `src/lib/supabase/middleware.ts` (`updateSession`).

## 3. Remaining Supabase Dashboard Steps
1. Enable **Email** provider + **Confirm email** in **Authentication -> Providers -> Email**.
2. Add `http://localhost:3000/auth/callback` and production `/auth/callback` to **Authentication -> URL Configuration**.
3. Paste `supabase/templates/confirm-signup.html` and `supabase/templates/reset-password.html` into **Authentication -> Email Templates**.
4. Configure Resend SMTP in **Authentication -> SMTP Settings** (`smtp.resend.com`, port `465`/`587`, username `resend`, API key password, verified sender domain).
