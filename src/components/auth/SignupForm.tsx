"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowUpRight, Check, Loader2 } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  getSupabaseDiagnosticMessage,
  sanitizeNextPath,
} from "@/lib/supabase/config";
import {
  mapSupabaseAuthError,
  validateSignupInput,
  validateStrongPassword,
} from "@/lib/validation/auth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface SignupFormProps {
  configured: boolean;
  nextPath: string;
}

export function SignupForm({ configured, nextPath }: SignupFormProps) {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();
  const { language, t } = usePreferences();
  const isFr = language === "fr";
  const safeNext = sanitizeNextPath(nextPath, "/portal/request-project");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [existingAccountEmail, setExistingAccountEmail] = useState<string | null>(null);

  const passwordState = validateStrongPassword(password);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace("/portal");
      router.refresh();
    }
  }, [loading, isAuthenticated, router]);

  if (!loading && isAuthenticated) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4 text-sm text-[#4A4958]">
        <Loader2 className="h-4 w-4 animate-spin text-[#6D28D9]" aria-hidden="true" />
        <span>{t("auth.alreadySignedIn")}</span>
      </div>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setExistingAccountEmail(null);

    if (!configured) {
      setErrorMessage(
        isFr
          ? "L'authentification n'est pas encore configurée dans .env.local."
          : "Authentication backend is not configured yet. Please add Supabase credentials in .env.local."
      );
      return;
    }

    const validation = validateSignupInput({
      fullName,
      email,
      password,
      confirmPassword,
      acceptedTerms,
    });
    if (!validation.valid) {
      setErrorMessage(
        isFr
          ? "Veuillez vérifier les champs obligatoires et les exigences du mot de passe (12+ caractères)."
          : validation.error ?? "Please review the highlighted fields."
      );
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage(getSupabaseDiagnosticMessage());
      return;
    }

    const trimmedEmail = email.trim();
    setSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            business_name: businessName.trim(),
          },
        },
      });

      if (error) {
        const lower = error.message.toLowerCase();
        if (lower.includes("already registered") || lower.includes("user already exists")) {
          setErrorMessage(
            isFr
              ? "Un compte existe déjà avec cet e-mail. Connectez-vous avec votre mot de passe ou vérifiez votre e-mail."
              : "An account with this email already exists. Please sign in with your password, or verify your email if you haven't confirmed it yet."
          );
          setExistingAccountEmail(trimmedEmail);
          return;
        }
        const mapped = mapSupabaseAuthError(error.message, "signup", language);
        setErrorMessage(mapped.message);
        return;
      }

      // Supabase returns empty identities when email already exists and Confirm Email is ON.
      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        setErrorMessage(
          "An account with this email already exists. If already verified, sign in with your password. If unverified, resend your verification OTP below."
        );
        setExistingAccountEmail(trimmedEmail);
        return;
      }

      // Never allow an unverified signup session to bypass email OTP verification.
      if (data.session && !(data.user?.email_confirmed_at || data.user?.confirmed_at)) {
        await supabase.auth.signOut();
      }

      if (data.session && (data.user?.email_confirmed_at || data.user?.confirmed_at)) {
        router.push(safeNext);
        router.refresh();
        return;
      }

      router.push(
        `/verify-email?email=${encodeURIComponent(trimmedEmail)}&next=${encodeURIComponent(safeNext)}`
      );
    } catch {
      setErrorMessage("Network error while creating your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {errorMessage ? (
        <div
          role="alert"
          className="space-y-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          {existingAccountEmail ? (
            <div className="flex flex-wrap gap-4 pl-6">
              <Link
                href={`/login?next=${encodeURIComponent(safeNext)}`}
                className="font-semibold text-[#6D28D9] hover:underline"
              >
                Sign in with password -&gt;
              </Link>
              <Link
                href={`/verify-email?email=${encodeURIComponent(existingAccountEmail)}&next=${encodeURIComponent(safeNext)}`}
                className="font-semibold text-[#6D28D9] hover:underline"
              >
                Resend verification OTP -&gt;
              </Link>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="full_name"
          label={t("auth.fullNameLabel")}
          name="full_name"
          autoComplete="name"
          placeholder={t("auth.fullNameLabel")}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <Input
          id="email"
          label={t("auth.emailLabel")}
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t("auth.emailPlaceholder")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <Input
        id="business_name"
        label={t("auth.businessNameLabel")}
        name="business_name"
        type="text"
        autoComplete="organization"
        placeholder={t("auth.businessNameLabel")}
        value={businessName}
        onChange={(e) => setBusinessName(e.target.value)}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="password"
          label={t("auth.passwordLabel")}
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder={t("auth.pwMin12")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Input
          id="confirm_password"
          label={t("auth.confirmPasswordLabel")}
          name="confirm_password"
          type="password"
          autoComplete="new-password"
          placeholder={t("auth.confirmPasswordLabel")}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-3 text-[11px] sm:grid-cols-3">
        {[
          { ok: passwordState.checks.minLength, label: t("auth.pwMin12") },
          { ok: passwordState.checks.hasUppercase, label: t("auth.pwUpper") },
          { ok: passwordState.checks.hasLowercase, label: t("auth.pwLower") },
          { ok: passwordState.checks.hasNumber, label: t("auth.pwNumber") },
          { ok: passwordState.checks.hasSpecial, label: t("auth.pwSpecial") },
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

      <label className="flex items-start gap-2.5 pt-1 text-xs leading-relaxed text-[#4A4958] cursor-pointer">
        <input
          type="checkbox"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#D1CCE6] text-[#6D28D9] focus:ring-[#6D28D9]"
        />
        <span>
          {t("auth.acceptTermsPrefix")}{" "}
          <Link href="/privacy" className="font-semibold text-[#6D28D9] hover:underline">
            {t("legal.privacyTitle")}
          </Link>{" "}
          {isFr ? "et les" : "and"}{" "}
          <Link href="/terms" className="font-semibold text-[#6D28D9] hover:underline">
            {t("legal.termsTitle")}
          </Link>
          .
        </span>
      </label>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <Button type="submit" size="md" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{t("auth.creatingAccount")}</span>
            </>
          ) : (
            <>
              <span>{t("auth.createAccountSubmit")}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </Button>

        <Link
          href={`/login?next=${encodeURIComponent(safeNext)}`}
          className="text-sm font-medium text-[#6D28D9] hover:underline"
        >
          {t("auth.alreadyHaveAccount")} {t("nav.login")} -&gt;
        </Link>
      </div>
    </form>
  );
}
