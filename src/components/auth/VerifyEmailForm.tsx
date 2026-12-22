"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import {
  getSupabaseDiagnosticMessage,
  sanitizeNextPath,
} from "@/lib/supabase/config";
import {
  isValidEmail,
  mapSupabaseAuthError,
  maskEmail,
  validateOtpToken,
} from "@/lib/validation/auth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { OtpInput } from "./OtpInput";

interface VerifyEmailFormProps {
  configured: boolean;
  initialEmail: string;
  nextPath: string;
}

const RESEND_COOLDOWN_SECONDS = 60;

export function VerifyEmailForm({
  configured,
  initialEmail,
  nextPath,
}: VerifyEmailFormProps) {
  const router = useRouter();
  const { language, t } = usePreferences();
  const isFr = language === "fr";
  const safeNext = sanitizeNextPath(nextPath, "/portal/request-project");

  const [email, setEmail] = useState(initialEmail);
  const [editingEmail, setEditingEmail] = useState(!initialEmail);
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(initialEmail ? RESEND_COOLDOWN_SECONDS : 0);

  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setInfoMessage("");

    if (!configured) {
      setErrorMessage(
        "Supabase authentication is not configured yet. Add credentials in .env.local to verify OTP codes."
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!isValidEmail(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    const tokenCheck = validateOtpToken(otp);
    if (!tokenCheck.valid) {
      setErrorMessage(tokenCheck.message ?? "Invalid 8-digit OTP.");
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
        email: trimmedEmail,
        token: tokenCheck.clean,
        type: "email",
      });

      if (
        error ||
        !data.session ||
        !data.user ||
        !(data.user.email_confirmed_at || data.user.confirmed_at)
      ) {
        const mapped = mapSupabaseAuthError(
          error?.message ?? "Verification session could not be established.",
          "otp",
          language
        );
        setErrorMessage(mapped.message);
        return;
      }

      setVerified(true);
      setTimeout(() => {
        router.push(safeNext);
        router.refresh();
      }, 900);
    } catch {
      setErrorMessage("Network error while verifying your OTP. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setErrorMessage("");
    setInfoMessage("");

    if (!configured) {
      setErrorMessage(
        "Supabase authentication and SMTP are not configured yet in .env.local."
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!isValidEmail(trimmedEmail)) {
      setErrorMessage("Enter a valid email address before requesting a new code.");
      return;
    }

    if (cooldown > 0) return;

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage(getSupabaseDiagnosticMessage());
      return;
    }

    setResending(true);
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: trimmedEmail,
      });

      if (error) {
        const mapped = mapSupabaseAuthError(error.message, "otp", language);
        setErrorMessage(mapped.message);
        return;
      }

      setCooldown(RESEND_COOLDOWN_SECONDS);
      setInfoMessage(`A new 8-digit verification code was sent to ${trimmedEmail}.`);
    } catch {
      setErrorMessage("Network error while resending verification code.");
    } finally {
      setResending(false);
    }
  }

  if (verified) {
    return (
      <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-950">
        <div className="flex items-center gap-2 font-display text-lg font-bold">
          <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <span>Email Verified Successfully</span>
        </div>
        <p className="text-emerald-900">
          Your STARKVEN account is active. Redirecting you to your Customer Workspace...
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleVerify} noValidate className="space-y-5">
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
          className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{infoMessage}</span>
        </div>
      ) : null}

      {editingEmail ? (
        <div className="space-y-2">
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
          {initialEmail ? (
            <button
              type="button"
              onClick={() => setEditingEmail(false)}
              className="text-xs font-medium text-[#6D28D9] hover:underline cursor-pointer"
            >
              Use {email || initialEmail}
            </button>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] px-4 py-3 text-xs">
          <div>
            <span className="text-[#4A4958]">Verification code sent to </span>
            <strong className="text-[#111018]">{maskEmail(email)}</strong>
          </div>
          <button
            type="button"
            onClick={() => setEditingEmail(true)}
            className="font-semibold text-[#6D28D9] hover:underline cursor-pointer"
          >
            Change email
          </button>
        </div>
      )}

      <OtpInput
        value={otp}
        onChange={setOtp}
        disabled={submitting}
        length={8}
        label={isFr ? "Code de vérification à 8 chiffres" : "8-Digit Verification Code"}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <Button type="submit" size="md" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{t("auth.verifyingOtp")}</span>
            </>
          ) : (
            <span>{t("auth.verifyOtpSubmit")}</span>
          )}
        </Button>

        <button
          type="button"
          onClick={handleResend}
          disabled={resending || cooldown > 0}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:underline disabled:cursor-not-allowed disabled:text-[#717082] disabled:no-underline cursor-pointer"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>
            {cooldown > 0
              ? t("auth.resendOtpCountdown").replace("{seconds}", String(cooldown))
              : t("auth.resendOtp")}
          </span>
        </button>
      </div>

      <div className="border-t border-[#E6E4F0] pt-4 text-xs text-[#4A4958]">
        {isFr ? "Déjà vérifié ?" : "Already verified?"}{" "}
        <Link
          href={`/login?next=${encodeURIComponent(safeNext)}`}
          className="font-semibold text-[#6D28D9] hover:underline"
        >
          {t("nav.login")} -&gt;
        </Link>
      </div>
    </form>
  );
}
