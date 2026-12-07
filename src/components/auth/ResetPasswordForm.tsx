"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSupabaseDiagnosticMessage } from "@/lib/supabase/config";
import {
  mapSupabaseAuthError,
  maskEmail,
  validatePasswordResetInput,
  validateStrongPassword,
} from "@/lib/validation/auth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function ResetPasswordForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(true);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [updated, setUpdated] = useState(false);

  const passwordState = validateStrongPassword(password);

  useEffect(() => {
    let active = true;
    async function verifyRecoverySession() {
      if (!configured) {
        if (active) setCheckingSession(false);
        return;
      }
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        if (active) setCheckingSession(false);
        return;
      }
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (active) {
        setSessionEmail(user?.email ?? null);
        setCheckingSession(false);
      }
    }
    verifyRecoverySession();
    return () => {
      active = false;
    };
  }, [configured]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setErrorMessage("");

    if (!configured) {
      setErrorMessage(
        "Authentication backend is not configured yet. Please add Supabase credentials in .env.local."
      );
      return;
    }

    if (!sessionEmail) {
      setErrorMessage(
        "Your password recovery session is missing or expired. Please request a new recovery OTP."
      );
      return;
    }

    const validation = validatePasswordResetInput({ password, confirmPassword });
    if (!validation.valid) {
      setErrorMessage(validation.error ?? "Please choose a stronger password.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage(getSupabaseDiagnosticMessage());
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        const mapped = mapSupabaseAuthError(error.message, "password_update");
        setErrorMessage(mapped.message);
        return;
      }
      await supabase.auth.signOut();
      setUpdated(true);
      setTimeout(() => {
        router.push("/login");
        router.refresh();
      }, 1500);
    } catch {
      setErrorMessage("Network error while updating password. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (checkingSession) {
    return (
      <div className="flex items-center gap-2 py-6 text-xs text-[#4A4958]">
        <Loader2 className="h-4 w-4 animate-spin text-[#6D28D9]" aria-hidden="true" />
        <span>Verifying recovery session...</span>
      </div>
    );
  }

  if (updated) {
    return (
      <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-950">
        <div className="flex items-center gap-2 font-display text-lg font-bold">
          <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <span>Password Updated Successfully</span>
        </div>
        <p className="text-emerald-900">
          Your password has been updated. Sign in with your new password.
        </p>
        <Button type="button" size="md" onClick={() => router.push("/login")}>
          Continue to Login
        </Button>
      </div>
    );
  }

  if (!sessionEmail) {
    return (
      <div className="space-y-4 rounded-xl border border-amber-200 bg-amber-50 p-5 text-xs text-amber-950">
        <p className="font-semibold">
          Active recovery session not found or expired.
        </p>
        <p className="text-amber-900">
          Request and verify a 6-digit recovery OTP first before setting a new password.
        </p>
        <Link
          href="/forgot-password"
          className="inline-flex items-center rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6]"
        >
          Go to Password Recovery
        </Link>
      </div>
    );
  }

  const requirementRows = [
    { label: "Minimum 12 characters", met: passwordState.checks.minLength },
    { label: "Uppercase letter (A-Z)", met: passwordState.checks.hasUppercase },
    { label: "Lowercase letter (a-z)", met: passwordState.checks.hasLowercase },
    { label: "Number (0-9)", met: passwordState.checks.hasNumber },
    { label: "Special character (!@#$...)", met: passwordState.checks.hasSpecial },
  ];

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] px-4 py-2.5 text-xs text-[#4A4958]">
        Resetting password for <strong className="text-[#111018]">{maskEmail(sessionEmail)}</strong>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <div className="relative">
        <Input
          label="New Password (12+ chars, A-Z, a-z, 0-9, symbol)"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Minimum 12 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="pr-11"
          required
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? "Hide new password" : "Show new password"}
          className="absolute right-3 top-[34px] text-[#4A4958] hover:text-[#111018]"
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <ul className="grid grid-cols-1 gap-1.5 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3 text-[11px] sm:grid-cols-2">
        {requirementRows.map((item) => (
          <li
            key={item.label}
            className={`flex items-center gap-1.5 ${
              item.met ? "text-emerald-700 font-medium" : "text-[#4A4958]"
            }`}
          >
            <Check
              className={`h-3.5 w-3.5 ${item.met ? "text-emerald-600" : "text-[#B6B1D0]"}`}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </li>
        ))}
      </ul>

      <div className="relative">
        <Input
          label="Confirm New Password"
          name="confirmPassword"
          type={showConfirmPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Repeat new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="pr-11"
          required
        />
        <button
          type="button"
          onClick={() => setShowConfirmPassword((prev) => !prev)}
          aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
          className="absolute right-3 top-[34px] text-[#4A4958] hover:text-[#111018]"
        >
          {showConfirmPassword ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <Button type="submit" size="md" disabled={submitting}>
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Updating Password...</span>
          </>
        ) : (
          <span>Save New Password</span>
        )}
      </Button>
    </form>
  );
}
