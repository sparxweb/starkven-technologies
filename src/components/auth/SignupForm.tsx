"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { sanitizeNextPath } from "@/lib/supabase/config";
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
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [verificationEmailSent, setVerificationEmailSent] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (!configured) {
      setErrorMessage(
        "Authentication backend is not configured yet. Please add Supabase credentials in .env.local."
      );
      return;
    }

    if (fullName.trim().length < 2) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (password.length < 12) {
      setErrorMessage("Password must be at least 12 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    if (!acceptedTerms) {
      setErrorMessage("Please accept the Privacy Policy and Terms & Conditions.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage("Unable to initialize Supabase client.");
      return;
    }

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
            phone: phone.trim(),
          },
        },
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      if (data.session) {
        router.push(safeNext);
        router.refresh();
        return;
      }

      setVerificationEmailSent(trimmedEmail);
    } catch {
      setErrorMessage("Network error while creating your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (verificationEmailSent) {
    return (
      <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-950">
        <div className="flex items-center gap-2 font-display text-lg font-bold">
          <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <span>Verify Your Email Address</span>
        </div>
        <p className="leading-relaxed text-emerald-900">
          We sent a verification link to <strong>{verificationEmailSent}</strong>. Open
          the link in your inbox to verify your email and continue directly to the
          STARKVEN Project Configurator.
        </p>
        <div className="pt-2">
          <Button href={`/login?next=${encodeURIComponent(safeNext)}`} variant="outline" size="sm">
            Continue to Login
          </Button>
        </div>
      </div>
    );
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

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Business / Brand Name (Optional)"
          name="businessName"
          autoComplete="organization"
          placeholder="Your company"
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
        />
        <Input
          label="Phone Number (Optional)"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="+91 98765 43210"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Password (12+ characters)"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Minimum 12 characters"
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
