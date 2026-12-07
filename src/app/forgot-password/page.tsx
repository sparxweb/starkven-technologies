import type { Metadata } from "next";
import { getSupabasePublicConfig } from "@/lib/supabase/config";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Password Recovery (OTP)",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  const { configured, missing, invalidUrl } = getSupabasePublicConfig();

  return (
    <AuthShell
      badge="OTP Password Recovery"
      title="Reset Password via Email OTP"
      description="Enter your registered email address to receive a 6-digit verification code and securely reset your password."
      bullets={[
        "Uses official Supabase recovery OTP verification (type: 'recovery')",
        "Navigates to /reset-password only after OTP session verification",
        "60-second resend cooldown & generic confirmation to protect privacy",
      ]}
      configured={configured}
      missingVars={missing}
      invalidUrl={invalidUrl}
    >
      <ForgotPasswordForm configured={configured} />
    </AuthShell>
  );
}
