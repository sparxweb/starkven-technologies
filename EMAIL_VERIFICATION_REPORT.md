# STARKVEN Technologies — Email Verification & OTP Report

## Signup OTP (`/verify-email`)
- Displays the **masked destination email** via `maskEmail()` (e.g., `cl***t@starkventechnologies.com`).
- 6-digit numeric OTP input (`src/components/auth/OtpInput.tsx`) with keyboard navigation and full 6-digit paste support.
- Verifies using `supabase.auth.verifyOtp({ email, token, type: "signup" })`.
- Resend cooldown (60 seconds) via `supabase.auth.resend({ type: "signup", email })`.
- Change-email toggle and clear error states for invalid, expired, rate-limited, or network errors.
- OTP codes are never persisted in `localStorage`, database tables, or logs.

## Password Recovery OTP (`/forgot-password`)
- Uses `supabase.auth.resetPasswordForEmail(email)` with generic confirmation.
- Verifies 6-digit recovery code using `type: "recovery"` before unlocking the new password form.
- Updates password via `supabase.auth.updateUser({ password })` and signs out the recovery session before redirecting to `/login`.
