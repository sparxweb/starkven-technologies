"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowUpRight, Loader2 } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  getSupabaseDiagnosticMessage,
  sanitizeNextPath,
} from "@/lib/supabase/config";
import { isValidEmail, mapSupabaseAuthError } from "@/lib/validation/auth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface LoginFormProps {
  configured: boolean;
  nextPath: string;
  initialError?: string;
}

export function LoginForm({ configured, nextPath, initialError }: LoginFormProps) {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();
  const safeNext = sanitizeNextPath(nextPath, "/portal");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>(initialError ?? "");
  const [needsVerification, setNeedsVerification] = useState(false);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace(safeNext);
      router.refresh();
    }
  }, [loading, isAuthenticated, router, safeNext]);

  if (!loading && isAuthenticated) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-[#E6E4F0] bg-[#FAF9FE] p-4 text-sm text-[#4A4958]">
        <Loader2 className="h-4 w-4 animate-spin text-[#6D28D9]" aria-hidden="true" />
        <span>You are already signed in. Redirecting to your STARKVEN Dashboard...</span>
      </div>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setNeedsVerification(false);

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

    if (!password) {
      setErrorMessage("Please enter your password.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage(getSupabaseDiagnosticMessage());
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        const mapped = mapSupabaseAuthError(error.message, "login");
        setErrorMessage(mapped.message);
        if (mapped.code === "EMAIL_NOT_CONFIRMED") {
          setNeedsVerification(true);
        }
        return;
      }

      router.push(safeNext);
      router.refresh();
    } catch {
      setErrorMessage("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {errorMessage ? (
        <div
          role="alert"
          className="space-y-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          {needsVerification ? (
            <Link
              href={`/verify-email?email=${encodeURIComponent(email.trim())}&next=${encodeURIComponent(safeNext)}`}
              className="inline-block font-semibold text-[#6D28D9] hover:underline"
            >
              Verify email with 6-digit OTP -&gt;
            </Link>
          ) : null}
        </div>
      ) : null}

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

      <div className="space-y-2">
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-[#6D28D9] hover:underline"
          >
            Forgot Password?
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <Button type="submit" size="md" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Signing In...</span>
            </>
          ) : (
            <>
              <span>Sign In to Portal</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </Button>

        <Link
          href={`/signup?next=${encodeURIComponent(safeNext)}`}
          className="text-sm font-medium text-[#6D28D9] hover:underline"
        >
          Need an account? Create Account -&gt;
        </Link>
      </div>
    </form>
  );
}
