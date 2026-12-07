"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { usePreferences } from "@/components/providers/PreferencesProvider";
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
  const { language, t } = usePreferences();
  const isFr = language === "fr";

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
        isFr
          ? "L'authentification n'est pas encore configurée dans .env.local."
          : "Authentication backend is not configured yet. Please add Supabase credentials in .env.local."
      );
      return;
    }

    if (!sessionEmail) {
      setErrorMessage(t("auth.recoveryMissingBody"));
      return;
    }

    const validation = validatePasswordResetInput({ password, confirmPassword });
    if (!validation.valid) {
      setErrorMessage(
        isFr
          ? validation.error === "Passwords do not match."
            ? "Les mots de passe ne correspondent pas."
            : "Veuillez choisir un mot de passe robuste (12+ caractères, majuscule, minuscule, chiffre et caractère spécial)."
          : validation.error ?? "Please choose a stronger password."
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
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        const mapped = mapSupabaseAuthError(error.message, "password_update", language);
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
      setErrorMessage(
        isFr
          ? "Erreur réseau lors de la mise à jour du mot de passe."
          : "Network error while updating password. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (checkingSession) {
    return (
      <div className="flex items-center gap-2 py-6 text-xs text-[#4A4958]">
        <Loader2 className="h-4 w-4 animate-spin text-[#6D28D9]" aria-hidden="true" />
        <span>{t("auth.verifyingRecoverySession")}</span>
      </div>
    );
  }

  if (updated) {
    return (
      <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-950">
        <div className="flex items-center gap-2 font-display text-lg font-bold">
          <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <span>{t("auth.passwordUpdatedTitle")}</span>
        </div>
        <p className="text-emerald-900">{t("auth.passwordUpdatedBody")}</p>
        <Button type="button" size="md" onClick={() => router.push("/login")}>
          {t("auth.continueToLogin")}
        </Button>
      </div>
    );
  }

  if (!sessionEmail) {
    return (
      <div className="space-y-4 rounded-xl border border-amber-200 bg-amber-50 p-5 text-xs text-amber-950">
        <p className="font-semibold">{t("auth.recoveryMissingTitle")}</p>
        <p className="text-amber-900">{t("auth.recoveryMissingBody")}</p>
        <Link
          href="/forgot-password"
          className="inline-flex items-center rounded-full bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6]"
        >
          {t("auth.goToRecovery")}
        </Link>
      </div>
    );
  }

  const requirementRows = [
    { label: t("auth.pwMin12"), met: passwordState.checks.minLength },
    { label: t("auth.pwUpper"), met: passwordState.checks.hasUppercase },
    { label: t("auth.pwLower"), met: passwordState.checks.hasLowercase },
    { label: t("auth.pwNumber"), met: passwordState.checks.hasNumber },
    { label: t("auth.pwSpecial"), met: passwordState.checks.hasSpecial },
  ];

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] px-4 py-2.5 text-xs text-[#4A4958]">
        {t("auth.resettingFor")}{" "}
        <strong className="text-[#111018]">{maskEmail(sessionEmail)}</strong>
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
          label={t("auth.newPasswordLabel")}
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder={t("auth.pwMin12")}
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
          label={t("auth.confirmNewPasswordLabel")}
          name="confirmPassword"
          type={showConfirmPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder={t("auth.confirmNewPasswordLabel")}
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
            <span>{t("auth.updatingPassword")}</span>
          </>
        ) : (
          <span>{t("auth.saveNewPassword")}</span>
        )}
      </Button>
    </form>
  );
}
