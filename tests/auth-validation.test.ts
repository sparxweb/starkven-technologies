import assert from "node:assert/strict";
import test from "node:test";
import {
  isValidEmail,
  mapSupabaseAuthError,
  maskEmail,
  validateOtpToken,
  validateSignupInput,
  validateStrongPassword,
} from "../src/lib/validation/auth";
import { getSupabasePublicConfig, isEmailVerifiedUser } from "../src/lib/supabase/config";

test("validateStrongPassword enforces 12+ chars, upper, lower, number, special", () => {
  assert.equal(validateStrongPassword("Short1!").valid, false);
  assert.equal(validateStrongPassword("alllowercase12!").valid, false);
  assert.equal(validateStrongPassword("ALLUPPERCASE12!").valid, false);
  assert.equal(validateStrongPassword("NoNumbersHere!!").valid, false);
  assert.equal(validateStrongPassword("NoSpecialChar123").valid, false);
  assert.equal(validateStrongPassword("Starkven@2026!").valid, true);
});

test("validateSignupInput checks consent, email, password match, and strength", () => {
  const noConsent = validateSignupInput({
    fullName: "Aarav Rao",
    email: "aarav@example.com",
    password: "Starkven@2026!",
    confirmPassword: "Starkven@2026!",
    acceptedTerms: false,
  });
  assert.equal(noConsent.valid, false);

  const mismatch = validateSignupInput({
    fullName: "Aarav Rao",
    email: "aarav@example.com",
    password: "Starkven@2026!",
    confirmPassword: "Different@2026!",
    acceptedTerms: true,
  });
  assert.equal(mismatch.valid, false);

  const ok = validateSignupInput({
    fullName: "Aarav Rao",
    email: "aarav@example.com",
    password: "Starkven@2026!",
    confirmPassword: "Starkven@2026!",
    acceptedTerms: true,
  });
  assert.equal(ok.valid, true);
});

test("validateOtpToken accepts 8 numeric digits and rejects malformed codes", () => {
  assert.equal(validateOtpToken("12345678").valid, true);
  assert.equal(validateOtpToken("12 34 56 78").clean, "12345678");
  assert.equal(validateOtpToken("1234567").valid, false);
  assert.equal(validateOtpToken("12ab5678").valid, false);
});

test("mapSupabaseAuthError hides account existence and maps OTP states cleanly", () => {
  const loginErr = mapSupabaseAuthError("Invalid login credentials", "login");
  assert.equal(loginErr.code, "INVALID_CREDENTIALS");
  assert.ok(!loginErr.message.toLowerCase().includes("exists"));

  assert.equal(mapSupabaseAuthError("Token has expired or is invalid", "otp").code, "OTP_EXPIRED");
  assert.equal(mapSupabaseAuthError("Invalid otp", "otp").code, "OTP_INVALID");
  assert.equal(mapSupabaseAuthError("Email not confirmed", "login").code, "EMAIL_NOT_CONFIRMED");
  assert.equal(isValidEmail("user@starkventechnologies.com"), true);
});

test("maskEmail masks local part while preserving domain", () => {
  assert.equal(maskEmail("client@starkventechnologies.com"), "cl***t@starkventechnologies.com");
  assert.equal(maskEmail("ab@example.com"), "a***@example.com");
});

test("getSupabasePublicConfig supports publishable key, legacy anon key, and reports missing/invalid config", () => {
  const empty = getSupabasePublicConfig({});
  assert.equal(empty.configured, false);
  assert.deepEqual(empty.missing, [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  ]);

  const badUrl = getSupabasePublicConfig({
    NEXT_PUBLIC_SUPABASE_URL: "not-a-url",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_123",
  });
  assert.equal(badUrl.configured, false);
  assert.equal(badUrl.invalidUrl, true);

  const publishable = getSupabasePublicConfig({
    NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_123",
  });
  assert.equal(publishable.configured, true);
  assert.equal(publishable.publishableKey, "sb_publishable_123");

  const legacy = getSupabasePublicConfig({
    NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "eyJ_legacy",
  });
  assert.equal(legacy.configured, true);
  assert.equal(legacy.anonKey, "eyJ_legacy");
});

test("isEmailVerifiedUser blocks unverified accounts and allows verified accounts", () => {
  assert.equal(isEmailVerifiedUser(null), false);
  assert.equal(isEmailVerifiedUser({ email_confirmed_at: null, confirmed_at: null }), false);
  assert.equal(
    isEmailVerifiedUser({ email_confirmed_at: "2026-12-01T00:00:00Z" }),
    true
  );
});
