import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  mapSupabaseAuthError,
  validateOtpToken,
  validatePasswordResetInput,
} from "@/lib/validation/auth";

test("validateOtpToken accepts 6 numeric digits for password recovery and rejects invalid codes", () => {
  assert.equal(validateOtpToken("123456", 6).valid, true);
  assert.equal(validateOtpToken("12 34 56", 6).clean, "123456");
  assert.equal(validateOtpToken("12345", 6).valid, false);
  assert.equal(validateOtpToken("12345a", 6).valid, false);
  assert.equal(validateOtpToken("12345678", 6).valid, false);
});

test("validatePasswordResetInput enforces strong 12+ char policy and matching confirmation", () => {
  const weak = validatePasswordResetInput({
    password: "short",
    confirmPassword: "short",
  });
  assert.equal(weak.valid, false);

  const mismatch = validatePasswordResetInput({
    password: "StrongPassword123!",
    confirmPassword: "StrongPassword123?",
  });
  assert.equal(mismatch.valid, false);
  assert.equal(mismatch.error, "Passwords do not match.");

  const valid = validatePasswordResetInput({
    password: "StrongPassword123!",
    confirmPassword: "StrongPassword123!",
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.error, null);
});

test("mapSupabaseAuthError handles recovery rate-limits, expired/invalid OTPs, and SMTP errors safely", () => {
  assert.equal(mapSupabaseAuthError("Email rate limit exceeded", "recovery").code, "RATE_LIMITED");
  assert.equal(mapSupabaseAuthError("Token has expired", "recovery").code, "OTP_EXPIRED");
  assert.equal(mapSupabaseAuthError("Invalid otp token", "recovery").code, "OTP_INVALID");
  assert.equal(mapSupabaseAuthError("Error sending recovery email via SMTP", "recovery").code, "EMAIL_DELIVERY_FAILED");
  assert.equal(mapSupabaseAuthError("User not found", "recovery").code, "RECOVERY_FAILED");
});

test("ForgotPasswordForm uses resetPasswordForEmail + 6-digit verifyOtp(type: 'recovery') without link instructions", () => {
  const forgotForm = fs.readFileSync(
    path.join(process.cwd(), "src/components/auth/ForgotPasswordForm.tsx"),
    "utf8"
  );
  const resetForm = fs.readFileSync(
    path.join(process.cwd(), "src/components/auth/ResetPasswordForm.tsx"),
    "utf8"
  );

  assert.match(forgotForm, /resetPasswordForEmail\(targetEmail\)/);
  assert.match(forgotForm, /type:\s*"recovery"/);
  assert.match(forgotForm, /RECOVERY_OTP_LENGTH\s*=\s*6/);
  assert.match(forgotForm, /\/reset-password/);
  assert.equal(forgotForm.includes("signInWithOtp"), false);
  assert.equal(forgotForm.includes('type: "signup"'), false);
  assert.equal(forgotForm.includes('type: "email"'), false);
  assert.equal(forgotForm.includes('type: "magiclink"'), false);
  assert.equal(forgotForm.includes("Open the link"), false);
  assert.equal(forgotForm.includes("localStorage"), false);

  assert.match(resetForm, /supabase\.auth\.getUser\(\)/);
  assert.match(resetForm, /supabase\.auth\.updateUser\(\{ password \}\)/);
  assert.match(resetForm, /supabase\.auth\.signOut\(\)/);
  assert.match(resetForm, /showPassword/);
});
