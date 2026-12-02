import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  getSupabasePublicConfig,
  isEmailVerifiedUser,
  sanitizeNextPath,
} from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Client Portal Login",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawNext = typeof params.next === "string" ? params.next : undefined;
  const rawError = typeof params.error === "string" ? params.error : undefined;
  const nextPath = sanitizeNextPath(rawNext, "/portal");

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (isEmailVerifiedUser(user)) {
      redirect(nextPath);
    }
  }

  const { configured, missing, invalidUrl } = getSupabasePublicConfig();

  const initialError =
    rawError === "auth_callback_failed"
      ? "Verification or sign-in link expired or invalid. Please sign in or request a new link."
      : rawError === "backend_not_configured"
        ? "Supabase authentication is not configured yet in this environment."
        : undefined;

  return (
    <AuthShell
      badge="Client Authentication"
      title="Sign in to STARKVEN Portal"
      description="Access your authenticated customer workspace to configure project scopes, track submitted requests, and manage your account."
      bullets={[
        "Configure STARKVEN Launch, Growth, or Gold packages",
        "Add custom Website, Marketing, AI Automation, or Data & BI items",
        "Track formal quotations and project request statuses",
      ]}
      configured={configured}
      missingVars={missing}
      invalidUrl={invalidUrl}
    >
      <LoginForm
        configured={configured}
        nextPath={nextPath}
        initialError={initialError}
      />
    </AuthShell>
  );
}
