"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSupabaseDiagnosticMessage } from "@/lib/supabase/config";
import {
  isValidEmail,
  mapSupabaseAuthError,
  maskEmail,
  validateOtpToken,
  validateStrongPassword,
} from "@/lib/validation/auth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { OtpInput } from "./OtpInput";

type RecoveryStep = "email" | "verify_otp" | "new_password" | "success";

const RESEND_COOLDOWN_SECONDS = 60;

export function ForgotPasswordForm({ configured }: { configured: boolean }) {
  const router = useRouter();

  const [step, setStep] = useState<RecoveryStep>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [recoveryVerified, setRecoveryVerified] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  const passwordState = validateStrongPassword(password);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function handleRequestOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setInfoMessage("");

    if (!configured) {
      setErrorMessage(
        "Authentication backend is not configured yet. Please add Supabase credentials in .env.local."
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!isValidEmail(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage(getSupabaseDiagnosticMessage());
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail);

      if (error) {
        const mapped = mapSupabaseAuthError(error.message, "recovery");
        setErrorMessage(mapped.message);
        return;
      }

      setCooldown(RESEND_COOLDOWN_SECONDS);
      setInfoMessage(
        "If an account exists for that email, an 8-digit recovery OTP has been sent."
      );
      setStep("verify_otp");
    } catch {
      setErrorMessage("Network error while requesting recovery OTP. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendOtp() {
    if (cooldown > 0 || !configured) return;
    setErrorMessage("");
    setInfoMessage("");

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
      if (error) {
        const mapped = mapSupabaseAuthError(error.message, "recovery");
        setErrorMessage(mapped.message);
        return;
      }
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setInfoMessage("If an account exists for that email, a new recovery OTP has been sent.");
    } catch {
      setErrorMessage("Network error while resending recovery OTP.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setInfoMessage("");

    if (!configured) {
      setErrorMessage("Authentication backend is not configured yet.");
      return;
    }

    const tokenCheck = validateOtpToken(otp);
    if (!tokenCheck.valid) {
      setErrorMessage(tokenCheck.message ?? "Enter the 8-digit recovery code.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage(getSupabaseDiagnosticMessage());
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: tokenCheck.clean,
        type: "recovery",
      });

      if (error || !data.session) {
        const mapped = mapSupabaseAuthError(error?.message ?? "invalid otp", "recovery");
        setErrorMessage(mapped.message);
        return;
      }

      setRecoveryVerified(true);
      setStep("new_password");
    } catch {
      setErrorMessage("Network error while verifying recovery OTP.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (!recoveryVerified) {
      setErrorMessage("Please verify your recovery OTP before setting a new password.");
      setStep("verify_otp");
      return;
    }

    if (!passwordState.valid) {
      setErrorMessage(passwordState.message ?? "Please choose a stronger password.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage(getSupabaseDiagnosticMessage());
      return;
    }

    setSubmitting(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        setErrorMessage("Your recovery session has expired. Please request a new OTP.");
        setRecoveryVerified(false);
        setStep("email");
        return;
      }

      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        const mapped = mapSupabaseAuthError(error.message, "password_update");
        setErrorMessage(mapped.message);
        return;
      }

      await supabase.auth.signOut();
      setStep("success");
      window.setTimeout(() => {
        router.push("/login");
        router.refresh();
      }, 1800);
    } catch {
      setErrorMessage("Network error while updating your password.");
    } finally {
      setSubmitting(false);
    }
  }

  if (step === "success") {
    return (
      <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-950">
        <div className="flex items-center gap-2 font-display text-lg font-bold">
          <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <span>Password Updated Successfully</span>
        </div>
        <p className="text-emerald-900">
          Your password has been changed. Sign in with your new password — no additional
          OTP is required for normal login.
        </p>
        <Button type="button" size="md" onClick={() => router.push("/login")}>
          Continue to Login
        </Button>
      </div>
    );
  }

  if (step === "new_password") {
    return (
      <form onSubmit={handleUpdatePassword} noValidate className="space-y-4">
        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
          Recovery code verified. Choose your new STARKVEN password below.
        </div>

        <Input
          label="New Password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="12+ chars, A-Z, a-z, 0-9, symbol"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Input
          label="Confirm New Password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />

        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3 text-[11px] sm:grid-cols-3">
          {[
            { ok: passwordState.checks.minLength, label: "12+ characters" },
            { ok: passwordState.checks.hasUppercase, label: "Uppercase (A-Z)" },
            { ok: passwordState.checks.hasLowercase, label: "Lowercase (a-z)" },
            { ok: passwordState.checks.hasNumber, label: "Number (0-9)" },
            { ok: passwordState.checks.hasSpecial, label: "Special (!@#$)" },
          ].map((rule) => (
            <div
              key={rule.label}
              className={`flex items-center gap-1.5 ${rule.ok ? "font-semibold text-emerald-700" : "text-[#4A4958]"
                }`}
            >
              <Check
                className={`h-3 w-3 shrink-0 ${rule.ok ? "text-emerald-700" : "text-[#D1CCE6]"
                  }`}
                aria-hidden="true"
              />
              <span>{rule.label}</span>
            </div>
          ))}
        </div>

        <Button type="submit" size="md" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Updating Password...</span>
            </>
          ) : (
            <span>Update Password</span>
          )}
        </Button>
      </form>
    );
  }

  if (step === "verify_otp") {
    return (
      <form onSubmit={handleVerifyOtp} noValidate className="space-y-5">
        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        {infoMessage ? (
          <div
            role="status"
            className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3.5 text-xs text-[#4A4958]"
          >
            <p>{infoMessage}</p>
            {email.trim() ? (
              <p className="mt-1 font-semibold text-[#111018]">
                Destination: {maskEmail(email)}
              </p>
            ) : null}
          </div>
        ) : null}

        <OtpInput
          value={otp}
          onChange={setOtp}
          disabled={submitting}
          label="8-Digit Recovery OTP"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="submit" size="md" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Verifying Code...</span>
              </>
            ) : (
              <span>Verify Recovery Code</span>
            )}
          </Button>

          <button
            type="button"
            onClick={handleResendOtp}
            disabled={submitting || cooldown > 0}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:underline disabled:cursor-not-allowed disabled:text-[#717082] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {cooldown > 0 ? `Resend OTP in ${cooldown}s` : "Resend Recovery OTP"}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setStep("email");
            setOtp("");
            setErrorMessage("");
          }}
          className="text-xs font-medium text-[#4A4958] hover:text-[#111018] cursor-pointer"
        >
          &lt;- Change email address
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleRequestOtp} noValidate className="space-y-5">
      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <Input
        label="Registered Email Address"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@company.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <Button type="submit" size="md" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Sending Recovery OTP...</span>
            </>
          ) : (
            <span>Send Recovery OTP</span>
          )}
        </Button>

        <Link href="/login" className="text-sm font-medium text-[#6D28D9] hover:underline">
          Back to Login -&gt;
        </Link>
      </div>
    </form>
  );
}
