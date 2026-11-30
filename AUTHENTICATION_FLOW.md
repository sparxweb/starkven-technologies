# STARKVEN Technologies — Authentication Flow

## 1. New Account Registration (Email OTP)
1. Customer fills `/signup` (Full Name, Email, optional Business Name, 12+ char strong password, Confirm Password, Terms/Privacy consent).
2. `SignupForm` validates with `validateSignupInput()` and calls `supabase.auth.signUp(...)`.
3. When email confirmation is required, the customer is redirected to `/verify-email?email=...&next=...`.
4. Customer enters or pastes the 6-digit OTP into `OtpInput` and verifies via `supabase.auth.verifyOtp({ email, token, type: "signup" })`.
5. Once verified, Supabase establishes the SSR cookie session and redirects to `/portal` (or safe `next`).

## 2. Normal Returning Login (No OTP on Every Login)
1. Customer visits `/login` and enters Email + Password (`supabase.auth.signInWithPassword`).
2. No OTP is requested on normal login.
3. Invalid credentials return a generic message (`"Invalid email or password. Please check your credentials and try again."`) without revealing account existence.
4. `src/proxy.ts` refreshes SSR session cookies on requests and restores returning sessions automatically until cookie/refresh-token expiry.

## 3. Password Recovery (Email OTP)
1. Customer clicks **Forgot Password?** on `/login` -> opens `/forgot-password`.
2. Step 1: Enter email -> `supabase.auth.resetPasswordForEmail` -> generic confirmation.
3. Step 2/3: Enter 6-digit Recovery OTP -> `supabase.auth.verifyOtp({ email, token, type: "recovery" })`.
4. Step 4: Only after verified recovery session, enter & confirm new strong password -> `supabase.auth.updateUser({ password })`.
5. Step 5: Sign out recovery session -> redirect to `/login` to sign in with the new password.
