# STARKVEN Technologies — Password Recovery Setup

## 1. Recovery OTP Template (`supabase/templates/reset-password.html`)
- Separate from the signup template and uses `{{ .Token }}` for the 6-digit recovery OTP.
- Clearly states Password Recovery purpose, one-time expiry, and security warning.

## 2. Recovery Flow (`/forgot-password`)
- Handled in `src/components/auth/ForgotPasswordForm.tsx`:
  - **Email request**: `supabase.auth.resetPasswordForEmail(email)` with generic confirmation message so account existence is never exposed.
  - **OTP verification**: Uses `type: "recovery"` (`supabase.auth.verifyOtp({ email, token, type: "recovery" })`), never `type: "signup"`.
  - **Password update**: New password fields are locked behind a verified recovery session and enforce 12+ characters with uppercase, lowercase, number, and special character.
  - **Session rotation**: Calls `supabase.auth.signOut()` after `updateUser({ password })` so the customer signs in cleanly with their new password on `/login`.
