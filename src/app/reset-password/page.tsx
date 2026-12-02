import type { Metadata } from "next";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Set New Password",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  const { configured, missing, invalidUrl } = getSupabasePublicConfig();

  return (
    <AuthShell
      badge="Password Update"
      title="Set a New Password"
      description="Choose a strong 12+ character password for your STARKVEN Client Portal account."
      bullets={[
        "Minimum 12 characters required",
        "Updates your active authenticated recovery session",
        "Never share your credentials with third parties",
      ]}
      configured={configured}
      missingVars={missing}
      invalidUrl={invalidUrl}
    >
      <ResetPasswordForm configured={configured} />
    </AuthShell>
  );
}
