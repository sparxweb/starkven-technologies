# STARKVEN Technologies — Phase 4 Security Test Report

## Controls Verified in Code & Automated Tests
- **Strong Password Policy (`tests/auth-validation.test.ts`)**: Enforces >= 12 characters, uppercase, lowercase, number, and special character on signup and password recovery.
- **Account-Existence Protection**: `LoginForm` uses a generic invalid-credentials message; `ForgotPasswordForm` uses a generic OTP-sent confirmation message.
- **Recovery Isolation**: `/forgot-password` requires `verifyOtp({ type: "recovery" })` before rendering the new-password form and never accepts `type: "signup"` for recovery.
- **Open-Redirect Protection (`tests/portal-configurator.test.ts`)**: `sanitizeNextPath()` rejects `//...` and external `https://...` URLs.
- **Route Protection (`src/proxy.ts` + `src/app/portal/layout.tsx`)**: Unauthenticated `/portal` and `/portal/request-project` requests redirect (`307`) to `/login?next=...`.
- **Database RLS (`supabase/migrations/001_phase3_customer_portal.sql`)**: Customer role forced via trigger; `prevent_profile_role_escalation()` blocks client role edits.
- **No Secrets Exposed**: `SUPABASE_SERVICE_ROLE_KEY` and Resend SMTP credentials are never referenced in client components or `NEXT_PUBLIC_*` variables.

## Pending Live Verification (Requires External Credentials)
- Live Supabase Auth OTP delivery, expired/reused OTP rejection against a live Supabase project, and authenticated RLS cross-tenant probes require `.env.local` + Resend SMTP configuration.
