import assert from "node:assert/strict";
import test from "node:test";
import {
  isValidEmail,
  mapSupabaseAuthError,
  validateOtpToken,
  validateSignupInput,
  validateStrongPassword,
} from "../src/lib/validation/auth";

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

test("validateOtpToken accepts 6 numeric digits and rejects malformed codes", () => {
  assert.equal(validateOtpToken("123456").valid, true);
  assert.equal(validateOtpToken("12 34 56").clean, "123456");
  assert.equal(validateOtpToken("12345").valid, false);
  assert.equal(validateOtpToken("12ab56").valid, false);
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
