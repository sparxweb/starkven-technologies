# STARKVEN Technologies — Email OTP Setup

## 1. Signup OTP Template (`supabase/templates/confirm-signup.html`)
- Uses Supabase's official `{{ .Token }}` template variable to render the 6-digit one-time verification code.
- Clearly states STARKVEN branding, purpose (Email Verification), automatic expiry, and "never share this code" warning.

## 2. Application Handling (`/verify-email`)
- Route: `src/app/verify-email/page.tsx`
- Component: `src/components/auth/VerifyEmailForm.tsx` + `src/components/auth/OtpInput.tsx`
- Features:
  - 6 individual numeric inputs with keyboard navigation & full 6-digit paste support.
  - `supabase.auth.verifyOtp({ email, token, type: "email" })` per official Supabase email-template documentation.
  - `supabase.auth.resend({ type: "signup", email })` with 60-second cooldown.
  - Redirects verified customers directly to `/portal/request-project` (or safe `next`).
  - Change-email toggle and clear error states for invalid, expired, rate-limited, or network errors.
- OTP codes are never stored in `localStorage`, database tables, or application logs.
