"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Mail, RefreshCw } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { getSupabaseDiagnosticMessage } from "@/lib/supabase/config";
import {
  isValidEmail,
  mapSupabaseAuthError,
  maskEmail,
  validateOtpToken,
} from "@/lib/validation/auth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { OtpInput } from "./OtpInput";

type RecoveryStep = "email" | "verify_otp";

const RESEND_COOLDOWN_SECONDS = 60;
const RECOVERY_OTP_LENGTH = 8;

export function ForgotPasswordForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const { language, t } = usePreferences();
  const isFr = language === "fr";

  const [step, setStep] = useState<RecoveryStep>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function requestRecoveryOtp(targetEmail: string) {
    if (submitting) return;
    setErrorMessage("");
    setInfoMessage("");

    if (!configured) {
      setErrorMessage(
        isFr
          ? "L'authentification n'est pas encore configurée dans .env.local."
          : "Authentication backend is not configured yet. Please add Supabase credentials in .env.local."
      );
      return;
    }

    if (!isValidEmail(targetEmail)) {
      setErrorMessage(
        isFr ? "Veuillez saisir une adresse e-mail valide." : "Please enter a valid email address."
      );
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage(getSupabaseDiagnosticMessage());
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(targetEmail);

      if (error) {
        const mapped = mapSupabaseAuthError(error.message, "recovery", language);
        setErrorMessage(mapped.message);
        return;
      }

      setCooldown(RESEND_COOLDOWN_SECONDS);
      setOtp("");
      setStep("verify_otp");
      setInfoMessage(t("auth.otpSentBody"));
    } catch {
      setErrorMessage(
        isFr
          ? "Erreur réseau lors de l'envoi du code OTP. Veuillez réessayer."
          : "Network error while requesting recovery OTP. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRequestOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await requestRecoveryOtp(email.trim());
  }

  async function handleResendOtp() {
    if (cooldown > 0 || submitting) return;
    await requestRecoveryOtp(email.trim());
  }

  async function handleVerifyOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setErrorMessage("");
    setInfoMessage("");

    if (!configured) {
      setErrorMessage(
        isFr
          ? "L'authentification n'est pas encore configurée."
          : "Authentication backend is not configured yet."
      );
      return;
    }

    const trimmedEmail = email.trim();
    if (!isValidEmail(trimmedEmail)) {
      setErrorMessage(
        isFr ? "Veuillez saisir une adresse e-mail valide." : "Please enter a valid email address."
      );
      setStep("email");
      return;
    }

    const tokenCheck = validateOtpToken(otp, RECOVERY_OTP_LENGTH);
    if (!tokenCheck.valid) {
      setErrorMessage(
        isFr
          ? "Veuillez saisir le code de vérification complet à 8 chiffres."
          : tokenCheck.message ?? "Please enter the complete 8-digit verification code."
      );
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
        type: "recovery",
      });

      if (error || !data.session) {
        const mapped = mapSupabaseAuthError(
          error?.message ?? "Invalid recovery OTP.",
          "recovery",
          language
        );
        setErrorMessage(mapped.message);
        return;
      }

      router.push("/reset-password");
      router.refresh();
    } catch {
      setErrorMessage(
        isFr
          ? "Erreur réseau lors de la vérification du code OTP."
          : "Network error while verifying recovery OTP. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (step === "verify_otp") {
    return (
      <form onSubmit={handleVerifyOtp} noValidate className="space-y-5">
        {infoMessage ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-950">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <p className="font-semibold">{t("auth.otpSentTitle")}</p>
              <p className="mt-0.5 text-emerald-900">
                {infoMessage} ({maskEmail(email.trim())})
              </p>
            </div>
          </div>
        ) : null}

        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <OtpInput
          value={otp}
          onChange={setOtp}
          disabled={submitting}
          length={RECOVERY_OTP_LENGTH}
          label={t("auth.recoveryOtpLabel")}
        />

        <Button type="submit" size="md" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{t("auth.verifyingOtp")}</span>
            </>
          ) : (
            <span>{t("auth.submitOtp")}</span>
          )}
        </Button>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={cooldown > 0 || submitting}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D28D9] hover:underline disabled:cursor-not-allowed disabled:text-[#4A4958]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${submitting ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>
              {cooldown > 0
                ? t("auth.resendOtpCountdown").replace("{seconds}", String(cooldown))
                : t("auth.resendOtp")}
            </span>
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              setStep("email");
              setOtp("");
              setErrorMessage("");
              setInfoMessage("");
            }}
            className="text-xs font-semibold text-[#4A4958] hover:text-[#111018] disabled:opacity-50"
          >
            {t("auth.useDifferentEmail")}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleRequestOtp} noValidate className="space-y-4">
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
        label={t("auth.registeredEmailLabel")}
        name="email"
        type="email"
        autoComplete="email"
        placeholder={t("auth.emailPlaceholder")}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <Button type="submit" size="md" disabled={submitting}>
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>{t("auth.sendingOtp")}</span>
          </>
        ) : (
          <>
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>{t("auth.sendOtp")}</span>
          </>
        )}
      </Button>

      <div className="pt-2 text-center text-xs text-[#4A4958]">
        {t("auth.rememberedPassword")}{" "}
        <Link href="/login" className="font-semibold text-[#6D28D9] hover:underline">
          {t("auth.backToLogin")}
        </Link>
      </div>
    </form>
  );
}
