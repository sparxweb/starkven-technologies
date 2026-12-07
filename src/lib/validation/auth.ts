export interface PasswordChecks {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
}

export interface PasswordValidationResult {
  valid: boolean;
  checks: PasswordChecks;
  message: string | null;
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function maskEmail(email: string): string {
  const trimmed = email.trim();
  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0) return trimmed;
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  if (local.length <= 2) {
    return `${local[0]}***@${domain}`;
  }
  return `${local.slice(0, 2)}${"*".repeat(Math.min(Math.max(local.length - 3, 2), 6))}${local.slice(-1)}@${domain}`;
}

export function validateStrongPassword(password: string): PasswordValidationResult {
  const checks: PasswordChecks = {
    minLength: password.length >= 12,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  if (!checks.minLength) {
    return { valid: false, checks, message: "Password must be at least 12 characters long." };
  }
  if (!checks.hasUppercase) {
    return { valid: false, checks, message: "Password must include at least one uppercase letter." };
  }
  if (!checks.hasLowercase) {
    return { valid: false, checks, message: "Password must include at least one lowercase letter." };
  }
  if (!checks.hasNumber) {
    return { valid: false, checks, message: "Password must include at least one number." };
  }
  if (!checks.hasSpecial) {
    return { valid: false, checks, message: "Password must include at least one special character." };
  }

  return { valid: true, checks, message: null };
}

export function validateOtpToken(
  token: string,
  expectedLength = 8
): { valid: boolean; clean: string; message: string | null } {
  const clean = token.replace(/\s+/g, "").trim();
  const pattern = new RegExp(`^\\d{${expectedLength}}$`);
  if (!pattern.test(clean)) {
    return {
      valid: false,
      clean,
      message: `Please enter the complete ${expectedLength}-digit verification code.`,
    };
  }
  return { valid: true, clean, message: null };
}

export function validateSignupInput(input: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}): { valid: boolean; error: string | null } {
  if (input.fullName.trim().length < 2) {
    return { valid: false, error: "Please enter your full name." };
  }
  if (!isValidEmail(input.email)) {
    return { valid: false, error: "Please enter a valid email address." };
  }
  const pw = validateStrongPassword(input.password);
  if (!pw.valid) {
    return { valid: false, error: pw.message };
  }
  if (input.password !== input.confirmPassword) {
    return { valid: false, error: "Passwords do not match." };
  }
  if (!input.acceptedTerms) {
    return {
      valid: false,
      error: "Please accept the Privacy Policy and Terms & Conditions.",
    };
  }
  return { valid: true, error: null };
}

export function mapSupabaseAuthError(
  rawMessage: string,
  context: "login" | "signup" | "otp" | "recovery" | "password_update"
): { code: string; message: string } {
  const lower = rawMessage.toLowerCase();

  if (lower.includes("rate limit") || lower.includes("too many requests") || lower.includes("429")) {
    return {
      code: "RATE_LIMITED",
      message: "Too many attempts. Please wait a moment before trying again.",
    };
  }

  if (lower.includes("expired") || lower.includes("otp_expired")) {
    return {
      code: "OTP_EXPIRED",
      message: "This verification code has expired. Please request a new code.",
    };
  }

  if (
    lower.includes("invalid") &&
    (lower.includes("token") || lower.includes("otp") || lower.includes("code"))
  ) {
    return {
      code: "OTP_INVALID",
      message: "Invalid verification code. Please check the code and try again.",
    };
  }

  if (lower.includes("email not confirmed")) {
    return {
      code: "EMAIL_NOT_CONFIRMED",
      message: "Please verify your email address with your OTP code before signing in.",
    };
  }

  if (lower.includes("invalid login credentials") || context === "login") {
    return {
      code: "INVALID_CREDENTIALS",
      message: "Invalid email or password. Please check your credentials and try again.",
    };
  }

  if (lower.includes("smtp") || lower.includes("sending") || lower.includes("email provider")) {
    return {
      code: "EMAIL_DELIVERY_FAILED",
      message:
        "Email delivery could not be completed. Verify Supabase custom SMTP and Resend configuration.",
    };
  }

  if (context === "recovery") {
    return {
      code: "RECOVERY_FAILED",
      message: "Unable to process recovery request. Please check your email or request a new link.",
    };
  }

  if (context === "password_update") {
    return {
      code: "PASSWORD_UPDATE_FAILED",
      message: "Unable to update password. Ensure your recovery session is active and try again.",
    };
  }

  return {
    code: "AUTH_ERROR",
    message: "Authentication request could not be completed. Please try again.",
  };
}

export function buildRecoveryRedirectUrl(origin: string): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  return `${cleanOrigin}/auth/callback?next=/reset-password`;
}

export function validatePasswordResetInput(input: {
  password: string;
  confirmPassword: string;
}): { valid: boolean; error: string | null } {
  const pw = validateStrongPassword(input.password);
  if (!pw.valid) {
    return { valid: false, error: pw.message ?? "Please choose a stronger password." };
  }
  if (input.password !== input.confirmPassword) {
    return { valid: false, error: "Passwords do not match." };
  }
  return { valid: true, error: null };
}
