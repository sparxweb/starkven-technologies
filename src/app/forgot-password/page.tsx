import type { Metadata } from "next";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  const { configured } = getSupabasePublicConfig();

  return (
    <AuthShell
      badge="Account Recovery"
      title="Forgot Your Password?"
      description="Enter your registered email address and we will send a secure password recovery link."
      bullets={[
        "Recovery links are sent through Supabase Auth",
        "Links expire automatically for account security",
        "After resetting, you can access /portal immediately",
      ]}
      configured={configured}
    >
      <ForgotPasswordForm configured={configured} />
    </AuthShell>
  );
}
