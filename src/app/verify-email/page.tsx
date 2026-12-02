import type { Metadata } from "next";
import { getSupabasePublicConfig, sanitizeNextPath } from "@/lib/supabase/config";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";

export const metadata: Metadata = {
  title: "Verify Email Address",
  robots: { index: false, follow: false },
};

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const email = typeof params.email === "string" ? params.email.trim() : "";
  const rawNext = typeof params.next === "string" ? params.next : undefined;
  const nextPath = sanitizeNextPath(rawNext, "/portal/request-project");
  const { configured, missing, invalidUrl } = getSupabasePublicConfig();

  return (
    <AuthShell
      badge="Email Verification"
      title="Enter Your 8-Digit OTP"
      description="Verify your email address using the one-time code sent by STARKVEN Authentication to activate your Customer Workspace."
      bullets={[
        "Supports full 8-digit paste from your inbox",
        "One-time codes expire automatically and cannot be reused",
        "After verification, future logins use email & password only",
      ]}
      configured={configured}
      missingVars={missing}
      invalidUrl={invalidUrl}
    >
      <VerifyEmailForm
        configured={configured}
        initialEmail={email}
        nextPath={nextPath}
      />
    </AuthShell>
  );
}
