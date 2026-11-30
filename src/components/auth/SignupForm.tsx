"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowUpRight, Check, Loader2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { sanitizeNextPath } from "@/lib/supabase/config";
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
  const safeNext = sanitizeNextPath(nextPath, "/portal/request-project");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const passwordState = validateStrongPassword(password);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (!configured) {
      setErrorMessage(
        "Authentication backend is not configured yet. Please add Supabase credentials in .env.local."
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
      setErrorMessage(validation.error ?? "Please review the highlighted fields.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage("Unable to initialize Supabase client.");
      return;
    }

    const trimmedEmail = email.trim();
    setSubmitting(true);
    try {
      const origin = window.location.origin;
      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
          data: {
            full_name: fullName.trim(),
            business_name: businessName.trim(),
          },
        },
      });

      if (error) {
        const mapped = mapSupabaseAuthError(error.message, "signup");
        setErrorMessage(mapped.message);
        return;
      }

      if (data.session) {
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
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full Name"
          name="fullName"
          autoComplete="name"
          placeholder="Your full name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <Input
          label="Email Address"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <Input
        label="Business Name (Optional)"
        name="businessName"
        autoComplete="organization"
        placeholder="Your company or brand"
        value={businessName}
        onChange={(e) => setBusinessName(e.target.value)}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="12+ chars, A-Z, a-z, 0-9, symbol"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Input
          label="Confirm Password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
      </div>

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

      <label className="flex items-start gap-2.5 pt-1 text-xs leading-relaxed text-[#4A4958] cursor-pointer">
        <input
          type="checkbox"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#D1CCE6] text-[#6D28D9] focus:ring-[#6D28D9]"
        />
        <span>
          I agree to the{" "}
          <Link href="/privacy" className="font-semibold text-[#6D28D9] hover:underline">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/terms" className="font-semibold text-[#6D28D9] hover:underline">
            Terms &amp; Conditions
          </Link>
          .
        </span>
      </label>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <Button type="submit" size="md" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Creating Account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </Button>

        <Link
          href={`/login?next=${encodeURIComponent(safeNext)}`}
          className="text-sm font-medium text-[#6D28D9] hover:underline"
        >
          Already have an account? Login -&gt;
        </Link>
      </div>
    </form>
  );
}
